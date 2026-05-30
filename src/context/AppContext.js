import React, { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import { storageGet, storageSet } from "../core/storage";
import { sanitizeInsumo, sanitizeReceta, sanitizeNegocio, sanitizeComprobante } from "../core/sanitizers";
import { STORAGE_KEYS, ONBOARDING_STEPS, FIELD_LIMITS } from "../core/constants";

// ─── Initial state ────────────────────────────────────────────────────────────
const DEFAULT_SETTINGS = { fontSize: 15, nightMode: false };
const DEFAULT_NEGOCIO  = { nombre: "", cuit: "", direccion: "", tel: "", instagram: "", facebook: "", pagos: [], alias: "" };
const DEFAULT_ONBOARDING = { step: ONBOARDING_STEPS.WELCOME, completed: false };

function buildInitialState() {
  return {
    onboarding:   storageGet(STORAGE_KEYS.ONBOARDING,    DEFAULT_ONBOARDING),
    insumos:      storageGet(STORAGE_KEYS.INSUMOS,        []),
    recetas:      storageGet(STORAGE_KEYS.RECETAS,        []),
    comprobantes: storageGet(STORAGE_KEYS.COMPROBANTES,   []),
    negocio:      storageGet(STORAGE_KEYS.NEGOCIO,        DEFAULT_NEGOCIO),
    settings:     storageGet(STORAGE_KEYS.SETTINGS,       DEFAULT_SETTINGS),
  };
}

// ─── Action types ─────────────────────────────────────────────────────────────
export const A = Object.freeze({
  // Onboarding
  ONBOARDING_NEXT:      "ONBOARDING_NEXT",
  ONBOARDING_SKIP:      "ONBOARDING_SKIP",
  ONBOARDING_COMPLETE:  "ONBOARDING_COMPLETE",
  // Insumos
  INSUMO_ADD:    "INSUMO_ADD",
  INSUMO_UPDATE: "INSUMO_UPDATE",
  INSUMO_DELETE: "INSUMO_DELETE",
  // Recetas
  RECETA_ADD:    "RECETA_ADD",
  RECETA_UPDATE: "RECETA_UPDATE",
  RECETA_DELETE: "RECETA_DELETE",
  // Comprobantes
  COMPROBANTE_ADD:    "COMPROBANTE_ADD",
  COMPROBANTE_DELETE: "COMPROBANTE_DELETE",
  // Negocio & settings
  NEGOCIO_SET:  "NEGOCIO_SET",
  SETTINGS_SET: "SETTINGS_SET",
});

// ─── Reducer ──────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {

    // Onboarding
    case A.ONBOARDING_NEXT:
      return { ...state, onboarding: { ...state.onboarding, step: action.payload } };
    case A.ONBOARDING_SKIP:
    case A.ONBOARDING_COMPLETE:
      return { ...state, onboarding: { step: ONBOARDING_STEPS.DONE, completed: true } };

    // Insumos — guard max limit
    case A.INSUMO_ADD: {
      if (state.insumos.length >= FIELD_LIMITS.MAX_INSUMOS) return state;
      const item = sanitizeInsumo(action.payload);
      return { ...state, insumos: [...state.insumos, item] };
    }
    case A.INSUMO_UPDATE: {
      const item = sanitizeInsumo(action.payload);
      return { ...state, insumos: state.insumos.map(x => x.id === item.id ? item : x) };
    }
    case A.INSUMO_DELETE:
      return { ...state, insumos: state.insumos.filter(x => x.id !== action.payload) };

    // Recetas
    case A.RECETA_ADD: {
      if (state.recetas.length >= FIELD_LIMITS.MAX_RECETAS) return state;
      const r = sanitizeReceta(action.payload);
      return { ...state, recetas: [...state.recetas, r] };
    }
    case A.RECETA_UPDATE: {
      const r = sanitizeReceta(action.payload);
      return { ...state, recetas: state.recetas.map(x => x.id === r.id ? r : x) };
    }
    case A.RECETA_DELETE:
      return { ...state, recetas: state.recetas.filter(x => x.id !== action.payload) };

    // Comprobantes
    case A.COMPROBANTE_ADD: {
      if (state.comprobantes.length >= FIELD_LIMITS.MAX_COMPROBANTES) return state;
      const c = sanitizeComprobante(action.payload);
      return { ...state, comprobantes: [...state.comprobantes, c] };
    }
    case A.COMPROBANTE_DELETE:
      return { ...state, comprobantes: state.comprobantes.filter(x => x.id !== action.payload) };

    // Negocio & settings
    case A.NEGOCIO_SET:
      return { ...state, negocio: sanitizeNegocio(action.payload) };
    case A.SETTINGS_SET:
      return { ...state, settings: { ...state.settings, ...action.payload } };

    default:
      return state;
  }
}

// ─── Persistence middleware ───────────────────────────────────────────────────
const PERSIST_MAP = {
  onboarding:   STORAGE_KEYS.ONBOARDING,
  insumos:      STORAGE_KEYS.INSUMOS,
  recetas:      STORAGE_KEYS.RECETAS,
  comprobantes: STORAGE_KEYS.COMPROBANTES,
  negocio:      STORAGE_KEYS.NEGOCIO,
  settings:     STORAGE_KEYS.SETTINGS,
};

// ─── Context ─────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, buildInitialState);

  // Persist every slice that changed
  useEffect(() => {
    Object.entries(PERSIST_MAP).forEach(([slice, key]) => {
      storageSet(key, state[slice]);
    });
  }, [state]);

  // Stable dispatch wrapper
  const send = useCallback((type, payload) => dispatch({ type, payload }), []);

  return (
    <AppContext.Provider value={{ state, send }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
