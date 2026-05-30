import React, { useState } from "react";
import { useApp, A } from "../../context/AppContext";
import { validateComprobante, validateComprobanteItem, isValid } from "../../core/validators";
import { formatCurrency } from "../../core/calculations";
import { FIELD_LIMITS } from "../../core/constants";
import { Btn, Card, Input, Modal, EmptyState, ErrorMsg, Textarea } from "../ui";

const EMPTY_FORM = { cliente: "", notas: "", items: [] };
const EMPTY_ITEM = { desc: "", qty: "1", precio: "" };

export function ModFacturacion({ t, fs }) {
  const { state, send } = useApp();
  const { comprobantes, negocio } = state;

  const [viewId, setViewId]     = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [addItem, setAddItem]   = useState(EMPTY_ITEM);
  const [errors, setErrors]     = useState({});
  const [itemErrors, setIErrs]  = useState({});

  const set = (field, value) => { setForm(p => ({ ...p, [field]: value })); if (errors[field]) setErrors(p => ({ ...p, [field]: undefined })); };

  const total = form.items.reduce((s, i) => s + parseInt(i.qty) * parseFloat(i.precio || 0), 0);

  const handleAddItem = () => {
    const errs = validateComprobanteItem(addItem);
    if (!isValid(errs)) { setIErrs(errs); return; }
    setForm(p => ({ ...p, items: [...p.items, { ...addItem, id: Date.now() }] }));
    setAddItem(EMPTY_ITEM);
    setIErrs({});
  };

  const handleSave = () => {
    const errs = validateComprobante(form);
    if (!isValid(errs)) { setErrors(errs); return; }
    send(A.COMPROBANTE_ADD, {
      id: Date.now(),
      numero: comprobantes.length + 1,
      ...form,
      total,
      fecha: new Date().toLocaleDateString("es-AR"),
    });
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  // ── View single ──────────────────────────────────────────────────────────────
  if (viewId) {
    const c = comprobantes.find(x => x.id === viewId);
    if (!c) { setViewId(null); return null; }
    return (
      <div>
        <Btn t={t} fs={fs} variant="ghost" onClick={() => setViewId(null)} style={{ marginBottom: 14, padding: "9px 16px" }}>← Volver</Btn>
        <div style={{ background: t.card, borderRadius: 20, border: `2px solid ${t.cardBorder}`, padding: 22, boxShadow: `0 4px 20px ${t.shadow}` }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
            <div>
              <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: fs * 1.4, fontWeight: 900, color: t.accent }}>{negocio.nombre || "Tu negocio"}</div>
              {negocio.cuit      && <div style={{ fontSize: fs * 0.8, color: t.textLight }}>CUIT/CUIL: {negocio.cuit}</div>}
              {negocio.direccion && <div style={{ fontSize: fs * 0.8, color: t.textLight }}>{negocio.direccion}</div>}
              {negocio.tel       && <div style={{ fontSize: fs * 0.8, color: t.textLight }}>☎ {negocio.tel}</div>}
              {negocio.instagram && <div style={{ fontSize: fs * 0.8, color: t.lavenderDark }}>📷 @{negocio.instagram}</div>}
              {negocio.facebook  && <div style={{ fontSize: fs * 0.8, color: t.lavenderDark }}>👤 {negocio.facebook}</div>}
              {negocio.pagos?.length > 0 && <div style={{ fontSize: fs * 0.8, color: t.textLight, marginTop: 4 }}>💳 {negocio.pagos.join(" · ")}</div>}
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 800, fontSize: fs * 0.87, color: t.textMid }}>REMITO</div>
              <div style={{ fontWeight: 900, fontSize: fs * 1.3, color: t.accent }}>#{String(c.numero).padStart(4, "0")}</div>
              <div style={{ fontSize: fs * 0.8, color: t.textLight }}>{c.fecha}</div>
            </div>
          </div>
          <div style={{ borderTop: `2px dashed ${t.cardBorder}`, paddingTop: 14, marginBottom: 14 }}>
            <div style={{ fontSize: fs * 0.8, color: t.textLight, marginBottom: 2 }}>Cliente</div>
            <div style={{ fontWeight: 800, fontSize: fs * 1.07, color: t.text }}>{c.cliente}</div>
          </div>
          {/* Items table */}
          <div style={{ background: t.bg, borderRadius: 12, overflow: "hidden", marginBottom: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 44px 74px 74px", padding: "8px 12px", background: t.accentSoft, fontSize: fs * 0.73, fontWeight: 800, color: t.accentDark, letterSpacing: 0.5 }}>
              <span>DESCRIPCIÓN</span><span>CANT</span><span>PRECIO</span><span style={{ textAlign: "right" }}>SUBTOTAL</span>
            </div>
            {c.items.map(i => (
              <div key={i.id} style={{ display: "grid", gridTemplateColumns: "1fr 44px 74px 74px", padding: "9px 12px", borderBottom: `1px solid ${t.cardBorder}`, fontSize: fs * 0.87, color: t.textMid }}>
                <span>{i.desc}</span>
                <span>{i.qty}</span>
                <span>${formatCurrency(parseFloat(i.precio))}</span>
                <span style={{ textAlign: "right", fontWeight: 700, color: t.text }}>${formatCurrency(i.qty * i.precio)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "flex-end", padding: "12px 14px", fontSize: fs * 1.13, fontWeight: 900, color: t.accent }}>
              TOTAL: ${formatCurrency(c.total)}
            </div>
          </div>
          {c.notas && <div style={{ fontSize: fs * 0.87, color: t.textLight, fontStyle: "italic" }}>📝 {c.notas}</div>}
        </div>
        <Btn t={t} fs={fs} variant="danger" onClick={() => { send(A.COMPROBANTE_DELETE, c.id); setViewId(null); }} style={{ marginTop: 12, width: "100%" }}>
          🗑 Eliminar remito
        </Btn>
      </div>
    );
  }

  // ── List ─────────────────────────────────────────────────────────────────────
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <Btn t={t} fs={fs} onClick={() => { setForm(EMPTY_FORM); setErrors({}); setShowForm(true); }}
          disabled={comprobantes.length >= FIELD_LIMITS.MAX_COMPROBANTES}>
          + Nuevo remito
        </Btn>
      </div>

      {comprobantes.length === 0 && <EmptyState icon="🧾" message="Tus remitos aparecerán acá" t={t} fs={fs} />}

      {[...comprobantes].reverse().map(c => (
        <Card key={c.id} t={t} onClick={() => setViewId(c.id)}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: fs, color: t.text }}>Remito #{String(c.numero).padStart(4, "0")}</div>
              <div style={{ fontSize: fs * 0.87, color: t.textMid }}>{c.cliente} · {c.fecha}</div>
            </div>
            <div style={{ fontSize: fs * 1.2, fontWeight: 900, color: t.accent }}>${formatCurrency(c.total)}</div>
          </div>
        </Card>
      ))}

      {/* Form modal */}
      {showForm && (
        <Modal t={t} title="Nuevo remito" onClose={() => setShowForm(false)} fs={fs}>
          <Input label="Cliente *" value={form.cliente} onChange={v => set("cliente", v)} placeholder="Nombre del cliente" t={t} fs={fs} error={!!errors.cliente} maxLength={FIELD_LIMITS.NOMBRE} />
          <ErrorMsg msg={errors.cliente} t={t} />

          <div style={{ fontSize: fs * 0.87, fontWeight: 800, color: t.textMid, margin: "10px 0 8px" }}>Productos / servicios</div>
          <ErrorMsg msg={errors.items} t={t} />

          {form.items.map(i => (
            <div key={i.id} style={{ display: "flex", justifyContent: "space-between", background: t.accentSoft, borderRadius: 8, padding: "6px 10px", marginBottom: 5, fontSize: fs * 0.87 }}>
              <span>{i.desc} × {i.qty}</span>
              <span>${formatCurrency(i.qty * i.precio)}
                <span onClick={() => setForm(p => ({ ...p, items: p.items.filter(x => x.id !== i.id) }))} style={{ color: t.danger, cursor: "pointer", marginLeft: 8 }}>✕</span>
              </span>
            </div>
          ))}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 56px 78px", gap: 8 }}>
            <div>
              <Input value={addItem.desc} onChange={v => setAddItem(p => ({ ...p, desc: v }))} placeholder="Descripción" t={t} fs={fs} error={!!itemErrors.desc} maxLength={FIELD_LIMITS.DESCRIPCION} />
              <ErrorMsg msg={itemErrors.desc} t={t} />
            </div>
            <div>
              <Input value={addItem.qty} onChange={v => setAddItem(p => ({ ...p, qty: v }))} type="number" placeholder="Cant" t={t} fs={fs} error={!!itemErrors.qty} />
              <ErrorMsg msg={itemErrors.qty} t={t} />
            </div>
            <div>
              <Input value={addItem.precio} onChange={v => setAddItem(p => ({ ...p, precio: v }))} type="number" placeholder="Precio" t={t} fs={fs} error={!!itemErrors.precio} />
              <ErrorMsg msg={itemErrors.precio} t={t} />
            </div>
          </div>
          <Btn t={t} variant="secondary" small fs={fs} onClick={handleAddItem}>+ Agregar ítem</Btn>

          {form.items.length > 0 && (
            <div style={{ background: t.accentSoft, borderRadius: 12, padding: "10px 14px", margin: "12px 0", fontSize: fs, fontWeight: 800, color: t.accent, textAlign: "right" }}>
              Total: ${formatCurrency(total)}
            </div>
          )}

          <Textarea label="Notas (opcional)" value={form.notas} onChange={v => set("notas", v)} placeholder="Observaciones, condiciones…" t={t} fs={fs} maxLength={FIELD_LIMITS.NOTAS} />
          <Btn t={t} fs={fs} onClick={handleSave} style={{ width: "100%" }}>Generar remito</Btn>
        </Modal>
      )}
    </div>
  );
}
