import Link from "next/link";
import { buscarEn, elGrupo } from "@/lib/grupo";
import { CATEGORIAS } from "@/lib/recos";
import { miPerfil, supabaseServidor } from "@/lib/servidor";
import Avatar from "../avatar";
import Borrar from "../borrar";
import Externa from "../externa";
import ErrorBase from "../falta-sql";
import { borrarReco } from "./acciones";
import Recomendar from "./recomendar";

export default async function Recos({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const elegida = c && c in CATEGORIAS ? c : undefined;
  const perfil = await miPerfil();
  let consulta = (await supabaseServidor()).from("recos").select("id, autor, categoria, titulo, nota, enlace, imagen").order("creado", { ascending: false }).limit(100);
  if (elegida) consulta = consulta.eq("categoria", elegida);
  const [{ data, error }, grupo] = await Promise.all([consulta, elGrupo()]);
  if (error) console.error("No se cargaron las recos:", error.message);
  const quien = buscarEn(grupo);

  return (
    <main className="pila ancha">
      <h1>Recos</h1>
      <ErrorBase error={error} />
      <Recomendar key={elegida} categoria={elegida} />
      <nav className="filtros" aria-label="Categorías">
        <Link href="/recos" aria-current={!elegida ? "page" : undefined}>Todo</Link>
        {Object.entries(CATEGORIAS).map(([clave, nombre]) => (
          <Link key={clave} href={`/recos?c=${clave}`} scroll={false} aria-current={clave === elegida ? "page" : undefined}>{nombre}</Link>
        ))}
      </nav>
      {data?.length === 0 && <p className="tarjeta">{elegida ? "Todavía no hay recos de esto." : "Todavía no hay recos."}</p>}
      <ul className="recos">
        {data?.map((r) => (
          <li key={r.id} className="reco">
            <Externa src={r.imagen} />
            <div className="reco-texto">
              <small className="suave">{CATEGORIAS[r.categoria] ?? r.categoria}</small>
              <h2>{r.enlace ? <a href={r.enlace} target="_blank" rel="noreferrer">{r.titulo}</a> : r.titulo}</h2>
              {r.nota && <p className="prosa">{r.nota}</p>}
              <div className="pie">
                <span className="quien"><Avatar {...quien(r.autor)} /> <b>{quien(r.autor).nombre}</b></span>
                {r.autor === perfil?.id && <Borrar accion={borrarReco.bind(null, r.id)} pregunta={`¿Borrar "${r.titulo}"?`}>Borrar</Borrar>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
