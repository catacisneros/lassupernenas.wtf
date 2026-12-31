import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";

export async function supabaseServidor() {
  const galletas = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => galletas.getAll(),
        setAll: (nuevas) => {
          try {
            nuevas.forEach(({ name, value, options }) => galletas.set(name, value, options));
          } catch {
            // Las páginas no pueden escribir cookies; de eso se encarga proxy.ts.
          }
        },
      },
    },
  );
}

// Devuelve el perfil de quien entró, o null si no es del grupo.
export const miPerfil = cache(async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return null;
  const supabase = await supabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("perfiles").select("id, nombre").eq("id", user.id).maybeSingle();
  return data;
});
