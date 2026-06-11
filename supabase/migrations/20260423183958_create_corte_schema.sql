/*
  # Corte App - Complete Database Schema

  1. New Tables
    - `profiles` - User financial profiles
      - `id` (uuid, PK, references auth.users)
      - `country` (text) - User's country
      - `language` (text) - Preferred language
      - `monthly_net_income` (numeric) - Monthly net income
      - `salary_day_1` (integer) - First salary payment day of month
      - `salary_day_2` (integer) - Optional second salary day
      - `budget_mode` (text) - 'strict' or 'flexible'
      - `education_reminders` (boolean) - Whether to show educational reminders
      - `onboarding_completed` (boolean) - Whether onboarding is done
      - `setup_completed` (boolean) - Whether initial setup is done
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `fixed_obligations` - Recurring monthly obligations
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to profiles)
      - `name` (text)
      - `amount` (numeric)
      - `due_day` (integer)
      - `category` (text)

    - `credit_cards` - User credit cards
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to profiles)
      - `nickname` (text)
      - `bank` (text)
      - `network` (text) - visa, mastercard, amex, etc.
      - `credit_limit` (numeric)
      - `corte_day` (integer) - Statement closing day
      - `pago_day` (integer) - Payment due day
      - `annual_fee` (numeric)
      - `interest_rate` (numeric)
      - `rewards_type` (text) - cashback, miles, points, none
      - `category_bonuses` (jsonb) - Category bonus mappings
      - `supports_installments` (boolean)
      - `current_statement_balance` (numeric)
      - `current_minimum_payment` (numeric)
      - `is_active` (boolean)
      - `color` (text) - Card color for UI

    - `transactions` - Card transactions
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to profiles)
      - `card_id` (uuid, FK to credit_cards)
      - `amount` (numeric)
      - `merchant` (text)
      - `date` (date)
      - `category` (text)
      - `note` (text)
      - `is_installment` (boolean)
      - `installment_count` (integer)
      - `installment_number` (integer)
      - `installment_monthly_amount` (numeric)
      - `installment_has_interest` (boolean)
      - `parent_transaction_id` (uuid) - For installment series

    - `category_budgets` - Monthly category budgets
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to profiles)
      - `category` (text)
      - `monthly_limit` (numeric)

    - `statement_records` - Statement check-in records
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to profiles)
      - `card_id` (uuid, FK to credit_cards)
      - `cycle_month` (integer)
      - `cycle_year` (integer)
      - `statement_amount` (numeric)
      - `minimum_payment` (numeric)
      - `tracked_total` (numeric)
      - `mismatch_amount` (numeric)
      - `corte_date` (date)
      - `pago_date` (date)

    - `payment_records` - Payment check-in records
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to profiles)
      - `card_id` (uuid, FK to credit_cards)
      - `amount_paid` (numeric)
      - `date_paid` (date)
      - `was_full_payment` (boolean)
      - `was_before_corte` (boolean)
      - `statement_record_id` (uuid, FK to statement_records)

    - `card_policies` - Future: structured card policy data
      - `id` (uuid, PK)
      - `bank` (text)
      - `card_name` (text)
      - `country` (text)
      - `network` (text)
      - `annual_fee` (numeric)
      - `interest_rate_min` (numeric)
      - `interest_rate_max` (numeric)
      - `rewards_type` (text)
      - `rewards_details` (jsonb)
      - `benefits` (jsonb)
      - `last_updated` (timestamptz)

  2. Security
    - RLS enabled on all tables
    - Users can only access their own data
    - card_policies is readable by all authenticated users
*/

-- Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id),
  country text DEFAULT '',
  language text DEFAULT 'es',
  monthly_net_income numeric DEFAULT 0,
  salary_day_1 integer DEFAULT 15,
  salary_day_2 integer,
  budget_mode text DEFAULT 'flexible',
  education_reminders boolean DEFAULT true,
  onboarding_completed boolean DEFAULT false,
  setup_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Fixed obligations
