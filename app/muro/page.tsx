import { revalidatePath } from "next/cache";
import Link from "next/link";
import { miPerfil, supabaseServidor } from "@/lib/servidor";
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
  if (!perfil) return <main><Link href="/">← Volver</Link><p>Esto es solo para el grupo, sorry.</p></main>;

  const supabase = await supabaseServidor();
  const [{ data: posts, error }, { data: perfiles }] = await Promise.all([
    supabase.from("posts").select("id, autor, texto, enlace, foto, creado, reacciones(autor, emoji)")
      .order("creado", { ascending: false }).limit(50),
    supabase.from("perfiles").select("id, nombre"),
  ]);
  const nombre = (id: string) => perfiles?.find((p) => p.id === id)?.nombre ?? "¿?";
  const rutas = (posts ?? []).flatMap((p) => (p.foto ? [p.foto as string] : []));
  const { data: firmadas } = rutas.length
    ? await supabase.storage.from("fotos").createSignedUrls(rutas, 3600)
    : { data: [] };
  const urlFoto = new Map((firmadas ?? []).map((f) => [f.path, f.signedUrl]));

  return (
    <main>
      <Link href="/">← Volver</Link>
      <h1>El muro</h1>
      <Publicar yo={perfil.id} />
      {error && <p role="alert">No se pudo cargar el muro, prueba otra vez.</p>}
      {posts?.length === 0 && <p>Aquí no hay nada, estrénalo.</p>}
      {posts?.map((p) => (
        <article key={p.id}>
          <hr />
          <p>
            <b>{nombre(p.autor)}</b>{" "}
            <small>{new Date(p.creado).toLocaleDateString("es", { day: "numeric", month: "long" })}</small>
          </p>
          {p.texto && <p style={{ whiteSpace: "pre-wrap" }}>{p.texto}</p>}
          {p.foto && <img src={urlFoto.get(p.foto) ?? undefined} alt={`Foto de ${nombre(p.autor)}`} width={400} style={{ maxWidth: "100%" }} />}
          {p.enlace && <p><a href={p.enlace} target="_blank" rel="noreferrer">{p.enlace}</a></p>}
          <div>
            {EMOJIS.map((emoji) => {
              const quienes = p.reacciones.filter((r) => r.emoji === emoji).map((r) => r.autor);
              const mia = quienes.includes(perfil.id);
              return (
                <form key={emoji} action={reaccionar.bind(null, p.id, emoji, mia)} style={{ display: "inline" }}>
                  <button aria-pressed={mia} title={quienes.map(nombre).join(", ")}>{emoji} {quienes.length || ""}</button>{" "}
                </form>
              );
            })}
          </div>
        </article>
      ))}
    </main>
  );
}
