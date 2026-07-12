
-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enums
CREATE TYPE public.app_role AS ENUM ('admin', 'customer');
CREATE TYPE public.tx_type AS ENUM ('deposit', 'withdrawal', 'transfer', 'adjustment', 'fee');
CREATE TYPE public.tx_direction AS ENUM ('credit', 'debit');
CREATE TYPE public.tx_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'reversed', 'under_review');
CREATE TYPE public.kyc_status AS ENUM ('unverified', 'pending', 'verified', 'rejected');
CREATE TYPE public.deposit_sub_status AS ENUM ('submitted', 'transaction_found', 'awaiting_confirmations', 'under_review', 'credited', 'rejected');
CREATE TYPE public.withdrawal_status AS ENUM ('pending_review', 'approved', 'broadcast', 'confirming', 'completed', 'failed', 'rejected');

-- Utility trigger
CREATE OR REPLACE FUNCTION public.tg_set_updated_at() RETURNS trigger AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql SET search_path = public;

-- ============================================================
-- profiles
-- ============================================================
CREATE TABLE public.profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  date_of_birth DATE,
  address TEXT,
  country TEXT,
  id_type TEXT,
  id_number TEXT,
  occupation TEXT,
  source_of_funds TEXT,
  pin_hash TEXT,
  kyc_status public.kyc_status NOT NULL DEFAULT 'unverified',
  account_number TEXT NOT NULL DEFAULT ('CRE' || LPAD((FLOOR(RANDOM()*1000000000))::text, 10, '0')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- ============================================================
-- user_roles
-- ============================================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE POLICY "roles self read" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- profile policies (now that has_role exists)
-- ============================================================
CREATE POLICY "profile owner read" ON public.profiles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profile owner update" ON public.profiles FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- accounts (balance ledger)
-- ============================================================
CREATE TABLE public.accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  currency TEXT NOT NULL DEFAULT 'USD',
  available_balance NUMERIC(18,2) NOT NULL DEFAULT 0,
  pending_balance NUMERIC(18,2) NOT NULL DEFAULT 0,
  held_balance NUMERIC(18,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, currency)
);
GRANT SELECT ON public.accounts TO authenticated;
GRANT ALL ON public.accounts TO service_role;
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_accounts_updated BEFORE UPDATE ON public.accounts FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "accounts owner read" ON public.accounts FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "accounts admin write" ON public.accounts FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "accounts admin insert" ON public.accounts FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- transactions
-- ============================================================
CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type public.tx_type NOT NULL,
  direction public.tx_direction NOT NULL,
  amount NUMERIC(18,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  description TEXT NOT NULL DEFAULT '',
  counterparty TEXT,
  status public.tx_status NOT NULL DEFAULT 'completed',
  reference TEXT NOT NULL DEFAULT ('TX-' || UPPER(substr(md5(random()::text), 1, 10))),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_tx_user_created ON public.transactions(user_id, created_at DESC);
GRANT SELECT ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tx owner read" ON public.transactions FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "tx admin insert" ON public.transactions FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "tx admin update" ON public.transactions FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- crypto_deposit_addresses (admin-managed)
-- ============================================================
CREATE TABLE public.crypto_deposit_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset TEXT NOT NULL,
  network TEXT NOT NULL,
  address TEXT NOT NULL,
  memo TEXT,
  min_deposit NUMERIC(24,8) NOT NULL DEFAULT 0,
  required_confirmations INT NOT NULL DEFAULT 3,
  warning TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (asset, network)
);
GRANT SELECT ON public.crypto_deposit_addresses TO authenticated;
GRANT ALL ON public.crypto_deposit_addresses TO service_role;
ALTER TABLE public.crypto_deposit_addresses ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_cda_updated BEFORE UPDATE ON public.crypto_deposit_addresses FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "cda read active" ON public.crypto_deposit_addresses FOR SELECT TO authenticated
  USING (is_active = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "cda admin write" ON public.crypto_deposit_addresses FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- crypto_deposit_submissions
-- ============================================================
CREATE TABLE public.crypto_deposit_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  asset TEXT NOT NULL,
  network TEXT NOT NULL,
  receiving_address TEXT NOT NULL,
  amount_sent NUMERIC(24,8) NOT NULL,
  sender_address TEXT,
  tx_hash TEXT,
  proof_url TEXT,
  status public.deposit_sub_status NOT NULL DEFAULT 'submitted',
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cds_user ON public.crypto_deposit_submissions(user_id, created_at DESC);
GRANT SELECT, INSERT ON public.crypto_deposit_submissions TO authenticated;
GRANT ALL ON public.crypto_deposit_submissions TO service_role;
ALTER TABLE public.crypto_deposit_submissions ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_cds_updated BEFORE UPDATE ON public.crypto_deposit_submissions FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "cds owner read" ON public.crypto_deposit_submissions FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "cds owner insert" ON public.crypto_deposit_submissions FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "cds admin update" ON public.crypto_deposit_submissions FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- withdrawal_requests
-- ============================================================
CREATE TABLE public.withdrawal_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  method TEXT NOT NULL, -- 'fiat' or 'crypto'
  asset TEXT NOT NULL DEFAULT 'USD',
  network TEXT,
  amount NUMERIC(24,8) NOT NULL,
  fee NUMERIC(24,8) NOT NULL DEFAULT 0,
  recipient TEXT NOT NULL,
  recipient_label TEXT,
  memo TEXT,
  note TEXT,
  status public.withdrawal_status NOT NULL DEFAULT 'pending_review',
  tx_hash TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_wr_user ON public.withdrawal_requests(user_id, created_at DESC);
GRANT SELECT, INSERT ON public.withdrawal_requests TO authenticated;
GRANT ALL ON public.withdrawal_requests TO service_role;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_wr_updated BEFORE UPDATE ON public.withdrawal_requests FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "wr owner read" ON public.withdrawal_requests FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "wr owner insert" ON public.withdrawal_requests FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "wr admin update" ON public.withdrawal_requests FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- PIN helpers
-- ============================================================
CREATE OR REPLACE FUNCTION public.set_pin(_pin TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF _pin !~ '^[0-9]{4,6}$' THEN RAISE EXCEPTION 'PIN must be 4-6 digits'; END IF;
  UPDATE public.profiles SET pin_hash = crypt(_pin, gen_salt('bf', 8)) WHERE user_id = auth.uid();
END; $$;

CREATE OR REPLACE FUNCTION public.verify_pin(_pin TEXT)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE _hash TEXT;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  SELECT pin_hash INTO _hash FROM public.profiles WHERE user_id = auth.uid();
  IF _hash IS NULL THEN RETURN false; END IF;
  RETURN _hash = crypt(_pin, _hash);
END; $$;

GRANT EXECUTE ON FUNCTION public.set_pin(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_pin(TEXT) TO authenticated;

-- ============================================================
-- Auto-provision on signup
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE _pin TEXT;
BEGIN
  INSERT INTO public.profiles (
    user_id, full_name, email, phone, date_of_birth, address, country,
    id_type, id_number, occupation, source_of_funds
  ) VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    NULLIF(NEW.raw_user_meta_data->>'date_of_birth','')::DATE,
    NEW.raw_user_meta_data->>'address',
    NEW.raw_user_meta_data->>'country',
    NEW.raw_user_meta_data->>'id_type',
    NEW.raw_user_meta_data->>'id_number',
    NEW.raw_user_meta_data->>'occupation',
    NEW.raw_user_meta_data->>'source_of_funds'
  );

  INSERT INTO public.accounts (user_id, currency) VALUES (NEW.id, 'USD');
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'customer') ON CONFLICT DO NOTHING;

  _pin := NEW.raw_user_meta_data->>'pin';
  IF _pin IS NOT NULL AND _pin ~ '^[0-9]{4,6}$' THEN
    UPDATE public.profiles SET pin_hash = crypt(_pin, gen_salt('bf', 8)) WHERE user_id = NEW.id;
  END IF;

  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- Realtime
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.accounts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;

-- Seed a couple of default crypto addresses for demo
INSERT INTO public.crypto_deposit_addresses (asset, network, address, min_deposit, required_confirmations, warning) VALUES
  ('BTC', 'Bitcoin', 'bc1qexampledepositaddressplaceholder0000000', 0.0005, 2, 'Send only BTC on the Bitcoin network to this address.'),
  ('ETH', 'ERC-20', '0xExampleDepositAddressPlaceholder00000000000', 0.01, 12, 'Send only ETH on the Ethereum (ERC-20) network to this address.'),
  ('USDT', 'ERC-20', '0xExampleUsdtErc20DepositAddress00000000000', 10, 12, 'Send only USDT on the Ethereum (ERC-20) network to this address.'),
  ('USDT', 'TRC-20', 'TExampleUsdtTrc20DepositAddress0000000', 10, 20, 'Send only USDT on the Tron (TRC-20) network to this address.'),
  ('USDT', 'BEP-20', '0xExampleUsdtBep20DepositAddress00000000000', 10, 15, 'Send only USDT on the BNB Smart Chain (BEP-20) network to this address.'),
  ('SOL', 'Solana', 'SoLExampleDepositAddressPlaceholder0000000', 0.05, 32, 'Send only SOL on the Solana network to this address.');
