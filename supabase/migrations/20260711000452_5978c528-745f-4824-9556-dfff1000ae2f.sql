
-- 1) Self-serve admin claim via shared password
CREATE OR REPLACE FUNCTION public.claim_admin(_password TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN FALSE; END IF;
  IF _password IS NULL OR _password <> 'Isaac 912524' THEN RETURN FALSE; END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), 'admin')
    ON CONFLICT DO NOTHING;
  RETURN TRUE;
END;
$$;

-- 2) User messages (admin -> user inbox shown on dashboard)
CREATE TABLE IF NOT EXISTS public.user_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  sent_by UUID REFERENCES auth.users(id),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.user_messages TO authenticated;
GRANT ALL ON public.user_messages TO service_role;
ALTER TABLE public.user_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "msg_owner_read" ON public.user_messages;
CREATE POLICY "msg_owner_read" ON public.user_messages FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "msg_owner_update" ON public.user_messages;
CREATE POLICY "msg_owner_update" ON public.user_messages FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "msg_admin_insert" ON public.user_messages;
CREATE POLICY "msg_admin_insert" ON public.user_messages FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "msg_admin_delete" ON public.user_messages;
CREATE POLICY "msg_admin_delete" ON public.user_messages FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'admin'));

ALTER PUBLICATION supabase_realtime ADD TABLE public.user_messages;

-- 3) Card deposit submissions (fiat card deposit queue)
CREATE TABLE IF NOT EXISTS public.card_deposit_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_last4 TEXT NOT NULL,
  card_brand TEXT,
  expiry TEXT,
  amount NUMERIC(18,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.card_deposit_submissions TO authenticated;
GRANT ALL ON public.card_deposit_submissions TO service_role;
ALTER TABLE public.card_deposit_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "cds_owner_rw" ON public.card_deposit_submissions;
CREATE POLICY "cds_owner_rw" ON public.card_deposit_submissions FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "cds_owner_insert" ON public.card_deposit_submissions;
CREATE POLICY "cds_owner_insert" ON public.card_deposit_submissions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "cds_admin_update" ON public.card_deposit_submissions;
CREATE POLICY "cds_admin_update" ON public.card_deposit_submissions FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
