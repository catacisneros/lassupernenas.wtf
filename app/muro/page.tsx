import { revalidatePath } from "next/cache";
import { firmarFotos } from "@/lib/fotos";
import { buscarEn, elGrupo } from "@/lib/grupo";
import { miPerfil, supabaseServidor } from "@/lib/servidor";
import Avatar from "../avatar";
import Publicar from "./publicar";

const EMOJIS = ["😂", "❤️", "💀", "🔥", "👀"];

async function reaccionar(post: number, emoji: string, quitar: boolean) {
  "use server";
  const perfil = await miPerfil();
  if (!perfil || !EMOJIS.includes(emoji)) return;
  const fila = { post, emoji, autor: perfil.id };
  const reacciones = (await supabaseServidor()).from("reacciones");
  const { error } = quitar ? await reacciones.delete().match(fila) : await reacciones.insert(fila);
  if (error) console.error("No se guardó la reacción:", error.message);
  revalidatePath("/muro");
}

export default async function Muro() {
  const perfil = await miPerfil();
  if (!perfil) return <main><p className="tarjeta">Esto es solo para nosotras.</p></main>;

  const supabase = await supabaseServidor();
  const [{ data: posts, error }, grupo] = await Promise.all([
    supabase.from("posts").select("id, autor, texto, enlace, foto, creado, reacciones(autor, emoji)")
      .order("creado", { ascending: false }).limit(50),
    elGrupo(),
  ]);
  const quien = buscarEn(grupo);
  const nombre = (id: string) => quien(id).nombre;
  const urlFoto = await firmarFotos((posts ?? []).map((p) => p.foto));

  return (
    <main className="pila">
      <h1>El muro</h1>
      <Publicar yo={perfil.id} />
      {error && <p role="alert" className="aviso">No se pudo cargar el muro. Prueba otra vez.</p>}
      {posts?.length === 0 && <p className="tarjeta">Todavía no hay posts.</p>}
      {posts?.map((p) => (
        <article key={p.id} className="tarjeta post">
          <div className="quien">
            <Avatar {...quien(p.autor)} />
            <div>
              <b>{nombre(p.autor)}</b>
              <small className="suave">{new Date(p.creado).toLocaleDateString("es", { day: "numeric", month: "long" })}</small>
            </div>
          </div>
          {p.texto && <p className="prosa" style={{ whiteSpace: "pre-wrap" }}>{p.texto}</p>}
          {p.foto && <img src={urlFoto.get(p.foto) ?? undefined} alt={`Foto de ${nombre(p.autor)}`} loading="lazy" />}
          {p.enlace && <p className="prosa"><a href={p.enlace} target="_blank" rel="noreferrer">{p.enlace}</a></p>}
          <div className="reacciones">
            {EMOJIS.map((emoji) => {
              const quienes = p.reacciones.filter((r) => r.emoji === emoji).map((r) => r.autor);
              const mia = quienes.includes(perfil.id);
              return (
                <form key={emoji} action={reaccionar.bind(null, p.id, emoji, mia)}>
                  <button aria-pressed={mia} aria-label={`${emoji} ${quienes.length}`} title={quienes.map(nombre).join(", ")}>{emoji} {quienes.length || ""}</button>
                </form>
              );
            })}
          </div>
        </article>
      ))}
    </main>
  );
}
