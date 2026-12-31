import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Libre_Caslon_Condensed } from "next/font/google";
import type { ReactNode } from "react";
import { buscarEn, elGrupo } from "@/lib/grupo";
import { miPerfil } from "@/lib/servidor";
import "./globals.css";
import Menu from "./menu";

const texto = Hanken_Grotesk({ subsets: ["latin"], variable: "--texto" });
const titulos = Libre_Caslon_Condensed({ subsets: ["latin"], variable: "--titulos" });

export const metadata: Metadata = {
  title: "lassupernenas.wtf",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default async function Layout({ children }: { children: ReactNode }) {
  const perfil = await miPerfil();
  const yo = perfil && buscarEn(await elGrupo())(perfil.id);

  return (
    <html lang="es" className={`${texto.variable} ${titulos.variable}`}>
      <body>
        {yo && <Menu yo={yo} />}
        {children}
      </body>
    </html>
  );
}
