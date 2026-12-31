// Lo que comparten el mapa (navegador) y las rutas de Google (servidor).
export type Lugar = {
  id: string;
  nombre: string;
  esCiudad: boolean; // ciudad o país, no un sitio puntual
  tipo: string | null;
  zona: string;
  lat: number;
  lng: number;
  foto: string | null;
  credito: string | null;
};
export type Sugerencia = { id: string; texto: string };

export const CATEGORIAS = {
  ver: { nombre: "Qué ver", tipos: ["tourist_attraction", "museum"] },
  playa: { nombre: "Playas", tipos: ["beach"] },
  comida: { nombre: "Comida", tipos: ["restaurant"] },
  fiesta: { nombre: "Fiesta", tipos: ["night_club", "bar"] },
  naturaleza: { nombre: "Naturaleza", tipos: ["national_park", "park", "hiking_area"] },
  compras: { nombre: "Compras", tipos: ["market", "shopping_mall"] },
};
export type Categoria = keyof typeof CATEGORIAS;
