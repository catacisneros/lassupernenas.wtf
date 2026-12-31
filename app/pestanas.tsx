"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SECCIONES } from "@/lib/secciones";

// Las pestañas de una sección, sacadas de lib/secciones.ts.
export default function Pestanas({ de }: { de: string }) {
  const ruta = usePathname();
  const partes = SECCIONES.find((s) => s.href === de)?.partes ?? [];
  return (
    <nav className="pestanas" aria-label="Partes de la sección">
      {partes.map(({ href, nombre }) => (
        <Link key={href} href={href} aria-current={ruta === href ? "page" : undefined}>{nombre}</Link>
      ))}
    </nav>
  );
}
