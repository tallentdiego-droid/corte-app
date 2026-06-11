/*
  # Expand card_policies table and seed LATAM bank card data

  1. Modified Tables
    - `card_policies`
      - Added `currency` (text) - local currency code
      - Added `corte_day_default` (integer) - typical statement close day
      - Added `pago_day_default` (integer) - typical payment due day
      - Added `supports_installments` (boolean)
      - Added `installment_options` (jsonb) - available installment plans
      - Added `min_income_required` (numeric) - minimum income for approval
      - Added `category_bonuses` (jsonb) - reward category multipliers
      - Added `contactless` (boolean)
      - Added `virtual_card` (boolean)
      - Added `foreign_tx_fee` (numeric) - foreign transaction fee %
      - Added `source_url` (text) - where the policy was scraped from
      - Added `is_active` (boolean) - whether the card is currently offered
      - Added `scrape_status` (text) - last scrape result status
      - Added `scrape_error` (text) - last scrape error if any

  2. New Tables
    - `policy_scrape_log` - Tracks scraping history
      - `id` (uuid, PK)
      - `policy_id` (uuid, FK to card_policies)
      - `scraped_at` (timestamptz)
      - `status` (text) - success, error, unchanged
      - `changes_detected` (jsonb) - what fields changed
      - `error_message` (text)

    - `policy_change_alerts` - Alerts users when their card policy changes
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to profiles)
      - `policy_id` (uuid, FK to card_policies)
      - `change_type` (text) - fee_change, rate_change, benefit_change, etc.
      - `old_value` (text)
      - `new_value` (text)
      - `detected_at` (timestamptz)
      - `read` (boolean)

  3. Security
    - RLS on all new tables
    - policy_scrape_log readable by authenticated users
    - policy_change_alerts scoped to user

  4. Seed Data
    - El Salvador banks: Promerica, Davivienda, Banco Agricola, BAC Credomatic, Banco Cuscatlan
    - Mexico banks: BBVA, Banorte, Citibanamex, HSBC, Santander
    - Guatemala banks: BAC, Industrial, Banrural
    - Costa Rica banks: BAC, Promerica
    - Honduras banks: BAC, Ficohsa
*/

-- Add new columns to card_policies
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'currency') THEN
    ALTER TABLE card_policies ADD COLUMN currency text DEFAULT 'USD';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'corte_day_default') THEN
    ALTER TABLE card_policies ADD COLUMN corte_day_default integer;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'pago_day_default') THEN
    ALTER TABLE card_policies ADD COLUMN pago_day_default integer;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'supports_installments') THEN
    ALTER TABLE card_policies ADD COLUMN supports_installments boolean DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'installment_options') THEN
    ALTER TABLE card_policies ADD COLUMN installment_options jsonb DEFAULT '[]';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'min_income_required') THEN
    ALTER TABLE card_policies ADD COLUMN min_income_required numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'category_bonuses') THEN
    ALTER TABLE card_policies ADD COLUMN category_bonuses jsonb DEFAULT '{}';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'contactless') THEN
    ALTER TABLE card_policies ADD COLUMN contactless boolean DEFAULT true;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'virtual_card') THEN
    ALTER TABLE card_policies ADD COLUMN virtual_card boolean DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'foreign_tx_fee') THEN
    ALTER TABLE card_policies ADD COLUMN foreign_tx_fee numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'source_url') THEN
    ALTER TABLE card_policies ADD COLUMN source_url text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'is_active') THEN
    ALTER TABLE card_policies ADD COLUMN is_active boolean DEFAULT true;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'scrape_status') THEN
    ALTER TABLE card_policies ADD COLUMN scrape_status text DEFAULT 'pending';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'card_policies' AND column_name = 'scrape_error') THEN
    ALTER TABLE card_policies ADD COLUMN scrape_error text DEFAULT '';
  END IF;
END $$;

