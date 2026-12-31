import { rango } from "@/lib/fechas";
import { lugaresDe, Plan } from "@/lib/plan";
import type { Viaje } from "@/lib/viajes";
import Borrar from "../borrar";
import { borrarViaje } from "./acciones";
import Formulario from "./formulario";
import VerPlan from "./plan";

export default function Tarjeta({ viaje }: { viaje: Viaje }) {
  const plan = Plan.safeParse(viaje.itinerario);
  const lugares = plan.success ? lugaresDe(plan.data) : "";
  return (
    <article className="tarjeta boleto">
      <div className="rayas" />
      <div>
        <h3 className="destinote">{viaje.lugar || "Sin nombre"}</h3>
        {lugares && lugares !== viaje.lugar && <p>{lugares}</p>}
        <p className="suave">{viaje.desde ? rango(viaje.desde, viaje.hasta) : viaje.fechas || "Sin fecha"}</p>
      </div>
      <details>
        <summary>Ver más</summary>
        <div className="pila">
          {viaje.presupuesto && <p>Presupuesto: <b>{viaje.presupuesto}</b></p>}
          {viaje.notas && <p className="notas">{viaje.notas}</p>}
          {plan.success && <VerPlan plan={plan.data} desde={viaje.desde} hasta={viaje.hasta} corto />}
          <details>
            <summary>Editar</summary>
            <div className="pila">
              <Formulario viaje={viaje} />
              <Borrar accion={borrarViaje.bind(null, viaje.id)} pregunta={`¿Borrar "${viaje.lugar || "este viaje"}"? No se puede deshacer.`}>Borrar este viaje</Borrar>
            </div>
          </details>
        </div>
      </details>
    </article>
  );
}
