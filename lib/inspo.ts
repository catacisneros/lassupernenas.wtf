import { z } from "zod";

// Lo que escribe la IA cada semana.
export const Busqueda = z.object({
  ideas: z.array(z.object({
    titulo: z.string(),
    descripcion: z.string(),
    famosa: z.string().nullable(),
    colores: z.array(z.string()),
    busqueda: z.string(),
    fuente: z.string(),
    enlace: z.string(),
  })),
});
// Lo que se guarda: con el link revisado y la imagen de vista previa del artículo.
export const Idea = Busqueda.shape.ideas.element.extend({ enlace: z.string().nullable(), imagen: z.string().nullable() });
export type Idea = z.infer<typeof Idea>;
