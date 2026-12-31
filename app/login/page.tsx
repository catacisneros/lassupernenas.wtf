import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServidor } from "@/lib/servidor";

async function entrar(datos: FormData) {
  "use server";
  const supabase = await supabaseServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: `${String(datos.get("usuario")).trim().toLowerCase()}@lassupernenas.wtf`,
    password: String(datos.get("clave")),
  });
  redirect(error ? "/login?error=1" : "/");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const listo = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  return (
    <main>
      <Link href="/">← Volver</Link>
      <h1>¿Quién anda ahí?</h1>
      {listo ? (
        <form action={entrar}>
          <p><label>Usuario <input name="usuario" autoComplete="username" required /></label></p>
          <p><label>Clave <input name="clave" type="password" autoComplete="current-password" required /></label></p>
          <button>Entrar</button>
          {error && <p role="alert">Nop, no pudiste entrar. Revisa el usuario y la clave.</p>}
        </form>
      ) : (
        <p>Falta conectar Supabase (mira .env.example).</p>
      )}
    </main>
  );
}
