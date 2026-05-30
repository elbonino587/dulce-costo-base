import { FIELD_LIMITS } from "./constants";

/**
 * Strip HTML tags and dangerous characters to prevent XSS.
 * React already escapes text nodes, but we sanitize before
 * storing so data is clean at rest too.
 */
function stripHTML(str) {
  return String(str)
    .replace(/<[^>]*>/g, "")           // remove HTML tags
    .replace(/javascript:/gi, "")       // remove JS protocol
    .replace(/on\w+\s*=/gi, "")         // remove event handlers
    .replace(/data:/gi, "")             // remove data URIs in text
    .trim();
}

/**
 * Truncate to max length after stripping.
 */
function limit(str, max) {
  return stripHTML(str).slice(0, max);
}

/**
 * Sanitize a free-text field.
 */
export function sanitizeText(value, maxLen = FIELD_LIMITS.NOMBRE) {
  if (value === null || value === undefined) return "";
  return limit(String(value), maxLen);
}

/**
 * Sanitize a numeric value. Returns NaN if invalid.
 */
export function sanitizeNumber(value, { min = 0, max = 9_999_999, decimals = 4 } = {}) {
  const n = parseFloat(String(value).replace(/[^0-9.-]/g, ""));
  if (!isFinite(n)) return NaN;
  const clamped = Math.min(Math.max(n, min), max);
  return parseFloat(clamped.toFixed(decimals));
}

/**
 * Sanitize a complete insumo object before storage.
 */
export function sanitizeInsumo(raw) {
  return {
    id:       Number(raw.id) || Date.now(),
    nombre:   sanitizeText(raw.nombre,   FIELD_LIMITS.NOMBRE),
    precio:   sanitizeNumber(raw.precio,   { min: 0, decimals: 2 }),
    cantidad: sanitizeNumber(raw.cantidad, { min: 0.0001, decimals: 4 }),
    unidad:   ["g","kg","ml","l","u"].includes(raw.unidad) ? raw.unidad : "g",
    costo:    sanitizeNumber(raw.costo,    { min: 0, decimals: 6 }),
    creadoEn: raw.creadoEn || new Date().toISOString(),
  };
}

/**
 * Sanitize a receta before storage.
 */
export function sanitizeReceta(raw) {
  return {
    id:           Number(raw.id) || Date.now(),
    nombre:       sanitizeText(raw.nombre,       FIELD_LIMITS.NOMBRE),
    procedimiento:sanitizeText(raw.procedimiento, FIELD_LIMITS.PROCEDIMIENTO),
    porciones:    Math.max(1, Math.min(9999, parseInt(raw.porciones) || 1)),
    costo:        sanitizeNumber(raw.costo, { min: 0, decimals: 2 }),
    // imagen is a base64 data URL — we verify format but don't strip
    imagen:       isValidDataURL(raw.imagen) ? raw.imagen : null,
    ingredientes: Array.isArray(raw.ingredientes)
      ? raw.ingredientes.slice(0, 100).map(sanitizeIngredienteReceta)
      : [],
    creadoEn: raw.creadoEn || new Date().toISOString(),
  };
}

function sanitizeIngredienteReceta(ing) {
  return {
    id:       Number(ing.id) || Date.now(),
    manual:   Boolean(ing.manual),
    insumoId: ing.manual ? null : (Number(ing.insumoId) || null),
    nombre:   ing.manual ? sanitizeText(ing.nombre, FIELD_LIMITS.NOMBRE) : "",
    cantidad: sanitizeNumber(ing.cantidad, { min: 0, decimals: 4 }),
    unidad:   ["g","kg","ml","l","u"].includes(ing.unidad) ? ing.unidad : "g",
    costo:    ing.manual ? sanitizeNumber(ing.costo, { min: 0, decimals: 2 }) : 0,
  };
}

/**
 * Sanitize negocio/business data.
 */
export function sanitizeNegocio(raw) {
  return {
    nombre:    sanitizeText(raw.nombre,    FIELD_LIMITS.NOMBRE),
    cuit:      sanitizeText(raw.cuit,      FIELD_LIMITS.CUIT)
                 .replace(/[^0-9\-]/g, ""),
    direccion: sanitizeText(raw.direccion, FIELD_LIMITS.DIRECCION),
    tel:       sanitizeText(raw.tel,       FIELD_LIMITS.TEL)
                 .replace(/[^0-9+\s\-()]/g, ""),
    instagram: sanitizeText(raw.instagram, FIELD_LIMITS.SOCIAL)
                 .replace(/[^a-zA-Z0-9._]/g, ""),
    facebook:  sanitizeText(raw.facebook,  FIELD_LIMITS.SOCIAL),
    pagos:     Array.isArray(raw.pagos)
                 ? raw.pagos.filter(p => typeof p === "string").slice(0, 10)
                 : [],
    alias:     sanitizeText(raw.alias,     FIELD_LIMITS.ALIAS)
                 .replace(/[^a-zA-Z0-9._-]/g, ""),
  };
}

/**
 * Sanitize a comprobante before storage.
 */
export function sanitizeComprobante(raw) {
  return {
    id:       Number(raw.id) || Date.now(),
    numero:   Math.max(1, parseInt(raw.numero) || 1),
    cliente:  sanitizeText(raw.cliente, FIELD_LIMITS.NOMBRE),
    notas:    sanitizeText(raw.notas,   FIELD_LIMITS.NOTAS),
    total:    sanitizeNumber(raw.total, { min: 0, decimals: 2 }),
    fecha:    sanitizeText(raw.fecha,   20),
    items:    Array.isArray(raw.items)
      ? raw.items.slice(0, FIELD_LIMITS.MAX_ITEMS_PER_DOC).map(i => ({
          id:     Number(i.id) || Date.now(),
          desc:   sanitizeText(i.desc,  FIELD_LIMITS.DESCRIPCION),
          qty:    Math.max(1, parseInt(i.qty) || 1),
          precio: sanitizeNumber(i.precio, { min: 0, decimals: 2 }),
        }))
      : [],
    creadoEn: raw.creadoEn || new Date().toISOString(),
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function isValidDataURL(url) {
  if (!url || typeof url !== "string") return false;
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,/.test(url);
}
