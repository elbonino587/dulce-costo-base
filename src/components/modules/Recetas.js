import React, { useState, useRef } from "react";
import { useApp, A } from "../../context/AppContext";
import { ingredientCost, recipeTotalCost, formatCurrency } from "../../core/calculations";
import { validateReceta, isValid } from "../../core/validators";
import { UNITS, FIELD_LIMITS } from "../../core/constants";
import { Btn, Card, Input, Select, Modal, Textarea, EmptyState, ErrorMsg } from "../ui";

const EMPTY_FORM = { nombre: "", procedimiento: "", porciones: "1", ingredientes: [] };
const EMPTY_ING  = { insumoId: "", cantidad: "", unidad: "g", manual: false, nombre: "", costo: "" };

function ingLabel(ing, insumos) {
  if (ing.manual) return ing.nombre;
  return insumos.find(i => i.id === ing.insumoId)?.nombre ?? "Insumo eliminado";
}

export function ModRecetas({ t, fs }) {
  const { state, send } = useApp();
  const { recetas, insumos } = state;

  const [viewId, setViewId]   = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState(EMPTY_FORM);
  const [addIng, setAddIng]   = useState(EMPTY_ING);
  const [imgPreview, setImg]  = useState(null);
  const [errors, setErrors]   = useState({});
  const fileRef = useRef();

  const set = (field, value) => { setForm(p => ({ ...p, [field]: value })); if (errors[field]) setErrors(p => ({ ...p, [field]: undefined })); };
  const setIng = (field, value) => setAddIng(p => ({ ...p, [field]: value }));

  const openAdd = () => { setForm(EMPTY_FORM); setEditId(null); setImg(null); setErrors({}); setShowForm(true); };
  const openEdit = r => { setForm({ nombre: r.nombre, procedimiento: r.procedimiento, porciones: String(r.porciones), ingredientes: r.ingredientes }); setEditId(r.id); setImg(r.imagen); setErrors({}); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setErrors({}); };

  const calcCosto = ings => recipeTotalCost(ings, insumos);

  const handleSave = () => {
    const errs = validateReceta(form);
    if (!isValid(errs)) { setErrors(errs); return; }
    const payload = { nombre: form.nombre.trim(), procedimiento: form.procedimiento.trim(), porciones: parseInt(form.porciones) || 1, ingredientes: form.ingredientes, costo: calcCosto(form.ingredientes), imagen: imgPreview };
    if (editId) { send(A.RECETA_UPDATE, { ...payload, id: editId }); }
    else        { send(A.RECETA_ADD,    { ...payload, id: Date.now() }); }
    closeForm();
  };

  const handleDelete = id => { send(A.RECETA_DELETE, id); setViewId(null); };

  const handleAddIng = () => {
    if (addIng.manual) { if (!addIng.nombre.trim() || !addIng.costo) return; }
    else { if (!addIng.insumoId || !addIng.cantidad) return; }
    setForm(p => ({ ...p, ingredientes: [...p.ingredientes, { ...addIng, insumoId: addIng.manual ? null : parseInt(addIng.insumoId), id: Date.now() }] }));
    setAddIng(EMPTY_ING);
  };

  const removeIng = id => setForm(p => ({ ...p, ingredientes: p.ingredientes.filter(x => x.id !== id) }));

  const handleImg = e => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { alert("La imagen no puede superar 5 MB."); return; }
    const reader = new FileReader();
    reader.onload = ev => setImg(ev.target.result);
    reader.readAsDataURL(f);
  };

  // ── View single recipe ───────────────────────────────────────────────────────
  if (viewId) {
    const r = recetas.find(x => x.id === viewId);
    if (!r) { setViewId(null); return null; }
    const porcion = r.porciones > 0 ? r.costo / r.porciones : 0;
    return (
      <div>
        <Btn t={t} fs={fs} variant="ghost" onClick={() => setViewId(null)} style={{ marginBottom: 14, padding: "9px 16px" }}>← Volver</Btn>
        <div style={{ background: t.card, borderRadius: 20, border: `2px solid ${t.cardBorder}`, boxShadow: `0 4px 24px ${t.shadow}`, overflow: "hidden", backgroundImage: `repeating-linear-gradient(transparent, transparent 27px, ${t.cardBorder}55 27px, ${t.cardBorder}55 28px)`, backgroundPositionY: "44px" }}>
          {r.imagen && <img src={r.imagen} alt={r.nombre} style={{ width: "100%", height: 200, objectFit: "cover" }} />}
          <div style={{ padding: 20 }}>
            <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: fs * 1.5, fontWeight: 900, color: t.accent, marginBottom: 4 }}>{r.nombre}</div>
            <div style={{ fontSize: fs * 0.8, color: t.textLight, marginBottom: 16 }}>
              {r.porciones} porción{r.porciones !== 1 ? "es" : ""} · Total: ${formatCurrency(r.costo)} · Por porción: ${formatCurrency(porcion)}
            </div>
            <div style={{ fontWeight: 900, fontSize: fs, color: t.lavender, marginBottom: 8 }}>🧂 Ingredientes</div>
            {r.ingredientes.map(ing => (
              <div key={ing.id} style={{ display: "flex", justifyContent: "space-between", fontSize: fs * 0.93, color: t.textMid, marginBottom: 6, paddingBottom: 6, borderBottom: `1px dashed ${t.cardBorder}` }}>
                <span>{ingLabel(ing, insumos)}{!ing.manual && ` — ${ing.cantidad}${ing.unidad}`}</span>
                <span style={{ color: t.accentDark, fontWeight: 700 }}>${formatCurrency(ingredientCost(ing, insumos))}</span>
              </div>
            ))}
            {r.procedimiento && (
              <>
                <div style={{ fontWeight: 900, fontSize: fs, color: t.lavender, margin: "16px 0 8px" }}>📝 Procedimiento</div>
                <div style={{ fontSize: fs * 0.93, color: t.textMid, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{r.procedimiento}</div>
              </>
            )}
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <Btn t={t} fs={fs} variant="secondary" onClick={() => { openEdit(r); setViewId(null); }} style={{ flex: 1 }}>✏️ Editar</Btn>
          <Btn t={t} fs={fs} variant="danger"    onClick={() => handleDelete(r.id)} style={{ flex: 1 }}>🗑 Eliminar</Btn>
        </div>
      </div>
    );
  }

  // ── List ─────────────────────────────────────────────────────────────────────
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <Btn t={t} fs={fs} onClick={openAdd} disabled={recetas.length >= FIELD_LIMITS.MAX_RECETAS}>+ Nueva receta</Btn>
      </div>

      {recetas.length === 0 && <EmptyState icon="📖" message="¡Guardá tus primeras recetas!" t={t} fs={fs} />}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {recetas.map(r => (
          <div key={r.id} onClick={() => setViewId(r.id)} role="button" tabIndex={0}
            onKeyDown={e => e.key === "Enter" && setViewId(r.id)}
            style={{ background: t.card, borderRadius: 18, border: `2px solid ${t.cardBorder}`, boxShadow: `0 2px 10px ${t.shadow}`, overflow: "hidden", cursor: "pointer", transition: "transform .15s" }}
            onMouseEnter={e => e.currentTarget.style.transform = "scale(1.02)"}
            onMouseLeave={e => e.currentTarget.style.transform = ""}>
            {r.imagen
              ? <img src={r.imagen} alt={r.nombre} style={{ width: "100%", height: 100, objectFit: "cover" }} />
              : <div style={{ height: 80, background: t.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>🎂</div>
            }
            <div style={{ padding: "10px 12px" }}>
              <div style={{ fontWeight: 800, fontSize: fs, color: t.text, marginBottom: 2 }}>{r.nombre}</div>
              <div style={{ fontSize: fs * 0.8, color: t.textLight }}>${formatCurrency(r.costo)} total</div>
            </div>
          </div>
        ))}
      </div>

      {/* Form modal */}
      {showForm && (
        <Modal t={t} title={editId ? "Editar receta" : "Nueva receta"} onClose={closeForm} fs={fs}>
          <Input label="Nombre *" value={form.nombre} onChange={v => set("nombre", v)} placeholder="Torta, alfajores…" t={t} fs={fs} error={!!errors.nombre} maxLength={FIELD_LIMITS.NOMBRE} />
          <ErrorMsg msg={errors.nombre} t={t} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <Input label="Porciones *" value={form.porciones} onChange={v => set("porciones", v)} type="number" t={t} fs={fs} error={!!errors.porciones} />
              <ErrorMsg msg={errors.porciones} t={t} />
            </div>
            <div>
              <div style={{ fontSize: fs * 0.73, fontWeight: 800, letterSpacing: 1, color: t.textLight, marginBottom: 4, textTransform: "uppercase" }}>Imagen</div>
              <input type="file" accept="image/*" ref={fileRef} style={{ display: "none" }} onChange={handleImg} />
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Btn t={t} variant="ghost" small fs={fs} onClick={() => fileRef.current.click()}>📷</Btn>
                {imgPreview && <img src={imgPreview} alt="" style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 8 }} />}
              </div>
            </div>
          </div>

          {/* Ingredientes */}
          <div style={{ fontSize: fs * 0.87, fontWeight: 800, color: t.textMid, margin: "12px 0 8px" }}>🧂 Ingredientes</div>
          {form.ingredientes.map(ing => (
            <div key={ing.id} style={{ display: "flex", justifyContent: "space-between", background: t.accentSoft, borderRadius: 8, padding: "6px 10px", marginBottom: 5, fontSize: fs * 0.87 }}>
              <span style={{ color: t.text }}>{ingLabel(ing, insumos)}{!ing.manual && ` — ${ing.cantidad}${ing.unidad}`}</span>
              <span onClick={() => removeIng(ing.id)} style={{ color: t.danger, cursor: "pointer" }}>✕</span>
            </div>
          ))}

          <div style={{ background: t.bg, borderRadius: 14, padding: 12, marginBottom: 12 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <Btn t={t} variant={!addIng.manual ? "primary" : "ghost"} small fs={fs} onClick={() => setIng("manual", false)}>De insumos</Btn>
              <Btn t={t} variant={addIng.manual ? "lavender" : "ghost"} small fs={fs} onClick={() => setIng("manual", true)}>Manual</Btn>
            </div>
            {!addIng.manual ? (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 60px", gap: 8 }}>
                <Select value={addIng.insumoId} onChange={v => setIng("insumoId", v)}
                  options={[{ value: "", label: "Insumo…" }, ...insumos.map(i => ({ value: i.id, label: i.nombre }))]} t={t} fs={fs} />
                <Input value={addIng.cantidad} onChange={v => setIng("cantidad", v)} type="number" placeholder="Cant." t={t} fs={fs} />
                <Select value={addIng.unidad} onChange={v => setIng("unidad", v)} options={UNITS} t={t} fs={fs} />
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <Input value={addIng.nombre} onChange={v => setIng("nombre", v)} placeholder="Nombre" t={t} fs={fs} maxLength={FIELD_LIMITS.NOMBRE} />
                <Input value={addIng.costo} onChange={v => setIng("costo", v)} type="number" placeholder="Costo $" t={t} fs={fs} />
              </div>
            )}
            <Btn t={t} variant="secondary" small fs={fs} onClick={handleAddIng} style={{ marginTop: 8 }}>+ Añadir</Btn>
          </div>

          <Textarea label="Procedimiento" value={form.procedimiento} onChange={v => set("procedimiento", v)} placeholder="Paso a paso…" t={t} fs={fs} maxLength={FIELD_LIMITS.PROCEDIMIENTO} />

          {form.ingredientes.length > 0 && (
            <div style={{ background: t.lavenderSoft, borderRadius: 12, padding: "10px 14px", marginBottom: 12, fontSize: fs * 0.87, color: t.lavenderDark, fontWeight: 700 }}>
              Costo total: ${formatCurrency(calcCosto(form.ingredientes))} · Por porción: ${formatCurrency(calcCosto(form.ingredientes) / (parseInt(form.porciones) || 1))}
            </div>
          )}

          <Btn t={t} fs={fs} onClick={handleSave} style={{ width: "100%" }}>{editId ? "Guardar" : "Crear receta"}</Btn>
        </Modal>
      )}
    </div>
  );
}
