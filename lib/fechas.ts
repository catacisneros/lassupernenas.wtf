// Las fechas sin hora se manejan como texto "2026-12-30", que se compara y ordena bien.
const ZONA = "America/New_York";

export const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format();

// El lunes de esta semana.
export function estaSemana() {
  const dia = new Date(`${hoy()}T00:00:00Z`);
  dia.setUTCDate(dia.getUTCDate() - ((dia.getUTCDay() + 6) % 7));
  return dia.toISOString().slice(0, 10);
}

const largo = new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const fecha = (texto: string) => new Date(`${texto}T00:00:00Z`);

export const bonita = (dia: string) => largo.format(fecha(dia));
export const rango = (desde: string, hasta: string | null) => (hasta ? largo.formatRange(fecha(desde), fecha(hasta)) : bonita(desde));
