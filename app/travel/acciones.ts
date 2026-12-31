"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hoy } from "@/lib/fechas";
import { Dia, nombreDe, Plan } from "@/lib/plan";
import { supabaseServidor } from "@/lib/servidor";

// Los permisos los revisa la base de datos (supabase/actualizar.sql).
export async function guardarPlan(plan: Plan, porPersona: number, personas: number, desde: string | null, hasta: string | null) {
  const revisado = Plan.safeParse(plan);
  const fechas = Dia.nullable().array().safeParse([desde, hasta]);
  if (!revisado.success || !fechas.success) return false;
  const { error } = await (await supabaseServidor()).from("viajes").insert({
    lugar: nombreDe(revisado.data),
    fechas: revisado.data.mes_recomendado,
    presupuesto: `$${Number(porPersona).toLocaleString("en-US")} USD por persona (van ${Number(personas)})`,
    desde,
    hasta,
    itinerario: revisado.data,
  });
  if (error) console.error("No se guardó el viaje:", error.message);
  revalidatePath("/travel", "layout");
  return !error;
}

// Sin id crea un viaje nuevo. Después lleva a la pestaña donde quedó.
export async function guardarViaje(id: number | null, datos: FormData) {
  const campo = (nombre: string) => String(datos.get(nombre) ?? "").trim();
  let [desde, hasta] = [campo("desde"), campo("hasta")];
  if (!desde || (hasta && hasta < desde)) [desde, hasta] = [hasta, desde]; // si las pusieron al revés
  const cambios = {
    lugar: campo("lugar"), fechas: campo("fechas"), presupuesto: campo("presupuesto"), notas: campo("notas"),
    desde: desde || null, hasta: hasta || null,
  };
  const viajes = (await supabaseServidor()).from("viajes");
  const { error } = id === null ? await viajes.insert(cambios) : await viajes.update(cambios).eq("id", id);
  if (error) console.error("No se guardó el viaje:", error.message);
  revalidatePath("/travel", "layout");
  if (error) redirect("/travel?error=1");
  const fin = hasta || desde;
  redirect(fin && fin < hoy() ? "/travel/past" : "/travel");
}

export async function borrarViaje(id: number) {
  const { error } = await (await supabaseServidor()).from("viajes").delete().eq("id", id);
  if (error) console.error("No se borró el viaje:", error.message);
  revalidatePath("/travel", "layout");
  if (error) redirect("/travel?error=1");
}
