-- ============================================================================
-- Caro & Esteban Wedding Invitation — Supabase PostgreSQL Schema & RPCs
-- Event Date: Febrero 20, 2027
-- Security Model:
--   - RLS enabled on `public.parties` and `public.guests` with ZERO public
--     table policies (direct table reads/writes from `anon` are completely blocked).
--   - All client reads and one-way RSVP confirmations go through two
--     SECURITY DEFINER RPC functions granted to `anon`.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Tables
CREATE TABLE IF NOT EXISTS public.parties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hex_code TEXT NOT NULL UNIQUE,
  party_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT parties_hex_code_format CHECK (hex_code ~ '^[0-9A-F]{4,8}$')
);

CREATE TABLE IF NOT EXISTS public.guests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id UUID NOT NULL REFERENCES public.parties(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  is_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  confirmed_at TIMESTAMPTZ,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_guests_party_sort
  ON public.guests (party_id, sort_order, full_name);

-- 2. Row-Level Security (Strict lockdown — no public policies)
ALTER TABLE public.parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.parties FROM anon, authenticated;
REVOKE ALL ON TABLE public.guests FROM anon, authenticated;

-- 3. RPC: get_party_by_code(p_hex_code TEXT) RETURNS JSONB
-- Cleans input (strips '#' and whitespace, uppercases) and returns either NULL
-- or { id, hex_code, party_name, guests: [{ id, full_name, is_confirmed, confirmed_at }] }.
CREATE OR REPLACE FUNCTION public.get_party_by_code(p_hex_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_code TEXT;
  v_result JSONB;
BEGIN
  v_clean_code := REGEXP_REPLACE(
    UPPER(TRIM(REPLACE(COALESCE(p_hex_code, ''), '#', ''))),
    '\s+',
    '',
    'g'
  );

  IF v_clean_code !~ '^[0-9A-F]{4,8}$' THEN
    RETURN NULL;
  END IF;

  SELECT jsonb_build_object(
    'id', p.id,
    'hex_code', p.hex_code,
    'party_name', p.party_name,
    'guests', COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', g.id,
            'full_name', g.full_name,
            'is_confirmed', g.is_confirmed,
            'confirmed_at', g.confirmed_at
          )
          ORDER BY g.sort_order ASC, g.full_name ASC
        )
        FROM public.guests g
        WHERE g.party_id = p.id
      ),
      '[]'::jsonb
    )
  )
  INTO v_result
  FROM public.parties p
  WHERE p.hex_code = v_clean_code;

  RETURN v_result;
END;
$$;

-- 4. RPC: confirm_guest_rsvp(p_hex_code TEXT, p_guest_id UUID) RETURNS JSONB
-- Verifies that `p_guest_id` belongs to the party matching `p_hex_code` and
-- performs a strict ONE-WAY confirmation (no boolean parameter — cannot undo).
CREATE OR REPLACE FUNCTION public.confirm_guest_rsvp(
  p_hex_code TEXT,
  p_guest_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_code TEXT;
  v_party_id UUID;
  v_updated JSONB;
BEGIN
  v_clean_code := REGEXP_REPLACE(
    UPPER(TRIM(REPLACE(COALESCE(p_hex_code, ''), '#', ''))),
    '\s+',
    '',
    'g'
  );

  IF v_clean_code !~ '^[0-9A-F]{4,8}$' OR p_guest_id IS NULL THEN
    RAISE EXCEPTION 'Código o invitado no válido';
  END IF;

  SELECT p.id
  INTO v_party_id
  FROM public.parties p
  WHERE p.hex_code = v_clean_code;

  IF v_party_id IS NULL THEN
    RAISE EXCEPTION 'Código de invitación no encontrado';
  END IF;

  UPDATE public.guests g
  SET
    is_confirmed = TRUE,
    confirmed_at = COALESCE(g.confirmed_at, NOW())
  WHERE g.id = p_guest_id
    AND g.party_id = v_party_id
  RETURNING jsonb_build_object(
    'id', g.id,
    'full_name', g.full_name,
    'is_confirmed', g.is_confirmed,
    'confirmed_at', g.confirmed_at
  )
  INTO v_updated;

  IF v_updated IS NULL THEN
    RAISE EXCEPTION 'El invitado no pertenece a esta invitación';
  END IF;

  RETURN v_updated;
END;
$$;

-- Grant execute permissions on the RPCs ONLY
REVOKE ALL ON FUNCTION public.get_party_by_code(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.confirm_guest_rsvp(TEXT, UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_party_by_code(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_guest_rsvp(TEXT, UUID) TO anon, authenticated;

-- ============================================================================
-- 5. SAMPLE SEED DATA (Optional — uncomment to insert 3 test parties)
-- Codes: A1B2C3, D4E5F6, F00D99
-- ============================================================================
/*
WITH p1 AS (
  INSERT INTO public.parties (hex_code, party_name)
  VALUES ('A1B2C3', 'Familia Morales Quirós')
  ON CONFLICT (hex_code) DO NOTHING
  RETURNING id
)
INSERT INTO public.guests (party_id, full_name, sort_order)
SELECT p1.id, g.full_name, g.sort_order
FROM p1
CROSS JOIN (
  VALUES
    ('Carlos Morales', 1),
    ('Sofía Quirós', 2),
    ('Mateo Morales Quirós', 3)
) AS g(full_name, sort_order);

WITH p2 AS (
  INSERT INTO public.parties (hex_code, party_name)
  VALUES ('D4E5F6', 'Andrés y Valeria')
  ON CONFLICT (hex_code) DO NOTHING
  RETURNING id
)
INSERT INTO public.guests (party_id, full_name, is_confirmed, confirmed_at, sort_order)
SELECT p2.id, g.full_name, g.is_confirmed, g.confirmed_at, g.sort_order
FROM p2
CROSS JOIN (
  VALUES
    ('Andrés Solís', TRUE, NOW() - INTERVAL '2 days', 1),
    ('Valeria Fernández', FALSE, NULL::TIMESTAMPTZ, 2)
) AS g(full_name, is_confirmed, confirmed_at, sort_order);

WITH p3 AS (
  INSERT INTO public.parties (hex_code, party_name)
  VALUES ('F00D99', 'Camila Rojas y Acompañante')
  ON CONFLICT (hex_code) DO NOTHING
  RETURNING id
)
INSERT INTO public.guests (party_id, full_name, sort_order)
SELECT p3.id, g.full_name, g.sort_order
FROM p3
CROSS JOIN (
  VALUES
    ('Camila Rojas', 1),
    ('Diego Alvarado', 2)
) AS g(full_name, sort_order);
*/
