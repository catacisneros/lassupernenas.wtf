import Link from "next/link";
import { elGrupo } from "@/lib/grupo";
import { SECCIONES } from "@/lib/secciones";
import { miPerfil } from "@/lib/servidor";
import Avatar from "./avatar";
import Carrusel from "./carrusel";

// Para cambiar las fotos: pon los archivos en /public y actualiza esta lista.
const FOTOS = ["/lassupernenas1.png", "/lassupernenas2.png", "/lassupernenas3.png"];

export default async function Inicio() {
  // Sin entrar solo se ven la foto y el botón.
  if (!(await miPerfil())) {
    return (
      <main className="pila afuera">
        <h1>las supernenas</h1>
        <Carrusel fotos={FOTOS} />
        <Link href="/login" className="entrar">Entrar</Link>
      </main>
    );
  }

  const grupo = await elGrupo();
  return (
    <main className="pila ancha inicio">
      <h1>las supernenas</h1>
      <div className="dentro">
        <div>
          <Carrusel fotos={FOTOS} />
          <ul className="grupo" aria-label="En qué anda cada quien">
            {grupo.map((p) => (
              <li key={p.id} className="quien">
                <Avatar {...p} />
                <div className="prosa"><b>{p.nombre}</b><small className="suave">{p.estado || "Sin estado"}</small></div>
              </li>
            ))}
          </ul>
        </div>
        <nav className="indice" aria-label="Secciones">
          {SECCIONES.map((s) => (
            <Link key={s.href} href={s.href}><b>{s.nombre}</b><span>{s.descripcion}</span></Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