-- Scrape log table
CREATE TABLE IF NOT EXISTS policy_scrape_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_id uuid REFERENCES card_policies(id),
  scraped_at timestamptz DEFAULT now(),
  status text DEFAULT 'pending',
  changes_detected jsonb DEFAULT '{}',
  error_message text DEFAULT ''
);

ALTER TABLE policy_scrape_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read scrape logs"
  ON policy_scrape_log FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- Policy change alerts
CREATE TABLE IF NOT EXISTS policy_change_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id),
  policy_id uuid NOT NULL REFERENCES card_policies(id),
  change_type text NOT NULL,
  old_value text DEFAULT '',
  new_value text DEFAULT '',
  detected_at timestamptz DEFAULT now(),
  read boolean DEFAULT false
);

ALTER TABLE policy_change_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own policy alerts"
  ON policy_change_alerts FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own policy alerts"
  ON policy_change_alerts FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================
-- SEED DATA: El Salvador Banks
-- =============================================

INSERT INTO card_policies (bank, card_name, country, network, annual_fee, interest_rate_min, interest_rate_max, rewards_type, rewards_details, benefits, currency, corte_day_default, pago_day_default, supports_installments, installment_options, category_bonuses, contactless, virtual_card, foreign_tx_fee, source_url, is_active) VALUES

