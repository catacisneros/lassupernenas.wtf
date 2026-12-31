import { bonita, estaSemana } from "@/lib/fechas";
import { firmarFotos } from "@/lib/fotos";
import { buscarEn, elGrupo } from "@/lib/grupo";
import { Idea } from "@/lib/inspo";
import { miPerfil, supabaseServidor } from "@/lib/servidor";
import Avatar from "../avatar";
import Borrar from "../borrar";
import Externa from "../externa";
import ErrorBase from "../falta-sql";
import { borrarUnas } from "./acciones";
import Mano from "./mano";
import Renovar from "./renovar";
import Subir from "./subir";

export default async function Unas() {
  const perfil = await miPerfil();
  if (!perfil) return <main><p className="tarjeta">Esto es solo para nosotras.</p></main>;
  const supabase = await supabaseServidor();
  const [{ data: unas, error }, { data: inspo, error: errorInspo }, grupo] = await Promise.all([
    supabase.from("unas").select("id, autor, foto, fecha, nota").order("fecha", { ascending: false }).order("id", { ascending: false }).limit(60),
    supabase.from("inspo").select("semana, ideas").not("ideas", "is", null).order("semana", { ascending: false }).limit(1).maybeSingle(),
    elGrupo(),
  ]);
  if (error ?? errorInspo) console.error("No se cargaron las uñas:", (error ?? errorInspo)!.message);
  const fotos = await firmarFotos((unas ?? []).map((u) => u.foto));
  const quien = buscarEn(grupo);
  const ideas = Idea.array().safeParse(inspo?.ideas).data ?? [];

  return (
    <main className="pila ancha">
      <h1>Uñas</h1>
      <ErrorBase error={error ?? errorInspo} />

      <section className="pila">
        <h2>Nuestras uñas</h2>
        <Subir yo={perfil.id} />
        {unas?.length === 0 && <p className="tarjeta">Todavía no hay fotos.</p>}
        <ul className="galeria">
          {unas?.map((u) => (
            <li key={u.id}>
              <img src={fotos.get(u.foto)} alt={`Las uñas de ${quien(u.autor).nombre}`} loading="lazy" />
              <div className="quien">
                <Avatar {...quien(u.autor)} />
                <div className="prosa"><b>{quien(u.autor).nombre}</b><small className="suave">{bonita(u.fecha)}</small></div>
              </div>
              {u.nota && <p className="prosa">{u.nota}</p>}
              {u.autor === perfil.id && <Borrar accion={borrarUnas.bind(null, u.id)} pregunta="¿Borrar esta foto?">Borrar</Borrar>}
            </li>
          ))}
        </ul>
      </section>

      <section className="pila semana">
        <div>
          <h2>Ideas de la semana</h2>
          {inspo && <p className="suave">Semana del {bonita(inspo.semana)}</p>}
        </div>
        {!errorInspo && inspo?.semana !== estaSemana() && <Renovar />}
        <ul className="ideas">
          {ideas.map((idea) => (
            <li key={idea.titulo} className="idea">
              <Externa src={idea.imagen}><Mano colores={idea.colores} /></Externa>
              <div>
                <h3>{idea.titulo}</h3>
                <p>{idea.descripcion}</p>
                {idea.famosa && <p className="suave">Las usó {idea.famosa}</p>}
                <p className="links">
                  {idea.enlace && <a href={idea.enlace} target="_blank" rel="noreferrer">{idea.fuente}</a>}
                  <a href={`https://www.pinterest.com/search/pins/?q=${encodeURIComponent(idea.busqueda)}`} target="_blank" rel="noreferrer">Más en Pinterest</a>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
