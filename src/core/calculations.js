import { UNIT_TO_BASE, UNIT_BASE_LABEL } from "./constants";

/**
 * Cost per base unit (per g, per ml, per u).
 */
export function costPerBase(precio, cantidad, unidad) {
  const base = UNIT_TO_BASE[unidad] ?? 1;
  if (cantidad <= 0 || base <= 0) return 0;
  return precio / (cantidad * base);
}

/**
 * Label for base unit display.
 */
export function baseUnitLabel(unidad) {
  return UNIT_BASE_LABEL[unidad] ?? unidad;
}

/**
 * Calculate cost of a single recipe ingredient from the insumos list.
 */
export function ingredientCost(ing, insumos) {
  if (ing.manual) return parseFloat(ing.costo) || 0;
  const ins = insumos.find(i => i.id === ing.insumoId);
  if (!ins) return 0;
  const baseQty = (parseFloat(ing.cantidad) || 0) * (UNIT_TO_BASE[ing.unidad] ?? 1);
  return ins.costo * baseQty;
}

/**
 * Total cost of a list of recipe ingredients.
 */
export function recipeTotalCost(ingredientes, insumos) {
  return ingredientes.reduce((sum, ing) => sum + ingredientCost(ing, insumos), 0);
}

/**
 * Full price calculation result.
 */
export function calculatePricing({ costoBase, totalExtras, porciones, margenPct }) {
  const costoTotal   = costoBase + totalExtras;
  const porc         = Math.max(1, porciones);
  const costoPorcion = costoTotal / porc;
  const margen       = parseFloat(margenPct) / 100;
  const precioSugerido = costoPorcion * (1 + margen);
  const ganancia       = precioSugerido - costoPorcion;

  return {
    costoBase:      round2(costoBase),
    totalExtras:    round2(totalExtras),
    costoTotal:     round2(costoTotal),
    costoPorcion:   round2(costoPorcion),
    ganancia:       round2(ganancia),
    precioSugerido: round2(precioSugerido),
  };
}

/**
 * Format a number as currency string (no currency symbol — caller adds it).
 */
export function formatCurrency(n) {
  if (!isFinite(n)) return "0.00";
  return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// ─── Internal helpers ─────────────────────────────────────────────────────────
function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