CREATE TABLE IF NOT EXISTS fixed_obligations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id),
  name text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  due_day integer DEFAULT 1,
  category text DEFAULT 'other',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE fixed_obligations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own obligations"
  ON fixed_obligations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own obligations"
  ON fixed_obligations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own obligations"
  ON fixed_obligations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own obligations"
  ON fixed_obligations FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Credit cards
CREATE TABLE IF NOT EXISTS credit_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id),
  nickname text NOT NULL,
  bank text DEFAULT '',
  network text DEFAULT 'visa',
  credit_limit numeric NOT NULL DEFAULT 0,
  corte_day integer NOT NULL DEFAULT 1,
  pago_day integer NOT NULL DEFAULT 15,
  annual_fee numeric DEFAULT 0,
  interest_rate numeric DEFAULT 0,
  rewards_type text DEFAULT 'none',
  category_bonuses jsonb DEFAULT '{}',
  supports_installments boolean DEFAULT true,
  current_statement_balance numeric DEFAULT 0,
  current_minimum_payment numeric DEFAULT 0,
  is_active boolean DEFAULT true,
  color text DEFAULT '#0EA5E9',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE credit_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own cards"
  ON credit_cards FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cards"
  ON credit_cards FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cards"
  ON credit_cards FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own cards"
  ON credit_cards FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Transactions
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id),
  card_id uuid NOT NULL REFERENCES credit_cards(id),
  amount numeric NOT NULL DEFAULT 0,
  merchant text DEFAULT '',
  date date NOT NULL DEFAULT CURRENT_DATE,
  category text DEFAULT 'other',
  note text DEFAULT '',
  is_installment boolean DEFAULT false,
  installment_count integer DEFAULT 1,
  installment_number integer DEFAULT 1,
  installment_monthly_amount numeric DEFAULT 0,
  installment_has_interest boolean DEFAULT false,
  parent_transaction_id uuid REFERENCES transactions(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own transactions"
  ON transactions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions"
  ON transactions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions"
  ON transactions FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own transactions"
  ON transactions FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Category budgets
CREATE TABLE IF NOT EXISTS category_budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id),
  category text NOT NULL,
  monthly_limit numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE category_budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own budgets"
  ON category_budgets FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own budgets"
  ON category_budgets FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own budgets"
  ON category_budgets FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own budgets"
  ON category_budgets FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Statement records
CREATE TABLE IF NOT EXISTS statement_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id),
  card_id uuid NOT NULL REFERENCES credit_cards(id),
  cycle_month integer NOT NULL,
  cycle_year integer NOT NULL,
  statement_amount numeric DEFAULT 0,
  minimum_payment numeric DEFAULT 0,
  tracked_total numeric DEFAULT 0,
  mismatch_amount numeric DEFAULT 0,
  corte_date date,
  pago_date date,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE statement_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own statements"
  ON statement_records FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own statements"
  ON statement_records FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own statements"
  ON statement_records FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Payment records
CREATE TABLE IF NOT EXISTS payment_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id),
  card_id uuid NOT NULL REFERENCES credit_cards(id),
  amount_paid numeric NOT NULL DEFAULT 0,
  date_paid date NOT NULL DEFAULT CURRENT_DATE,
  was_full_payment boolean DEFAULT false,
  was_before_corte boolean DEFAULT false,
  statement_record_id uuid REFERENCES statement_records(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payment_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own payments"
  ON payment_records FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payments"
  ON payment_records FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own payments"
  ON payment_records FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Card policies (future feature - readable by all authenticated)
CREATE TABLE IF NOT EXISTS card_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bank text NOT NULL,
  card_name text NOT NULL,
  country text DEFAULT '',
  network text DEFAULT 'visa',
  annual_fee numeric DEFAULT 0,
  interest_rate_min numeric DEFAULT 0,
  interest_rate_max numeric DEFAULT 0,
  rewards_type text DEFAULT 'none',
  rewards_details jsonb DEFAULT '{}',
  benefits jsonb DEFAULT '{}',
  last_updated timestamptz DEFAULT now()
);

ALTER TABLE card_policies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read card policies"
  ON card_policies FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);
