import "server-only";
import { hoy } from "./fechas";
import { supabaseServidor } from "./servidor";

export type Viaje = {
  id: number;
  lugar: string | null;
  fechas: string | null; // aproximadas, cuando no hay fechas exactas
  desde: string | null;
  hasta: string | null;
  presupuesto: string | null;
  notas: string | null;
  itinerario: unknown;
};

// Separa los viajes según sus fechas. Los que no tienen fecha cuentan como próximos.
export async function losViajes() {
  const { data, error } = await (await supabaseServidor()).from("viajes").select("*").order("creado", { ascending: false });
  if (error) console.error("No se cargaron los viajes:", error.message);
  const viajes = (data ?? []) as Viaje[];
  const dia = hoy();
  const fin = (v: Viaje) => v.hasta ?? v.desde;
  const pasados = viajes.filter((v) => (fin(v) ?? dia) < dia).sort((a, b) => fin(b)!.localeCompare(fin(a)!));
  const ahora = viajes.filter((v) => v.desde && v.desde <= dia && fin(v)! >= dia);
  const proximos = viajes.filter((v) => !pasados.includes(v) && !ahora.includes(v))
    .sort((a, b) => (a.desde ?? "9999").localeCompare(b.desde ?? "9999"));
  return { pasados, ahora, proximos, error };
}
