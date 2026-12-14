const FACTOR_POR_UNIDAD: Record<string, number> = {
  gramo: 0.001, gramos: 0.001, gr: 0.001, g: 0.001,
  kilo: 1, kilos: 1, kilogramo: 1, kilogramos: 1, kg: 1, kil: 1,
  mililitro: 0.001, mililitros: 0.001, ml: 0.001, mil: 0.001,
  litro: 1, litros: 1, l: 1, lt: 1, lit: 1,
  unidad: 1, unidades: 1, un: 1, uni: 1,
};

export function factorDeUnidad(denominacion: string | null | undefined): number | null {
  if (!denominacion) return null;
  const normalizado = denominacion
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  return FACTOR_POR_UNIDAD[normalizado] ?? null;
}

export function convertirCantidad(valor: number, factorOrigen: number, factorDestino: number): number {
  return Math.round(((valor * factorOrigen) / factorDestino) * 1_000_000) / 1_000_000;
}

export function unidadBase(unidad: string | null | undefined): string {
  const u = (unidad ?? "").toLowerCase();
  if (u === "gr" || u === "g" || u.startsWith("gramo")) return "kg";
  if (u === "ml" || u.startsWith("mililitro")) return "l";
  return unidad ?? "";
}

export function abreviarUnidad(unidad: string | null | undefined): string {
  const clave = (unidad ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  const abreviaturas: Record<string, string> = { gramos: "g", gramo: "g", kilos: "kg", kilo: "kg", kilogramos: "kg", litros: "l", litro: "l", mililitros: "ml", unidad: "u.", unidades: "u." };
  return abreviaturas[clave] ?? (unidad ?? "");
}
