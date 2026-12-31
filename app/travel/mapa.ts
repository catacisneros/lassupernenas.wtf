/// <reference types="google.maps" />
import type { Lugar } from "@/lib/lugares";

const ESTILO: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#f3f3f1" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4a3a34" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#ffffff" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#c6d8e8" }] },
  { featureType: "landscape.natural", elementType: "geometry", stylers: [{ color: "#eeeeea" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#e9e6e1" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#dde3d6" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#dfd9d2" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#8a7b74" }] },
];

let carga: Promise<void> | undefined;

function cargarGoogle(clave: string) {
  carga ??= new Promise<void>((ok, mal) => {
    const ventana = window as unknown as { mapaListo: () => void };
    ventana.mapaListo = ok;
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?${new URLSearchParams({ key: clave, callback: "mapaListo", loading: "async", language: "es", v: "weekly" })}`;
    script.onerror = () => { carga = undefined; script.remove(); mal(new Error("No cargó Google Maps")); };
    document.head.append(script);
  });
  return carga;
}

export async function crearMapa(caja: HTMLElement, clave: string) {
  await cargarGoogle(clave);
  return new google.maps.Map(caja, {
    center: { lat: 8, lng: -72 },
    zoom: 3,
    minZoom: 2,
    styles: ESTILO,
    gestureHandling: "greedy",
    disableDefaultUI: true,
    zoomControl: true,
    backgroundColor: "#c6d8e8",
  });
}

// Pone un pin y devuelve la función que lo quita.
export function ponerPin(mapa: google.maps.Map, lugar: Lugar, clase: string, alTocar: () => void) {
  const pin = document.createElement("button");
  pin.type = "button";
  pin.className = `pin ${clase}`;
  pin.title = lugar.nombre;
  pin.tabIndex = -1; // con teclado se usa la lista de abajo
  const texto = document.createElement("span");
  texto.textContent = lugar.nombre.split(",")[0];
  pin.append(texto);
  pin.addEventListener("click", alTocar);

  const capa = new google.maps.OverlayView();
  capa.onAdd = () => {
    google.maps.OverlayView.preventMapHitsFrom(pin);
    capa.getPanes()!.overlayMouseTarget.append(pin);
  };
  capa.draw = () => {
    const punto = capa.getProjection().fromLatLngToDivPixel(new google.maps.LatLng(lugar.lat, lugar.lng));
    if (!punto) return;
    pin.style.left = `${punto.x}px`;
    pin.style.top = `${punto.y}px`;
  };
  capa.onRemove = () => pin.remove();
  capa.setMap(mapa);
  return () => capa.setMap(null);
}
