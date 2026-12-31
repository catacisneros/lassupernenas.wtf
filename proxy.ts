import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Renueva la sesión y manda a /login a quien no haya entrado.
export async function proxy(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let res = NextResponse.next({ request: req });
  let user = null;

  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (nuevas) => {
          nuevas.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          nuevas.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    });
    user = (await supabase.auth.getUser()).data.user;
  }

  if (user) return res;
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Primero tienes que entrar" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = { matcher: ["/travel/:path*", "/muro/:path*", "/sorpresa/:path*", "/api/:path*"] };