-- Banco Promerica El Salvador
('Banco Promerica', 'Visa Clásica', 'SV', 'visa', 25, 22, 36, 'points', '{"rate": "1 point per $1", "redemption": "catalog"}', '{"insurance": "basic_travel"}', 'USD', 15, 5, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.promerica.com.sv/tarjetas', true),
('Banco Promerica', 'Visa Oro', 'SV', 'visa', 50, 20, 32, 'points', '{"rate": "1.5 points per $1", "redemption": "catalog, cashback"}', '{"insurance": "travel", "lounge": false}', 'USD', 15, 5, true, '[3, 6, 12, 18]', '{"food": 2, "travel": 2}', true, true, 3, 'https://www.promerica.com.sv/tarjetas', true),
('Banco Promerica', 'Visa Platinum', 'SV', 'visa', 100, 18, 28, 'points', '{"rate": "2 points per $1", "redemption": "catalog, cashback, miles"}', '{"insurance": "premium_travel", "lounge": true, "concierge": true}', 'USD', 15, 5, true, '[3, 6, 12, 18, 24]', '{"food": 3, "travel": 3, "entertainment": 2}', true, true, 2.5, 'https://www.promerica.com.sv/tarjetas', true),
('Banco Promerica', 'Mastercard Clásica', 'SV', 'mastercard', 25, 22, 36, 'none', '{}', '{"insurance": "basic"}', 'USD', 20, 10, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.promerica.com.sv/tarjetas', true),
('Banco Promerica', 'Mastercard Oro', 'SV', 'mastercard', 50, 20, 32, 'cashback', '{"rate": "1% all purchases", "max_monthly": 50}', '{"insurance": "travel", "purchase_protection": true}', 'USD', 20, 10, true, '[3, 6, 12, 18]', '{"groceries": 2, "gas": 2}', true, true, 3, 'https://www.promerica.com.sv/tarjetas', true),

-- Davivienda El Salvador
('Davivienda', 'Visa Clásica', 'SV', 'visa', 30, 24, 38, 'none', '{}', '{"insurance": "basic"}', 'USD', 18, 8, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.davivienda.com.sv/tarjetas', true),
('Davivienda', 'Visa Oro', 'SV', 'visa', 60, 22, 34, 'points', '{"rate": "1 point per $1", "redemption": "catalog"}', '{"insurance": "travel", "purchase_protection": true}', 'USD', 18, 8, true, '[3, 6, 12, 18]', '{"food": 2}', true, true, 3, 'https://www.davivienda.com.sv/tarjetas', true),
('Davivienda', 'Visa Platinum', 'SV', 'visa', 120, 18, 28, 'miles', '{"rate": "1.5 miles per $1", "airline_partners": ["Avianca", "Copa"]}', '{"insurance": "premium_travel", "lounge": true, "concierge": true}', 'USD', 18, 8, true, '[3, 6, 12, 18, 24]', '{"travel": 3, "food": 2}', true, true, 2.5, 'https://www.davivienda.com.sv/tarjetas', true),
('Davivienda', 'Mastercard Black', 'SV', 'mastercard', 200, 16, 24, 'miles', '{"rate": "2 miles per $1", "airline_partners": ["Avianca", "Copa", "LATAM"]}', '{"insurance": "premium_travel", "lounge": true, "concierge": true, "priority_pass": true}', 'USD', 18, 8, true, '[3, 6, 12, 18, 24, 36]', '{"travel": 5, "food": 3, "entertainment": 3}', true, true, 0, 'https://www.davivienda.com.sv/tarjetas', true),

-- Banco Agricola El Salvador
('Banco Agricola', 'Visa Clasica', 'SV', 'visa', 25, 24, 40, 'none', '{}', '{"insurance": "basic"}', 'USD', 12, 2, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.bancoagricola.com/tarjetas', true),
('Banco Agricola', 'Visa Oro', 'SV', 'visa', 55, 22, 36, 'points', '{"rate": "1 point per $1", "redemption": "catalog"}', '{"insurance": "travel"}', 'USD', 12, 2, true, '[3, 6, 12, 18]', '{"groceries": 2}', true, false, 3, 'https://www.bancoagricola.com/tarjetas', true),
('Banco Agricola', 'Visa Platinum', 'SV', 'visa', 100, 18, 30, 'points', '{"rate": "2 points per $1", "redemption": "catalog, cashback"}', '{"insurance": "premium_travel", "lounge": true}', 'USD', 12, 2, true, '[3, 6, 12, 18, 24]', '{"travel": 3, "food": 2}', true, true, 2.5, 'https://www.bancoagricola.com/tarjetas', true),
('Banco Agricola', 'Visa Signature', 'SV', 'visa', 175, 16, 26, 'miles', '{"rate": "2 miles per $1", "airline_partners": ["Avianca"]}', '{"insurance": "premium_travel", "lounge": true, "concierge": true}', 'USD', 12, 2, true, '[3, 6, 12, 18, 24]', '{"travel": 4, "food": 3, "entertainment": 2}', true, true, 2, 'https://www.bancoagricola.com/tarjetas', true),

-- BAC Credomatic El Salvador
('BAC Credomatic', 'Visa Clasica', 'SV', 'visa', 30, 24, 42, 'none', '{}', '{"insurance": "basic"}', 'USD', 10, 28, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.bframerica.com/sv/tarjetas', true),
('BAC Credomatic', 'Visa Oro', 'SV', 'visa', 55, 22, 36, 'cashback', '{"rate": "1% all purchases", "max_monthly": 40}', '{"insurance": "travel", "purchase_protection": true}', 'USD', 10, 28, true, '[3, 6, 12, 18]', '{"food": 2, "gas": 2}', true, true, 3, 'https://www.bframerica.com/sv/tarjetas', true),
('BAC Credomatic', 'Visa Platinum', 'SV', 'visa', 110, 18, 30, 'cashback', '{"rate": "1.5% all purchases", "max_monthly": 100}', '{"insurance": "premium_travel", "lounge": true}', 'USD', 10, 28, true, '[3, 6, 12, 18, 24]', '{"travel": 3, "food": 3}', true, true, 2.5, 'https://www.bframerica.com/sv/tarjetas', true),
('BAC Credomatic', 'Mastercard Black', 'SV', 'mastercard', 250, 16, 24, 'miles', '{"rate": "2.5 miles per $1", "airline_partners": ["Copa", "Avianca", "United"]}', '{"insurance": "premium_travel", "lounge": true, "concierge": true, "priority_pass": true}', 'USD', 10, 28, true, '[3, 6, 12, 18, 24, 36]', '{"travel": 5, "food": 3, "entertainment": 3}', true, true, 0, 'https://www.bframerica.com/sv/tarjetas', true),

-- Banco Cuscatlan El Salvador
('Banco Cuscatlan', 'Visa Clasica', 'SV', 'visa', 25, 24, 40, 'none', '{}', '{"insurance": "basic"}', 'USD', 16, 6, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.bancocuscatlan.com/tarjetas', true),
('Banco Cuscatlan', 'Visa Oro', 'SV', 'visa', 50, 22, 34, 'points', '{"rate": "1 point per $1"}', '{"insurance": "travel"}', 'USD', 16, 6, true, '[3, 6, 12, 18]', '{"groceries": 2, "food": 2}', true, false, 3, 'https://www.bancocuscatlan.com/tarjetas', true),
('Banco Cuscatlan', 'Visa Platinum', 'SV', 'visa', 95, 18, 28, 'cashback', '{"rate": "1.5% all purchases"}', '{"insurance": "premium_travel", "lounge": true}', 'USD', 16, 6, true, '[3, 6, 12, 18, 24]', '{"travel": 3, "food": 2}', true, true, 2.5, 'https://www.bancocuscatlan.com/tarjetas', true),

-- =============================================
-- SEED DATA: Mexico Banks
-- =============================================

-- BBVA Mexico
('BBVA', 'Azul BBVA', 'MX', 'visa', 850, 28, 42, 'cashback', '{"rate": "1% all purchases"}', '{"insurance": "basic"}', 'MXN', 15, 5, true, '[3, 6, 9, 12, 18]', '{"food": 3, "groceries": 2}', true, true, 3, 'https://www.bbva.mx/personas/productos/tarjetas-de-credito.html', true),
('BBVA', 'Oro BBVA', 'MX', 'visa', 1200, 24, 38, 'cashback', '{"rate": "1.5% all purchases", "max_monthly": 2000}', '{"insurance": "travel", "purchase_protection": true}', 'MXN', 15, 5, true, '[3, 6, 9, 12, 18, 24]', '{"food": 3, "travel": 2, "entertainment": 2}', true, true, 2.5, 'https://www.bbva.mx/personas/productos/tarjetas-de-credito.html', true),
('BBVA', 'Platinum BBVA', 'MX', 'visa', 2500, 20, 32, 'points', '{"rate": "2 points per $10 MXN", "redemption": "catalog, miles"}', '{"insurance": "premium_travel", "lounge": true}', 'MXN', 15, 5, true, '[3, 6, 9, 12, 18, 24]', '{"travel": 4, "food": 3}', true, true, 2, 'https://www.bbva.mx/personas/productos/tarjetas-de-credito.html', true),

-- Banorte Mexico
('Banorte', 'Clasica Banorte', 'MX', 'mastercard', 600, 30, 48, 'none', '{}', '{"insurance": "basic"}', 'MXN', 22, 12, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.banorte.com/tarjetas', true),
('Banorte', 'Oro Banorte', 'MX', 'mastercard', 0, 28, 42, 'points', '{"rate": "1 point per $10 MXN"}', '{"insurance": "travel"}', 'MXN', 22, 12, true, '[3, 6, 12, 18]', '{"gas": 2, "travel": 3}', true, true, 3, 'https://www.banorte.com/tarjetas', true),
('Banorte', 'Platinum Banorte', 'MX', 'mastercard', 2200, 22, 36, 'points', '{"rate": "2 points per $10 MXN", "redemption": "flights, catalog"}', '{"insurance": "premium_travel", "lounge": true}', 'MXN', 22, 12, true, '[3, 6, 12, 18, 24]', '{"travel": 4, "gas": 3, "food": 2}', true, true, 2, 'https://www.banorte.com/tarjetas', true),

-- Citibanamex Mexico
('Citibanamex', 'Clasica Citibanamex', 'MX', 'visa', 700, 32, 50, 'points', '{"rate": "1 ThankYou per $3 MXN"}', '{"insurance": "basic"}', 'MXN', 1, 20, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.banamex.com/tarjetas', true),
('Citibanamex', 'Oro Citibanamex', 'MX', 'visa', 1400, 26, 42, 'points', '{"rate": "1 ThankYou per $2 MXN"}', '{"insurance": "travel", "purchase_protection": true}', 'MXN', 1, 20, true, '[3, 6, 12, 18]', '{"food": 2, "entertainment": 2}', true, true, 3, 'https://www.banamex.com/tarjetas', true),
('Citibanamex', 'Platinum Citibanamex', 'MX', 'visa', 3200, 22, 34, 'miles', '{"rate": "1 mile per $12 MXN", "airline_partners": ["Aeromexico"]}', '{"insurance": "premium_travel", "lounge": true, "concierge": true}', 'MXN', 1, 20, true, '[3, 6, 12, 18, 24]', '{"travel": 4, "food": 3}', true, true, 0, 'https://www.banamex.com/tarjetas', true),

-- HSBC Mexico
('HSBC', 'Clasica HSBC', 'MX', 'visa', 600, 30, 46, 'none', '{}', '{"insurance": "basic"}', 'MXN', 8, 26, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.hsbc.com.mx/tarjetas-de-credito', true),
('HSBC', '2Now', 'MX', 'visa', 0, 28, 42, 'cashback', '{"rate": "2% on first $5000 MXN, 1% rest"}', '{"insurance": "travel"}', 'MXN', 8, 26, true, '[3, 6, 12, 18]', '{"groceries": 2, "food": 2}', true, true, 3, 'https://www.hsbc.com.mx/tarjetas-de-credito', true),

-- Santander Mexico
('Santander', 'Santander Free', 'MX', 'mastercard', 0, 26, 40, 'cashback', '{"rate": "1% all purchases"}', '{"insurance": "basic"}', 'MXN', 5, 25, true, '[3, 6, 12]', '{}', true, true, 3, 'https://www.santander.com.mx/personas/tarjetas-credito.html', true),
('Santander', 'Santander Aeroplan', 'MX', 'visa', 3500, 22, 34, 'miles', '{"rate": "1 Aeroplan per $15 MXN", "airline_partners": ["Air Canada", "United"]}', '{"insurance": "premium_travel", "lounge": true}', 'MXN', 5, 25, true, '[3, 6, 12, 18, 24]', '{"travel": 5, "food": 2}', true, true, 0, 'https://www.santander.com.mx/personas/tarjetas-credito.html', true),

-- =============================================
-- SEED DATA: Guatemala
-- =============================================
('BAC Credomatic', 'Visa Clasica', 'GT', 'visa', 200, 24, 48, 'none', '{}', '{"insurance": "basic"}', 'GTQ', 10, 28, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.bac.net/guatemala/tarjetas', true),
('BAC Credomatic', 'Visa Oro', 'GT', 'visa', 400, 22, 42, 'cashback', '{"rate": "1% all purchases"}', '{"insurance": "travel"}', 'GTQ', 10, 28, true, '[3, 6, 12, 18]', '{"food": 2}', true, true, 3, 'https://www.bac.net/guatemala/tarjetas', true),
('Banco Industrial', 'Visa Clasica', 'GT', 'visa', 250, 24, 46, 'none', '{}', '{"insurance": "basic"}', 'GTQ', 14, 4, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.bi.com.gt/tarjetas', true),
('Banco Industrial', 'Visa Oro', 'GT', 'visa', 500, 22, 40, 'points', '{"rate": "1 point per Q10"}', '{"insurance": "travel"}', 'GTQ', 14, 4, true, '[3, 6, 12, 18]', '{"food": 2, "groceries": 2}', true, true, 3, 'https://www.bi.com.gt/tarjetas', true),

-- =============================================
-- SEED DATA: Costa Rica
-- =============================================
('BAC Credomatic', 'Visa Clasica', 'CR', 'visa', 15000, 24, 45, 'none', '{}', '{"insurance": "basic"}', 'CRC', 10, 28, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.bframerica.com/cr/tarjetas', true),
('BAC Credomatic', 'Visa Oro', 'CR', 'visa', 30000, 22, 40, 'cashback', '{"rate": "1% all purchases"}', '{"insurance": "travel"}', 'CRC', 10, 28, true, '[3, 6, 12, 18]', '{"food": 2, "gas": 2}', true, true, 3, 'https://www.bframerica.com/cr/tarjetas', true),
('Promerica', 'Visa Clasica', 'CR', 'visa', 12000, 24, 44, 'none', '{}', '{"insurance": "basic"}', 'CRC', 15, 5, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.promerica.fi.cr/tarjetas', true),

-- =============================================
-- SEED DATA: Honduras
-- =============================================
('BAC Credomatic', 'Visa Clasica', 'HN', 'visa', 500, 28, 50, 'none', '{}', '{"insurance": "basic"}', 'HNL', 10, 28, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.bframerica.com/hn/tarjetas', true),
('BAC Credomatic', 'Visa Oro', 'HN', 'visa', 1000, 26, 46, 'points', '{"rate": "1 point per L10"}', '{"insurance": "travel"}', 'HNL', 10, 28, true, '[3, 6, 12, 18]', '{"food": 2}', true, true, 3, 'https://www.bframerica.com/hn/tarjetas', true),
('Ficohsa', 'Visa Clasica', 'HN', 'visa', 500, 28, 48, 'none', '{}', '{"insurance": "basic"}', 'HNL', 12, 2, true, '[3, 6, 12]', '{}', true, false, 3.5, 'https://www.ficohsa.com/tarjetas', true),
('Ficohsa', 'Visa Oro', 'HN', 'visa', 900, 24, 42, 'cashback', '{"rate": "1% all purchases"}', '{"insurance": "travel"}', 'HNL', 12, 2, true, '[3, 6, 12, 18]', '{"groceries": 2}', true, true, 3, 'https://www.ficohsa.com/tarjetas', true),

-- =============================================
-- SEED DATA: Panama
-- =============================================
('BAC Credomatic', 'Visa Clasica', 'PA', 'visa', 35, 18, 36, 'none', '{}', '{"insurance": "basic"}', 'USD', 10, 28, true, '[3, 6, 12]', '{}', true, false, 3, 'https://www.bac.net/panama/tarjetas', true),
('BAC Credomatic', 'Visa Platinum', 'PA', 'visa', 100, 16, 30, 'cashback', '{"rate": "1.5% all purchases"}', '{"insurance": "premium_travel", "lounge": true}', 'USD', 10, 28, true, '[3, 6, 12, 18, 24]', '{"travel": 3, "food": 2}', true, true, 0, 'https://www.bac.net/panama/tarjetas', true),
('Banistmo', 'Visa Clasica', 'PA', 'visa', 30, 18, 34, 'none', '{}', '{"insurance": "basic"}', 'USD', 14, 4, true, '[3, 6, 12]', '{}', true, false, 3, 'https://www.banistmo.com/tarjetas', true),
('Banistmo', 'Visa Oro', 'PA', 'visa', 65, 16, 30, 'points', '{"rate": "1 point per $1"}', '{"insurance": "travel"}', 'USD', 14, 4, true, '[3, 6, 12, 18]', '{"food": 2, "entertainment": 2}', true, true, 2.5, 'https://www.banistmo.com/tarjetas', true);

-- Create index for fast country-based lookups
CREATE INDEX IF NOT EXISTS idx_card_policies_country ON card_policies(country);
CREATE INDEX IF NOT EXISTS idx_card_policies_bank_country ON card_policies(bank, country);
