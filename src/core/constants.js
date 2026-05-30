// ─── App metadata ────────────────────────────────────────────────────────────
export const APP_NAME = "Dulce Costo";
export const APP_VERSION = "1.0.0";

// ─── Storage keys ────────────────────────────────────────────────────────────
export const STORAGE_KEYS = {
  INSUMOS:     "dc_insumos_v1",
  RECETAS:     "dc_recetas_v1",
  NEGOCIO:     "dc_negocio_v1",
  SETTINGS:    "dc_settings_v1",
  ONBOARDING:  "dc_onboarding_v1",
  COMPROBANTES:"dc_comprobantes_v1",
};

// ─── Units ───────────────────────────────────────────────────────────────────
export const UNITS = ["g", "kg", "ml", "l", "u"];

export const UNIT_TO_BASE = Object.freeze({
  g: 1, kg: 1000, ml: 1, l: 1000, u: 1,
});

export const UNIT_BASE_LABEL = Object.freeze({
  g: "g", kg: "g", ml: "ml", l: "ml", u: "u",
});

// ─── Margin presets ──────────────────────────────────────────────────────────
export const MARGIN_PRESETS = [30, 50, 100];

// ─── Payment methods ─────────────────────────────────────────────────────────
export const PAYMENT_METHODS = Object.freeze([
  "Efectivo",
  "Transferencia",
  "Mercado Pago",
  "Tarjeta débito",
  "Tarjeta crédito",
  "Rapipago",
  "Otro",
]);

// ─── Font size options ───────────────────────────────────────────────────────
export const FONT_SIZES = Object.freeze([
  { value: 13, label: "Pequeño" },
  { value: 15, label: "Normal"  },
  { value: 17, label: "Grande"  },
]);

// ─── Field limits (XSS / payload size protection) ────────────────────────────
export const FIELD_LIMITS = Object.freeze({
  NOMBRE:       80,
  DESCRIPCION:  200,
  PROCEDIMIENTO:3000,
  NOTAS:        500,
  ALIAS:        60,
  CUIT:         20,
  TEL:          30,
  SOCIAL:       60,
  DIRECCION:    120,
  PRECIO:       10,   // digits
  CANTIDAD:     10,
  MAX_INSUMOS:  500,
  MAX_RECETAS:  200,
  MAX_COMPROBANTES: 1000,
  MAX_ITEMS_PER_DOC: 50,
  MAX_EXTRAS: 20,
});

// ─── Onboarding steps ────────────────────────────────────────────────────────
export const ONBOARDING_STEPS = Object.freeze({
  WELCOME:  "welcome",
  NEGOCIO:  "negocio",
  DONE:     "done",
});
