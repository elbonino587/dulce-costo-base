import { FIELD_LIMITS, UNITS } from "./constants";

/**
 * Returns an object of { field: errorMessage }.
 * Empty object means valid.
 */

export function validateInsumo({ nombre, precio, cantidad, unidad }) {
  const errors = {};
  if (!nombre || nombre.trim().length < 2)
    errors.nombre = "El nombre debe tener al menos 2 caracteres.";
  if (nombre && nombre.trim().length > FIELD_LIMITS.NOMBRE)
    errors.nombre = `Máximo ${FIELD_LIMITS.NOMBRE} caracteres.`;

  const p = parseFloat(precio);
  if (!precio || isNaN(p) || p <= 0)
    errors.precio = "Ingresá un precio mayor a 0.";
  if (p > 9_999_999)
    errors.precio = "Precio demasiado alto.";

  const c = parseFloat(cantidad);
  if (!cantidad || isNaN(c) || c <= 0)
    errors.cantidad = "Ingresá una cantidad mayor a 0.";
  if (c > 9_999_999)
    errors.cantidad = "Cantidad demasiado alta.";

  if (!UNITS.includes(unidad))
    errors.unidad = "Unidad inválida.";

  return errors;
}

export function validateReceta({ nombre, porciones }) {
  const errors = {};
  if (!nombre || nombre.trim().length < 2)
    errors.nombre = "El nombre debe tener al menos 2 caracteres.";
  if (nombre && nombre.trim().length > FIELD_LIMITS.NOMBRE)
    errors.nombre = `Máximo ${FIELD_LIMITS.NOMBRE} caracteres.`;

  const p = parseInt(porciones);
  if (isNaN(p) || p < 1)
    errors.porciones = "Debe ser al menos 1 porción.";
  if (p > 9999)
    errors.porciones = "Demasiadas porciones.";

  return errors;
}

export function validateNegocio({ nombre }) {
  const errors = {};
  if (!nombre || nombre.trim().length < 2)
    errors.nombre = "El nombre del negocio debe tener al menos 2 caracteres.";
  return errors;
}

export function validateComprobante({ cliente, items }) {
  const errors = {};
  if (!cliente || cliente.trim().length < 2)
    errors.cliente = "El nombre del cliente debe tener al menos 2 caracteres.";
  if (!items || items.length === 0)
    errors.items = "Agregá al menos un producto o servicio.";
  return errors;
}

export function validateComprobanteItem({ desc, qty, precio }) {
  const errors = {};
  if (!desc || desc.trim().length < 1)
    errors.desc = "Descripción requerida.";
  const q = parseInt(qty);
  if (isNaN(q) || q < 1)
    errors.qty = "Cantidad inválida.";
  const p = parseFloat(precio);
  if (isNaN(p) || p <= 0)
    errors.precio = "Precio inválido.";
  return errors;
}

/** Returns true if the object has no keys */
export const isValid = errors => Object.keys(errors).length === 0;
