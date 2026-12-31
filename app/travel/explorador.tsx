"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORIAS, type Categoria, type Lugar, type Sugerencia } from "@/lib/lugares";
import { crearMapa, ponerPin } from "./mapa";

type Props = {
  clave: string;
  elegidos: Lugar[];
  agregar: (lugar: Lugar) => void;
  quitar: (id: string) => void;
};

async function pedir<T>(ruta: string, datos: Record<string, string | number>): Promise<T> {
  const res = await fetch(`${ruta}?${new URLSearchParams(Object.entries(datos).map(([k, v]) => [k, String(v)]))}`);
  if (!res.ok) throw new Error(`${ruta}: ${res.status}`);
  return res.json();
}

export default function Explorador({ clave, elegidos, agregar, quitar }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const [mapa, setMapa] = useState<google.maps.Map>();
  const [sinMapa, setSinMapa] = useState(!clave);
  const [texto, setTexto] = useState("");
  const [sugerencias, setSugerencias] = useState<Sugerencia[]>([]);
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [categoria, setCategoria] = useState<Categoria>();
  const [abierto, setAbierto] = useState<Lugar>();
  const [verLista, setVerLista] = useState(false);
  const [aviso, setAviso] = useState("");
  const turno = useRef(0); // para ignorar respuestas viejas

  useEffect(() => {
    if (!clave || !caja.current) return;
    let vivo = true;
    (window as unknown as { gm_authFailure: () => void }).gm_authFailure = () => setSinMapa(true);
    crearMapa(caja.current, clave)
      .then((m) => { if (vivo) setMapa(m); })
      .catch((error) => { console.error(error); if (vivo) setSinMapa(true); });
    return () => { vivo = false; };
  }, [clave]);

  useEffect(() => {
    if (texto.trim().length < 2) return setSugerencias([]);
    let vivo = true;
    const espera = setTimeout(() => {
      // Sin sugerencias igual se puede agregar lo que escribieron.
      pedir<Sugerencia[]>("/api/lugares", { q: texto }).then((s) => { if (vivo) setSugerencias(s); }).catch(() => {});
    }, 300);
    return () => { vivo = false; clearTimeout(espera); };
  }, [texto]);

  // Corre una búsqueda y solo usa la respuesta si nadie buscó otra cosa mientras tanto.
  async function buscar<T>(pedido: Promise<T>, usar: (respuesta: T) => void) {
    const mio = ++turno.current;
    setAviso("Buscando...");
    try {
      const respuesta = await pedido;
      if (mio !== turno.current) return;
      setAviso("");
      usar(respuesta);
    } catch (error) {
      console.error(error);
      if (mio === turno.current) setAviso("No se pudo buscar. Prueba otra vez.");
    }
  }

  function verSitios(cual: Categoria, lat: number, lng: number, radio: number, encuadrar = false) {
    setCategoria(cual);
    setLugares([]);
    return buscar(pedir<Lugar[]>("/api/lugares/cerca", { lat, lng, radio: Math.round(radio), tipo: cual }), (hallados) => {
      setLugares(hallados);
      if (hallados.length && encuadrar) {
        const marco = new google.maps.LatLngBounds();
        hallados.forEach((l) => marco.extend(l));
        mapa?.fitBounds(marco, 50);
      }
      if (!hallados.length) setAviso("No hay resultados aquí. Mueve el mapa o cambia de categoría.");
    });
  }

  function irA(ciudad: Lugar) {
    mapa?.panTo(ciudad);
    mapa?.setZoom(13);
    verSitios("ver", ciudad.lat, ciudad.lng, 8000, true);
  }

  function filtrar(cual: Categoria) {
    const centro = mapa?.getCenter();
    const zoom = mapa?.getZoom() ?? 0;
    if (!centro || zoom < 8) return setAviso("Primero elige una ciudad en el buscador o en el mapa.");
    setAbierto(undefined);
    const metrosPorPixel = (156543 * Math.cos((centro.lat() * Math.PI) / 180)) / 2 ** zoom;
    const { clientWidth, clientHeight } = caja.current!;
    verSitios(cual, centro.lat(), centro.lng(), Math.min(50000, (metrosPorPixel * Math.min(clientWidth, clientHeight)) / 2));
  }

  function elegirSugerencia(s: Sugerencia) {
    setTexto("");
    setSugerencias([]);
    buscar(pedir<Lugar>("/api/lugares/detalle", { id: s.id }), (lugar) => {
      agregar({ ...lugar, nombre: s.texto, esCiudad: true });
      setAbierto(undefined);
      if (lugar.tipo === "País" || !lugar.zona.includes(", ")) {
        mapa?.panTo(lugar);
        mapa?.setZoom(5);
      } else {
        irA(lugar);
      }
    });
  }

  function agregarTexto() {
    const nombre = texto.trim();
    if (!nombre) return;
    agregar({ id: `texto:${nombre}`, nombre, esCiudad: true, tipo: null, zona: "", lat: NaN, lng: NaN, foto: null, credito: null });
    setTexto("");
    setSugerencias([]);
  }

  // Tocar un sitio del mapa lo abre; tocar cualquier otra parte dice qué ciudad es.
  useEffect(() => {
    if (!mapa) return;
    const oyente = mapa.addListener("click", (e: google.maps.MapMouseEvent | google.maps.IconMouseEvent) => {
      if ("placeId" in e && e.placeId) {
        e.stop();
        return void buscar(pedir<Lugar>("/api/lugares/detalle", { id: e.placeId }), setAbierto);
      }
      if (!e.latLng) return;
      const punto = e.latLng.toJSON();
      const radio = Math.min(50000, Math.max(3000, (60 * 156543 * Math.cos((punto.lat * Math.PI) / 180)) / 2 ** mapa.getZoom()!));
      buscar(pedir<Lugar[]>("/api/lugares/cerca", { ...punto, radio: Math.round(radio), tipo: "ciudad" }), ([ciudad]) => {
        setAbierto(ciudad);
        if (!ciudad) setAviso("No hay nada ahí. Toca más cerca de una ciudad.");
      });
    });
    return () => oyente.remove();
  }, [mapa]);

  useEffect(() => {
    if (!mapa) return;
    const ids = new Set(elegidos.map((l) => l.id));
    const visibles = [...lugares.filter((l) => !ids.has(l.id)), ...elegidos.filter((l) => !Number.isNaN(l.lat))];
    if (abierto && !visibles.some((l) => l.id === abierto.id)) visibles.push(abierto);
    const quitarPines = visibles.map((l) =>
      ponerPin(mapa, l, [ids.has(l.id) && "elegido", l.id === abierto?.id && "abierto"].filter(Boolean).join(" "), () => { setAbierto(l); setVerLista(false); }));
    return () => quitarPines.forEach((q) => q());
  }, [mapa, lugares, elegidos, abierto]);

  const yaEsta = (l: Lugar) => elegidos.some((e) => e.id === l.id || (e.esCiudad && l.esCiudad && e.nombre === l.nombre));
  const alternar = (l: Lugar) => {
    const puesto = elegidos.find((e) => e.id === l.id || (e.esCiudad && l.esCiudad && e.nombre === l.nombre));
    if (puesto) quitar(puesto.id);
    else {
      agregar(l);
      setAbierto(undefined);
      setVerLista(true); // muestra lo que llevamos
    }
  };

  return (
    <section className="explorador" aria-label="Explorar lugares">
      <form className="buscador" onSubmit={(e) => { e.preventDefault(); if (sugerencias[0]) elegirSugerencia(sugerencias[0]); else agregarTexto(); }}>
        <label className="campo">¿A dónde?
          <input type="search" enterKeyHint="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Busca una ciudad o un país" autoComplete="off" />
        </label>
        {texto.trim().length > 1 && (
          <ul className="sugerencias">
            {sugerencias.map((s) => <li key={s.id}><button type="button" onClick={() => elegirSugerencia(s)}>{s.texto}</button></li>)}
            <li><button type="button" onClick={agregarTexto}>Agregar “{texto.trim()}”</button></li>
          </ul>
        )}
      </form>

      {sinMapa ? (
        <p className="aviso">El mapa no cargó. Los destinos se pueden agregar desde el buscador.</p>
      ) : (
        <>
          <div className="filtros" role="group" aria-label="Qué mostrar en el mapa">
            {(Object.keys(CATEGORIAS) as Categoria[]).map((c) => (
              <button key={c} type="button" aria-pressed={c === categoria} onClick={() => filtrar(c)}>{CATEGORIAS[c].nombre}</button>
            ))}
          </div>
          <div className="mapa">
            <div ref={caja} className="lienzo" />
            {elegidos.length > 0 && !verLista && (
              <button type="button" className="ver-lista" onClick={() => setVerLista(true)}>Nuestro viaje ({elegidos.length})</button>
            )}
            {verLista && (
              <section className="lista" aria-label="Lo que llevamos agregado">
                <h3>Nuestro viaje ({elegidos.length})</h3>
                <button type="button" className="cerrar" aria-label="Cerrar la lista" onClick={() => setVerLista(false)}>×</button>
                {!elegidos.length && <p className="suave">Todavía no hay lugares.</p>}
                <ul>
                  {[...elegidos].reverse().map((l) => (
                    <li key={l.id}>
                      <span><b>{l.nombre}</b><small className="suave">{l.esCiudad ? "Destino" : l.tipo || l.zona}</small></span>
                      <button type="button" aria-label={`Quitar ${l.nombre} de la lista`} onClick={() => quitar(l.id)}>×</button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {aviso && <p role="status" className="aviso flotante">{aviso}</p>}
            {abierto && (
              <article className="ficha-lugar">
                {abierto.foto && (
                  <figure key={abierto.id}>
                    <img src={`/api/lugares/foto?nombre=${encodeURIComponent(abierto.foto)}`} alt="" />
                    {abierto.credito && <figcaption>Foto: {abierto.credito}</figcaption>}
                  </figure>
                )}
                <div>
                  <b>{abierto.nombre}</b>
                  <small className="suave">{abierto.esCiudad ? (yaEsta(abierto) ? "Ya está en el viaje" : "Destino") : [abierto.tipo, abierto.zona].filter(Boolean).join(" · ")}</small>
                  <div className="fila">
                    <button type="button" className={yaEsta(abierto) ? "secundario" : ""} onClick={() => alternar(abierto)}>{yaEsta(abierto) ? "Quitar" : "Agregar al viaje"}</button>
                    {abierto.esCiudad && <button type="button" className="secundario" onClick={() => { irA(abierto); setAbierto(undefined); }}>Ver lugares</button>}
                  </div>
                </div>
                <button type="button" className="cerrar" aria-label="Cerrar" onClick={() => setAbierto(undefined)}>×</button>
              </article>
            )}
          </div>
          {lugares.length > 0 && (
            <ul className="hallados" aria-label="Lugares en el mapa">
              {lugares.map((l) => (
                <li key={l.id} className={yaEsta(l) ? "puesto" : ""}>
                  <button type="button" className="ver" onClick={() => { setAbierto(l); setVerLista(false); mapa?.panTo(l); }}>
                    {l.foto ? <img src={`/api/lugares/foto?nombre=${encodeURIComponent(l.foto)}`} alt="" loading="lazy" /> : <span className="sin-foto">Sin foto</span>}
                    <b>{l.nombre}</b>
                    <small>{l.tipo}</small>
                    {l.credito && <small className="credito">Foto: {l.credito}</small>}
                  </button>
                  <button type="button" className="mas" aria-label={`${yaEsta(l) ? "Quitar" : "Agregar"} ${l.nombre}`} onClick={() => alternar(l)}>{yaEsta(l) ? "Quitar" : "Agregar al viaje"}</button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
