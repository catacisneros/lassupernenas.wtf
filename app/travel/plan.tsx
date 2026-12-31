import { rango } from "@/lib/fechas";
import { costoTotal, type Plan } from "@/lib/plan";
import Vuelos from "./vuelos";

// corto: para un viaje ya guardado. Lo que sirve para decidir (qué va, qué no, cada costo) ya no hace falta.
type Props = { plan: Plan; porPersona?: number; personas?: number; desde?: string | null; hasta?: string | null; corto?: boolean };

export const dolares = (n: number) => `$${n.toLocaleString("en-US")}`;

export default function VerPlan({ plan, porPersona, personas, desde, hasta, corto }: Props) {
  const total = costoTotal(plan);
  // Hacia arriba, para no quedarse cortas. En un viaje ya guardado no se sabe cuántas personas van.
  const cadaQuien = personas ? Math.ceil(total / personas) : undefined;
  return (
    <div className="pila plan">
      <section>
        <p>{plan.resumen}</p>
        {corto ? null : desde ? <p>Fechas: <b>{rango(desde, hasta ?? null)}</b></p> : <p>Mejor mes: <b>{plan.mes_recomendado}</b></p>}
        {plan.aeropuertos && <Vuelos de={plan.aeropuertos.salida} a={plan.aeropuertos.llegada} desde={desde} hasta={hasta} personas={personas} />}
      </section>
      {plan.precauciones?.trim() && (
        <section>
          <h3>Precauciones</h3>
          <p>{plan.precauciones}</p>
        </section>
      )}
      {!corto && <section>
        <h3>Lugares</h3>
        <ul className="lugares">
          {plan.lugares.map((l) => (
            <li key={l.nombre}>
              <span className={l.incluido ? "sello" : "sello no"}>{l.incluido ? "Va" : "No va"}</span>
              <p><b>{l.nombre}</b>: {l.motivo}</p>
            </li>
          ))}
        </ul>
      </section>}
      {plan.itinerario.length > 0 && (
        <>
          <section>
            <h3>Día por día</h3>
            <ol className="dias">
              {plan.itinerario.map((d, i) => (
                <li key={i}>
                  <span className="dia" aria-label={`Día ${d.dia}`}>{d.dia}</span>
                  <b>{d.lugar}</b>
                  <p>{d.plan}</p>
                </li>
              ))}
            </ol>
          </section>
          {corto ? <p>Costo estimado del grupo: <b>{dolares(total)}</b></p> : <section>
            <h3>Costos</h3>
            <p className="suave">Estimados, en USD.</p>
            <table className="costos">
              <tbody>
                {Object.entries(plan.costos).map(([cosa, costo]) => (
                  <tr key={cosa}><th scope="row">{cosa}</th><td>{dolares(costo)}</td></tr>
                ))}
              </tbody>
              <tfoot>
                <tr><th scope="row">Total del grupo</th><td>{dolares(total)}</td></tr>
                {cadaQuien !== undefined && <tr><th scope="row">Por persona</th><td>{dolares(cadaQuien)}</td></tr>}
              </tfoot>
            </table>
            {porPersona !== undefined && cadaQuien !== undefined && cadaQuien > porPersona && (
              <p role="alert" className="aviso">Se pasa del presupuesto por {dolares(cadaQuien - porPersona)} por persona.</p>
            )}
          </section>}
        </>
      )}
      {!corto && plan.alternativas.length > 0 && (
        <section>
          <h3>Lugares parecidos</h3>
          <ul className="lugares">
            {plan.alternativas.map((a) => (
              <li key={a.nombre} style={{ display: "block" }}><b>{a.nombre}</b> (~{dolares(a.costo_total)}): {a.motivo}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
