export type Seccion = {
  href: string;
  nombre: string;
  descripcion: string;
  partes?: { href: string; nombre: string }[]; // pestañas de adentro
};

// Todas las secciones del sitio. El menú y la portada salen de aquí.
// Para agregar una: crea su carpeta en /app y pon una línea. Para quitarla: borra las dos.
export const SECCIONES: Seccion[] = [
  {
    href: "/travel", nombre: "Viajes", descripcion: "Próximos, pasados y planner",
    partes: [
      { href: "/travel", nombre: "Próximos" },
      { href: "/travel/planner", nombre: "Planear" },
      { href: "/travel/past", nombre: "Pasados" },
    ],
  },
  { href: "/nails", nombre: "Uñas", descripcion: "Nuestras uñas e ideas de la semana" },
];
