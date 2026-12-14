import { getSupabaseClient } from './supabaseClient';
import type { Guest, Party } from './types';

export const SAVED_CODE_STORAGE_KEY = 'ec_wedding_code';
const MOCK_DB_STORAGE_KEY = 'ec_wedding_mock_db_v1';

const HEX_CODE_REGEX = /^[0-9A-F]{4,8}$/;

export function normalizeHexCode(input: string): string {
  return input.replace(/#/g, '').replace(/\s+/g, '').toUpperCase().slice(0, 8);
}

export function isValidHexCode(input: string): boolean {
  return HEX_CODE_REGEX.test(normalizeHexCode(input));
}

export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK_DB === 'true';
}

function createInitialMockData(): Record<string, Party> {
  return {
    A1B2C3: {
      id: '11111111-1111-4111-8111-111111111111',
      hex_code: 'A1B2C3',
      party_name: 'Familia Morales Quirós',
      guests: [
        {
          id: '11111111-aaaa-4111-8111-000000000001',
          full_name: 'Carlos Morales',
          is_confirmed: false,
          confirmed_at: null,
        },
        {
          id: '11111111-aaaa-4111-8111-000000000002',
          full_name: 'Sofía Quirós',
          is_confirmed: false,
          confirmed_at: null,
        },
        {
          id: '11111111-aaaa-4111-8111-000000000003',
          full_name: 'Mateo Morales Quirós',
          is_confirmed: false,
          confirmed_at: null,
        },
      ],
    },
    D4E5F6: {
      id: '22222222-2222-4222-8222-222222222222',
      hex_code: 'D4E5F6',
      party_name: 'Andrés y Valeria',
      guests: [
        {
          id: '22222222-bbbb-4222-8222-000000000001',
          full_name: 'Andrés Solís',
          is_confirmed: true,
          confirmed_at: '2026-12-10T18:30:00.000Z',
        },
        {
          id: '22222222-bbbb-4222-8222-000000000002',
          full_name: 'Valeria Fernández',
          is_confirmed: false,
          confirmed_at: null,
        },
      ],
    },
    F00D99: {
      id: '33333333-3333-4333-8333-333333333333',
      hex_code: 'F00D99',
      party_name: 'Camila Rojas y Acompañante',
      guests: [
        {
          id: '33333333-cccc-4333-8333-000000000001',
          full_name: 'Camila Rojas',
          is_confirmed: false,
          confirmed_at: null,
        },
        {
          id: '33333333-cccc-4333-8333-000000000002',
          full_name: 'Diego Alvarado',
          is_confirmed: false,
          confirmed_at: null,
        },
      ],
    },
  };
}

function readMockDb(): Record<string, Party> {
  if (typeof window === 'undefined') {
    return createInitialMockData();
  }

  try {
    const raw = window.localStorage.getItem(MOCK_DB_STORAGE_KEY);
    if (!raw) {
      const seed = createInitialMockData();
      window.localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Record<string, Party>;
    if (!parsed || typeof parsed !== 'object') {
      const seed = createInitialMockData();
      window.localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return createInitialMockData();
  }
}

function writeMockDb(db: Record<string, Party>): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(db));
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getPartyByCode(hexCode: string): Promise<Party | null> {
  const cleanCode = normalizeHexCode(hexCode);
  if (!HEX_CODE_REGEX.test(cleanCode)) {
    return null;
  }

  if (isMockMode()) {
    await delay(280);
    const db = readMockDb();
    const party = db[cleanCode];
    if (!party) return null;
    // Return a deep clone to prevent accidental state mutation
    return {
      ...party,
      guests: party.guests.map((g) => ({ ...g })),
    };
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('get_party_by_code', {
    p_hex_code: cleanCode,
  });

  if (error) {
    throw new Error(error.message || 'Error al consultar la invitación.');
  }

  if (!data) {
    return null;
  }

  return data as Party;
}

export async function confirmGuestRsvp(
  hexCode: string,
  guestId: string
): Promise<Guest> {
  const cleanCode = normalizeHexCode(hexCode);
  if (!HEX_CODE_REGEX.test(cleanCode)) {
    throw new Error('Código de invitación no válido.');
  }

  if (isMockMode()) {
    await delay(420);
    const db = readMockDb();
    const party = db[cleanCode];
    if (!party) {
      throw new Error('Código de invitación no encontrado.');
    }

    const guestIndex = party.guests.findIndex((g) => g.id === guestId);
    if (guestIndex === -1) {
      throw new Error('Invitado no encontrado en esta invitación.');
    }

    const currentGuest = party.guests[guestIndex];
    // Strict one-way confirmation (mirrors DB-layer constraint)
    const updatedGuest: Guest = {
      ...currentGuest,
      is_confirmed: true,
      confirmed_at: currentGuest.confirmed_at || new Date().toISOString(),
    };

    party.guests[guestIndex] = updatedGuest;
    writeMockDb(db);
    return { ...updatedGuest };
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('confirm_guest_rsvp', {
    p_hex_code: cleanCode,
    p_guest_id: guestId,
  });

  if (error) {
    throw new Error(error.message || 'No se pudo confirmar la asistencia.');
  }

  if (!data) {
    throw new Error('Respuesta inesperada al confirmar la asistencia.');
  }

  return data as Guest;
}
