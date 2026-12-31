import { costoTotal, type Plan } from "@/lib/plan";

export default function VerPlan({ plan, presupuesto }: { plan: Plan; presupuesto?: number }) {
  const total = costoTotal(plan);
  return (
    <>
      <p>{plan.resumen}</p>
      <p>Mejor mes: {plan.mes_recomendado}</p>
      <h3>¿Qué entra y qué no?</h3>
      <ul>
        {plan.lugares.map((l) => (
          <li key={l.nombre}>{l.incluido ? "✅" : "❌"} <b>{l.nombre}</b>: {l.motivo}</li>
        ))}
      </ul>
      {plan.itinerario.length > 0 && (
        <>
          <h3>Itinerario</h3>
          <ul>
            {plan.itinerario.map((d, i) => (
              <li key={i}><b>Día {d.dia}, {d.lugar}</b>: {d.plan}</li>
            ))}
          </ul>
          <h3>Costos (estimados, para todo el grupo)</h3>
          <ul>
            {Object.entries(plan.costos).map(([cosa, costo]) => (
              <li key={cosa}>{cosa}: ${costo}</li>
            ))}
          </ul>
          <p><b>Total: ${total}</b></p>
          {presupuesto !== undefined && total > presupuesto && (
            <p role="alert">⚠️ Ojo, esto se pasa del presupuesto por ${total - presupuesto}.</p>
          )}
        </>
      )}
      {plan.alternativas.length > 0 && (
        <>
          <h3>Otros lugares con la misma vibra</h3>
          <ul>
            {plan.alternativas.map((a) => (
              <li key={a.nombre}><b>{a.nombre}</b> (~${a.costo_total}): {a.motivo}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
