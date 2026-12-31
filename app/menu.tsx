"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import type { Persona } from "@/lib/grupo";
import { SECCIONES } from "@/lib/secciones";
import { salir } from "./acciones";
import Avatar from "./avatar";

const dentroDe = (ruta: string, href: string) => ruta === href || ruta.startsWith(`${href}/`);

export default function Menu({ yo }: { yo: Persona }) {
  const ruta = usePathname();
  const panel = useRef<HTMLElement>(null);
  const cerrar = () => panel.current?.hidePopover();

  return (
    <>
      <header className="barra">
        {ruta === "/" ? <span /> : <Link href="/" className="marca">las supernenas</Link>}
        <button type="button" popoverTarget="menu">Menú</button>
      </header>
      <nav id="menu" ref={panel} popover="auto" className="menu" aria-label="Secciones">
        <button type="button" className="cerrar" aria-label="Cerrar menú" popoverTarget="menu" popoverTargetAction="hide">×</button>
        <Link href="/perfil" className="quien" onClick={cerrar} aria-current={ruta === "/perfil" ? "page" : undefined}>
          <Avatar {...yo} />
          <span><b>{yo.nombre}</b><small className="suave">Editar mi perfil</small></span>
        </Link>
        <ul>
          <li><Link href="/" onClick={cerrar} aria-current={ruta === "/" ? "page" : undefined}>Inicio</Link></li>
          {SECCIONES.map(({ href, nombre }) => (
            <li key={href}>
              <Link href={href} onClick={cerrar} aria-current={dentroDe(ruta, href) ? "page" : undefined}>{nombre}</Link>
            </li>
          ))}
        </ul>
        <form action={salir}><button className="secundario">Cerrar sesión</button></form>
      </nav>
    </>
  );
}
