import { z } from "zod";

export const Pedido = z.object({
  destinos: z.array(z.string().trim().min(1).max(100)).min(1).max(15),
  origen: z.string().trim().min(1).max(100),
  presupuesto: z.number().positive(),
  personas: z.number().int().min(1).max(20),
  dias: z.number().int().min(1).max(60).nullable(),
  meses: z.array(z.string().max(20)).max(12),
  extras: z.string().max(1000),
});
export type Pedido = z.infer<typeof Pedido>;

export const Plan = z.object({
  resumen: z.string(),
  mes_recomendado: z.string(),
  lugares: z.array(z.object({ nombre: z.string(), incluido: z.boolean(), motivo: z.string() })),
  itinerario: z.array(z.object({ dia: z.number(), lugar: z.string(), plan: z.string() })),
  costos: z.object({
    vuelos: z.number(),
    hospedaje: z.number(),
    transporte: z.number(),
    comida: z.number(),
    actividades: z.number(),
  }),
  alternativas: z.array(z.object({ nombre: z.string(), motivo: z.string(), costo_total: z.number() })),
});
export type Plan = z.infer<typeof Plan>;

// La suma la hacemos nosotros, no la IA.
export const costoTotal = (plan: Plan) => Object.values(plan.costos).reduce((a, b) => a + b, 0);
