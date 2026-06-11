/*
  # Sprint 1 persistence foundation

  Adds the production persistence pieces needed for:
  - auth profile bootstrap
  - onboarding progress
  - user card persistence linked to card policies
  - core indexes, constraints, timestamps, and RLS cleanup

  This migration intentionally avoids AI, statement parsing, policy monitoring,
  promotions, notifications, and automated ingestion.
*/

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.add_constraint_if_missing(
  p_target_table text,
  p_constraint_name text,
  p_constraint_sql text
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE table_schema = 'public'
      AND table_name = p_target_table
      AND constraint_name = p_constraint_name
  ) THEN
    EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I %s', p_target_table, p_constraint_name, p_constraint_sql);
  END IF;
END;
$$;

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS currency text DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS full_name text DEFAULT '',
  ADD COLUMN IF NOT EXISTS timezone text DEFAULT 'UTC',
  ADD COLUMN IF NOT EXISTS onboarding_completed_at timestamptz,
  ADD COLUMN IF NOT EXISTS setup_completed_at timestamptz;

ALTER TABLE fixed_obligations
  ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

ALTER TABLE category_budgets
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

ALTER TABLE credit_cards
  ADD COLUMN IF NOT EXISTS card_policy_id uuid REFERENCES card_policies(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS country text DEFAULT '',
  ADD COLUMN IF NOT EXISTS currency text DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS card_product_name text DEFAULT '',
  ADD COLUMN IF NOT EXISTS last_four text DEFAULT '',
  ADD COLUMN IF NOT EXISTS archived_at timestamptz;

ALTER TABLE transactions
  ADD COLUMN IF NOT EXISTS transaction_type text DEFAULT 'purchase',
  ADD COLUMN IF NOT EXISTS source text DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS external_id text,
  ADD COLUMN IF NOT EXISTS posted_at timestamptz,
  ADD COLUMN IF NOT EXISTS statement_record_id uuid REFERENCES statement_records(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

ALTER TABLE statement_records
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'open',
  ADD COLUMN IF NOT EXISTS paid_amount numeric DEFAULT 0,
  ADD COLUMN IF NOT EXISTS paid_in_full boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

ALTER TABLE payment_records
  ADD COLUMN IF NOT EXISTS payment_type text DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS note text DEFAULT '',
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE TABLE IF NOT EXISTS onboarding_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lesson_id text NOT NULL,
  status text NOT NULL DEFAULT 'not_started',
  current_page integer NOT NULL DEFAULT 0,
  quiz_attempts integer NOT NULL DEFAULT 0,
  quiz_passed boolean NOT NULL DEFAULT false,
  last_score numeric,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE onboarding_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own onboarding progress"
  ON onboarding_progress FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own onboarding progress"
  ON onboarding_progress FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own onboarding progress"
  ON onboarding_progress FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own onboarding progress"
  ON onboarding_progress FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

SELECT public.add_constraint_if_missing('profiles', 'profiles_monthly_net_income_nonnegative', 'CHECK (monthly_net_income >= 0)');
SELECT public.add_constraint_if_missing('profiles', 'profiles_salary_day_1_valid', 'CHECK (salary_day_1 BETWEEN 1 AND 28)');
SELECT public.add_constraint_if_missing('profiles', 'profiles_salary_day_2_valid', 'CHECK (salary_day_2 IS NULL OR salary_day_2 BETWEEN 1 AND 28)');
SELECT public.add_constraint_if_missing('profiles', 'profiles_budget_mode_valid', 'CHECK (budget_mode IN (''strict'', ''flexible''))');

SELECT public.add_constraint_if_missing('fixed_obligations', 'fixed_obligations_amount_nonnegative', 'CHECK (amount >= 0)');
SELECT public.add_constraint_if_missing('fixed_obligations', 'fixed_obligations_due_day_valid', 'CHECK (due_day BETWEEN 1 AND 28)');

SELECT public.add_constraint_if_missing('category_budgets', 'category_budgets_monthly_limit_nonnegative', 'CHECK (monthly_limit >= 0)');

SELECT public.add_constraint_if_missing('credit_cards', 'credit_cards_credit_limit_nonnegative', 'CHECK (credit_limit >= 0)');
SELECT public.add_constraint_if_missing('credit_cards', 'credit_cards_corte_day_valid', 'CHECK (corte_day BETWEEN 1 AND 28)');
SELECT public.add_constraint_if_missing('credit_cards', 'credit_cards_pago_day_valid', 'CHECK (pago_day BETWEEN 1 AND 28)');
SELECT public.add_constraint_if_missing('credit_cards', 'credit_cards_annual_fee_nonnegative', 'CHECK (annual_fee >= 0)');
SELECT public.add_constraint_if_missing('credit_cards', 'credit_cards_interest_rate_nonnegative', 'CHECK (interest_rate >= 0)');
SELECT public.add_constraint_if_missing('credit_cards', 'credit_cards_statement_balance_nonnegative', 'CHECK (current_statement_balance >= 0)');
SELECT public.add_constraint_if_missing('credit_cards', 'credit_cards_minimum_payment_nonnegative', 'CHECK (current_minimum_payment >= 0)');
SELECT public.add_constraint_if_missing('credit_cards', 'credit_cards_network_valid', 'CHECK (network IN (''visa'', ''mastercard'', ''amex'', ''discover'', ''other''))');
SELECT public.add_constraint_if_missing('credit_cards', 'credit_cards_rewards_type_valid', 'CHECK (rewards_type IN (''cashback'', ''miles'', ''points'', ''none'', ''other''))');

SELECT public.add_constraint_if_missing('transactions', 'transactions_amount_positive', 'CHECK (amount > 0)');
SELECT public.add_constraint_if_missing('transactions', 'transactions_installment_count_valid', 'CHECK (installment_count >= 1)');
SELECT public.add_constraint_if_missing('transactions', 'transactions_installment_number_valid', 'CHECK (installment_number >= 1 AND installment_number <= installment_count)');
SELECT public.add_constraint_if_missing('transactions', 'transactions_installment_monthly_amount_nonnegative', 'CHECK (installment_monthly_amount >= 0)');
SELECT public.add_constraint_if_missing('transactions', 'transactions_type_valid', 'CHECK (transaction_type IN (''purchase'', ''refund'', ''fee'', ''interest'', ''payment_adjustment''))');
SELECT public.add_constraint_if_missing('transactions', 'transactions_source_valid', 'CHECK (source IN (''manual'', ''shortcut'', ''android'', ''email'', ''sms'', ''statement_upload'', ''import''))');

SELECT public.add_constraint_if_missing('statement_records', 'statement_records_cycle_month_valid', 'CHECK (cycle_month BETWEEN 1 AND 12)');
SELECT public.add_constraint_if_missing('statement_records', 'statement_records_cycle_year_valid', 'CHECK (cycle_year BETWEEN 2000 AND 2100)');
SELECT public.add_constraint_if_missing('statement_records', 'statement_records_amounts_nonnegative', 'CHECK (statement_amount >= 0 AND minimum_payment >= 0 AND tracked_total >= 0 AND mismatch_amount >= 0 AND paid_amount >= 0)');
SELECT public.add_constraint_if_missing('statement_records', 'statement_records_status_valid', 'CHECK (status IN (''open'', ''partially_paid'', ''paid'', ''closed''))');

SELECT public.add_constraint_if_missing('payment_records', 'payment_records_amount_positive', 'CHECK (amount_paid > 0)');
SELECT public.add_constraint_if_missing('payment_records', 'payment_records_type_valid', 'CHECK (payment_type IN (''manual'', ''imported'', ''adjustment''))');

SELECT public.add_constraint_if_missing('onboarding_progress', 'onboarding_progress_status_valid', 'CHECK (status IN (''not_started'', ''in_progress'', ''completed''))');
SELECT public.add_constraint_if_missing('onboarding_progress', 'onboarding_progress_current_page_nonnegative', 'CHECK (current_page >= 0)');
SELECT public.add_constraint_if_missing('onboarding_progress', 'onboarding_progress_quiz_attempts_nonnegative', 'CHECK (quiz_attempts >= 0)');
SELECT public.add_constraint_if_missing('onboarding_progress', 'onboarding_progress_last_score_valid', 'CHECK (last_score IS NULL OR last_score BETWEEN 0 AND 100)');

SELECT public.add_constraint_if_missing('card_policies', 'card_policies_annual_fee_nonnegative', 'CHECK (annual_fee >= 0)');
SELECT public.add_constraint_if_missing('card_policies', 'card_policies_interest_rates_valid', 'CHECK (interest_rate_min >= 0 AND interest_rate_max >= interest_rate_min)');
SELECT public.add_constraint_if_missing('card_policies', 'card_policies_corte_day_default_valid', 'CHECK (corte_day_default IS NULL OR corte_day_default BETWEEN 1 AND 28)');
SELECT public.add_constraint_if_missing('card_policies', 'card_policies_pago_day_default_valid', 'CHECK (pago_day_default IS NULL OR pago_day_default BETWEEN 1 AND 28)');

CREATE UNIQUE INDEX IF NOT EXISTS idx_onboarding_progress_user_lesson
  ON onboarding_progress(user_id, lesson_id);
CREATE INDEX IF NOT EXISTS idx_onboarding_progress_user_id
  ON onboarding_progress(user_id);

CREATE INDEX IF NOT EXISTS idx_credit_cards_user_id
  ON credit_cards(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_cards_user_active
  ON credit_cards(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_credit_cards_policy_id
  ON credit_cards(card_policy_id);

CREATE INDEX IF NOT EXISTS idx_transactions_user_date
  ON transactions(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_card_date
  ON transactions(card_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_user_category_date
  ON transactions(user_id, category, date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_statement_record_id
  ON transactions(statement_record_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_external_source
  ON transactions(user_id, source, external_id)
  WHERE external_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_statement_records_card_cycle
  ON statement_records(card_id, cycle_year, cycle_month);
CREATE INDEX IF NOT EXISTS idx_statement_records_user_id
  ON statement_records(user_id);
CREATE INDEX IF NOT EXISTS idx_statement_records_user_status
  ON statement_records(user_id, status);

CREATE INDEX IF NOT EXISTS idx_payment_records_user_date
  ON payment_records(user_id, date_paid DESC);
CREATE INDEX IF NOT EXISTS idx_payment_records_card_date
  ON payment_records(card_id, date_paid DESC);
CREATE INDEX IF NOT EXISTS idx_payment_records_statement_id
  ON payment_records(statement_record_id);

CREATE INDEX IF NOT EXISTS idx_fixed_obligations_user_id
  ON fixed_obligations(user_id);
CREATE INDEX IF NOT EXISTS idx_fixed_obligations_user_active
  ON fixed_obligations(user_id, is_active);

CREATE UNIQUE INDEX IF NOT EXISTS idx_category_budgets_user_category
  ON category_budgets(user_id, category);
CREATE INDEX IF NOT EXISTS idx_category_budgets_user_id
  ON category_budgets(user_id);

CREATE INDEX IF NOT EXISTS idx_card_policies_active_country_bank
  ON card_policies(is_active, country, bank);
CREATE INDEX IF NOT EXISTS idx_card_policies_country_bank_name
  ON card_policies(country, bank, card_name);

DROP TRIGGER IF EXISTS set_profiles_updated_at ON profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_fixed_obligations_updated_at ON fixed_obligations;
CREATE TRIGGER set_fixed_obligations_updated_at
  BEFORE UPDATE ON fixed_obligations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_category_budgets_updated_at ON category_budgets;
CREATE TRIGGER set_category_budgets_updated_at
  BEFORE UPDATE ON category_budgets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_credit_cards_updated_at ON credit_cards;
CREATE TRIGGER set_credit_cards_updated_at
  BEFORE UPDATE ON credit_cards
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_transactions_updated_at ON transactions;
CREATE TRIGGER set_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_statement_records_updated_at ON statement_records;
CREATE TRIGGER set_statement_records_updated_at
  BEFORE UPDATE ON statement_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_payment_records_updated_at ON payment_records;
CREATE TRIGGER set_payment_records_updated_at
  BEFORE UPDATE ON payment_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_onboarding_progress_updated_at ON onboarding_progress;
CREATE TRIGGER set_onboarding_progress_updated_at
  BEFORE UPDATE ON onboarding_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP POLICY IF EXISTS "Users can delete own statements" ON statement_records;
CREATE POLICY "Users can delete own statements"
  ON statement_records FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own payments" ON payment_records;
CREATE POLICY "Users can delete own payments"
  ON payment_records FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    country,
    language,
    currency,
    full_name,
    timezone,
    monthly_net_income,
    salary_day_1,
    salary_day_2,
    budget_mode,
    education_reminders,
    onboarding_completed,
    setup_completed
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'country', ''),
    COALESCE(NEW.raw_user_meta_data->>'language', 'es'),
    COALESCE(NEW.raw_user_meta_data->>'currency', 'USD'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'timezone', 'UTC'),
    0,
    15,
    NULL,
    'flexible',
    true,
    false,
    false
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP FUNCTION public.add_constraint_if_missing(text, text, text);
