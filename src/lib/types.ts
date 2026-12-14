export interface Guest {
  id: string;
  full_name: string;
  is_confirmed: boolean;
  confirmed_at: string | null;
}

export interface Party {
  id: string;
  hex_code: string;
  party_name: string;
  guests: Guest[];
}

export type TabId = 'lugar' | 'vestimenta' | 'regalos' | 'confirmacion' | 'fotos';
