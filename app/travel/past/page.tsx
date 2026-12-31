import { losViajes } from "@/lib/viajes";
import ErrorBase from "../../falta-sql";
import Formulario from "../formulario";
import Tarjeta from "../tarjeta";

export default async function Pasados() {
  const { pasados, error } = await losViajes();
  return (
    <>
      <ErrorBase error={error} />
      {!error && pasados.length === 0 && <p className="tarjeta">Todavía no hay viajes pasados. Cuando pasa la fecha de un viaje, sale aquí.</p>}
      <details className="tarjeta a-mano">
        <summary>Agregar un viaje pasado</summary>
        <Formulario />
      </details>
      <div className="en-dos">{pasados.map((v) => <Tarjeta key={v.id} viaje={v} />)}</div>
    </>
  );
}
