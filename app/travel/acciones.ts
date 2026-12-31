"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Plan } from "@/lib/plan";
import { supabaseServidor } from "@/lib/servidor";

// Los permisos los revisa la base de datos (supabase/schema.sql).
async function guardar(cambios: Record<string, unknown>) {
  const supabase = await supabaseServidor();
  const { error } = await supabase.from("proximo_viaje").upsert({ id: 1, ...cambios });
  if (error) console.error("No se guardó el viaje:", error.message);
  revalidatePath("/travel");
  return !error;
}

export async function guardarPlan(plan: Plan, presupuesto: number) {
  const revisado = Plan.safeParse(plan);
  if (!revisado.success) return false;
  return guardar({
    lugar: revisado.data.lugares.filter((l) => l.incluido).map((l) => l.nombre).join(", "),
    fechas: revisado.data.mes_recomendado,
    presupuesto: `$${Number(presupuesto)} USD en total`,
    itinerario: revisado.data,
  });
}

export async function guardarViaje(datos: FormData) {
  const campos = ["lugar", "fechas", "presupuesto", "notas"];
  const ok = await guardar(Object.fromEntries(campos.map((c) => [c, String(datos.get(c) ?? "")])));
  redirect(ok ? "/travel" : "/travel?error=1");
}
