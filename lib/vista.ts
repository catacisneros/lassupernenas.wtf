import "server-only";
import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

// Direcciones internas: un link pegado nunca debe hacer que el servidor las visite.
const internas = new BlockList();
for (const [red, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3]] as const) {
  internas.addSubnet(red, bits, "ipv4");
}

async function esPublica(url: URL) {
  if (url.protocol !== "https:" || url.port || isIP(url.hostname.replace(/[[\]]/g, ""))) return false;
  const ips = await lookup(url.hostname, { all: true, family: 4 });
  return ips.length > 0 && ips.every((ip) => !internas.check(ip.address, "ipv4"));
}

const limpiar = (texto: string) =>
  texto.replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;|&apos;/gi, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();

function meta(html: string, nombre: string) {
  for (const [etiqueta] of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (!new RegExp(`(?:property|name)\\s*=\\s*["']${nombre}["']`, "i").test(etiqueta)) continue;
    const contenido = etiqueta.match(/content\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (contenido) return limpiar(contenido[1] ?? contenido[2]);
  }
}

// La vista previa de un link (la misma que sale en WhatsApp): título e imagen que publica la página.
export async function vistaPrevia(enlace: string): Promise<{ titulo: string | null; imagen: string | null }> {
  const nada = { titulo: null, imagen: null };
  try {
    let url = new URL(enlace);
    if (url.protocol === "http:") url.protocol = "https:";
    const limite = AbortSignal.timeout(8000);
    for (let salto = 0; salto < 5; salto++) {
      if (!(await esPublica(url))) return nada;
      const res = await fetch(url, { redirect: "manual", signal: limite, headers: { "User-Agent": "Mozilla/5.0 (compatible; vista-previa/1.0)", Accept: "text/html" } });
      const destino = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && destino) {
        url = new URL(destino, url);
        continue;
      }
      if (!res.ok || !res.body || !res.headers.get("content-type")?.includes("html")) return nada;
      let html = "";
      const texto = new TextDecoder();
      for await (const pedazo of res.body) {
        html += texto.decode(pedazo, { stream: true });
        if (html.length > 1_500_000) break;
      }
      const cruda = meta(html, "og:image") ?? meta(html, "twitter:image");
      const imagen = cruda ? new URL(cruda, url) : null;
      return {
        titulo: (meta(html, "og:title") ?? limpiar(html.match(/<title[^>]*>([^<]*)/i)?.[1] ?? "")) || null,
        imagen: imagen?.protocol === "https:" ? imagen.href : null,
      };
    }
  } catch (error) {
    console.error("Sin vista previa:", error instanceof Error ? error.message : error);
  }
  return nada;
}
