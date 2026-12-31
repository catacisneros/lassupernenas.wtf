import Link from "next/link";
import { Plan } from "@/lib/plan";
import { supabaseServidor } from "@/lib/servidor";
import { guardarViaje } from "./acciones";
import VerPlan from "./plan";
import Planificador from "./planificador";

export default async function Travel({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error: falloGuardar } = await searchParams;
  const supabase = await supabaseServidor();
  const { data: viaje, error } = await supabase.from("proximo_viaje").select().maybeSingle();
  const plan = Plan.safeParse(viaje?.itinerario);

  return (
    <main>
      <Link href="/">← Volver</Link>
      <h1>Viajecitos</h1>

      <section>
        <h2>El próximo viaje</h2>
        {(error || falloGuardar) && <p role="alert">Algo falló con el viaje guardado, prueba otra vez.</p>}
        {viaje ? (
          <ul>
            <li>Lugar: {viaje.lugar || "ni idea todavía"}</li>
            <li>Fechas: {viaje.fechas || "por verse"}</li>
            <li>Presupuesto: {viaje.presupuesto || "por verse"}</li>
            {viaje.notas && <li>Notas: {viaje.notas}</li>}
          </ul>
        ) : (
          <p>Todavía no hay nada, qué tristeza.</p>
        )}
        {plan.success && <details><summary>Ver itinerario</summary><VerPlan plan={plan.data} /></details>}
        <details>
          <summary>Editar</summary>
          <form action={guardarViaje} key={JSON.stringify(viaje)}>
            <p><label>Lugar <input name="lugar" defaultValue={viaje?.lugar ?? ""} /></label></p>
            <p><label>Fechas <input name="fechas" defaultValue={viaje?.fechas ?? ""} /></label></p>
            <p><label>Presupuesto <input name="presupuesto" defaultValue={viaje?.presupuesto ?? ""} /></label></p>
            <p><label>Notas <textarea name="notas" defaultValue={viaje?.notas ?? ""} /></label></p>
            <button>Guardar</button>
          </form>
        </details>
      </section>

      <section>
        <h2>Armar un viaje</h2>
        <Planificador />
      </section>
    </main>
  );
}
