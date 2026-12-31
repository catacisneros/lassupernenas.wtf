import { z } from "zod";

export const Dia = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const Pedido = z.object({
  destinos: z.array(z.string().trim().min(1).max(100)).max(40),
  imperdibles: z.array(z.string().trim().min(1).max(300)).max(40),
  origen: z.string().trim().min(1).max(100),
  presupuesto: z.number().positive(),
  personas: z.number().int().min(1).max(20),
  dias: z.number().int().min(1).max(60).nullable(),
  meses: z.array(z.string().max(20)).max(12),
  desde: Dia.nullable(), // solo con días exactos
  hasta: Dia.nullable(),
  extras: z.string().max(1000),
}).refine((p) => p.destinos.length + p.imperdibles.length > 0);
export type Pedido = z.infer<typeof Pedido>;

export const Plan = z.object({
  nombre: z.string().optional(),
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
  aeropuertos: z.object({ salida: z.string(), llegada: z.string() }).optional(),
  precauciones: z.string().optional(), // vacío si no hay nada especial
});
export type Plan = z.infer<typeof Plan>;

// Lo que se le pide a la IA: la opción 1 es la que más recomienda; las demás salen si algo no cupo ahí.
// Los viajes guardados antes no tienen nombre, aeropuertos ni precauciones, por eso en Plan son opcionales.
export const Respuesta = z.object({
  tldr: z.string(),
  viajes: z.array(Plan.required({ nombre: true, aeropuertos: true, precauciones: true })).min(1),
});
export type Respuesta = z.infer<typeof Respuesta>;

export const lugaresDe = (plan: Plan) => plan.lugares.filter((l) => l.incluido).map((l) => l.nombre).join(", ");
export const nombreDe = (plan: Plan) => plan.nombre?.trim() || lugaresDe(plan);

// La suma la hacemos nosotros, no la IA.
export const costoTotal = (plan: Plan) => Object.values(plan.costos).reduce((a, b) => a + b, 0);
