// Achica una foto en el navegador para que suba y cargue rápido (y sin la ubicación que guarda el celular).
export async function achicar(archivo: File, maximo: number, cuadrada = false) {
  const imagen = await createImageBitmap(archivo);
  const lado = Math.min(imagen.width, imagen.height);
  const ancho = cuadrada ? lado : imagen.width;
  const alto = cuadrada ? lado : imagen.height;
  const escala = Math.min(1, maximo / Math.max(ancho, alto));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(ancho * escala);
  lienzo.height = Math.round(alto * escala);
  const pincel = lienzo.getContext("2d")!;
  pincel.fillStyle = "#fff";
  pincel.fillRect(0, 0, lienzo.width, lienzo.height);
  pincel.drawImage(imagen, (imagen.width - ancho) / 2, (imagen.height - alto) / 2, ancho, alto, 0, 0, lienzo.width, lienzo.height);
  return new Promise<Blob>((ok, mal) =>
    lienzo.toBlob((b) => (b ? ok(b) : mal(new Error("No se pudo leer la foto"))), "image/jpeg", 0.88));
}
