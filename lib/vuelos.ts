type Vuelo = { de: string; a: string; desde?: string | null; hasta?: string | null; personas?: number };

export function googleFlights({ de, a, desde, hasta, personas }: Vuelo) {
  const fechas = desde && hasta ? ` on ${desde} through ${hasta}` : "";
  const gente = personas ? ` for ${personas} adults` : "";
  return `https://www.google.com/travel/flights?hl=es&curr=USD&q=${encodeURIComponent(`Flights to ${a} from ${de}${fechas}${gente}`)}`;
}

// Kayak solo entiende códigos de aeropuerto y fechas exactas.
export function kayak({ de, a, desde, hasta, personas }: Vuelo) {
  const codigo = /^[A-Z]{3}$/;
  if (!codigo.test(de) || !codigo.test(a) || !desde || !hasta) return null;
  return `https://www.kayak.com/flights/${de}-${a}/${desde}/${hasta}/${personas ?? 1}adults`;
}
