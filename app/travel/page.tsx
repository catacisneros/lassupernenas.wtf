import Link from "next/link";
import { losViajes } from "@/lib/viajes";
import ErrorBase from "../falta-sql";
import Formulario from "./formulario";
import Tarjeta from "./tarjeta";

export default async function Proximos({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const fallo = (await searchParams).error ? {} : null;
  const { ahora, proximos, error } = await losViajes();

  return (
    <>
      <ErrorBase error={error ?? fallo} />
      <div className="lado-a-lado">
        <div className="pila">
          {ahora.length > 0 && (
            <section className="pila">
              <h2>Ahora mismo</h2>
              {ahora.map((v) => <Tarjeta key={v.id} viaje={v} />)}
            </section>
          )}
          <section className="pila">
            <h2>Próximos viajes</h2>
            {!error && proximos.length === 0 && <p className="tarjeta">Todavía no hay viajes.</p>}
            {proximos.map((v) => <Tarjeta key={v.id} viaje={v} />)}
          </section>
        </div>

        <section className="pila otro">
          <Link href="/travel/planner" className="ir-a-planear">
            <div className="rayas" />
            <b>Planear otro viaje</b>
            <span className="suave">Mapa, lugares, vuelos e itinerario</span>
          </Link>
          <details className="tarjeta a-mano">
            <summary>Agregar un viaje sin el planner</summary>
            <Formulario />
          </details>
        </section>
      </div>
    </>
  );
}
