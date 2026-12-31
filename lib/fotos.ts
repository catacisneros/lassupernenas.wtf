import "server-only";
import { supabaseServidor } from "./servidor";

// Las fotos son privadas: esto da links que sirven por una hora.
export async function firmarFotos(rutas: (string | null | undefined)[]) {
  const limpias = rutas.filter((r): r is string => !!r);
  if (!limpias.length) return new Map<string, string>();
  const { data } = await (await supabaseServidor()).storage.from("fotos").createSignedUrls(limpias, 3600);
  return new Map((data ?? []).flatMap((f) => (f.path && f.signedUrl ? [[f.path, f.signedUrl] as const] : [])));
}
