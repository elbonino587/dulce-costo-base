import React, { useState, useMemo } from "react";
import { useApp, A } from "../../context/AppContext";
import { costPerBase, baseUnitLabel, formatCurrency } from "../../core/calculations";
import { validateInsumo, isValid } from "../../core/validators";
import { UNITS, FIELD_LIMITS } from "../../core/constants";
import { Btn, Card, Input, Select, Modal, EmptyState, ErrorMsg } from "../ui";

const EMPTY_FORM = { nombre: "", precio: "", cantidad: "", unidad: "g" };

export function ModInsumos({ t, fs }) {
  const { state, send } = useApp();
  const { insumos } = state;

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]     = useState(null);
  const [search, setSearch]     = useState("");
  const [form, setForm]         = useState(EMPTY_FORM);
  const [errors, setErrors]     = useState({});

  const set = (field, value) => {
    setForm(p => ({ ...p, [field]: value }));
    if (errors[field]) setErrors(p => ({ ...p, [field]: undefined }));
  };

  const filtered = useMemo(
    () => insumos.filter(x => x.nombre.toLowerCase().includes(search.toLowerCase())),
    [insumos, search]
  );

  const openAdd = () => { setForm(EMPTY_FORM); setEditId(null); setErrors({}); setShowForm(true); };
  const openEdit = item => { setForm({ nombre: item.nombre, precio: String(item.precio), cantidad: String(item.cantidad), unidad: item.unidad }); setEditId(item.id); setErrors({}); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setErrors({}); };

  const handleSave = () => {
    const errs = validateInsumo(form);
    if (!isValid(errs)) { setErrors(errs); return; }
    const p = parseFloat(form.precio), c = parseFloat(form.cantidad);
    const payload = { nombre: form.nombre.trim(), precio: p, cantidad: c, unidad: form.unidad, costo: costPerBase(p, c, form.unidad) };
    if (editId) {
      send(A.INSUMO_UPDATE, { ...payload, id: editId });
    } else {
      send(A.INSUMO_ADD, { ...payload, id: Date.now() });
    }
    closeForm();
  };

  const handleDelete = id => send(A.INSUMO_DELETE, id);

  const previewCosto = () => {
    const p = parseFloat(form.precio), c = parseFloat(form.cantidad);
    if (!isFinite(p) || !isFinite(c) || c <= 0) return null;
    return costPerBase(p, c, form.unidad);
  };

  const preview = previewCosto();

  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 16, alignItems: "center" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Buscar insumo…"
          style={{ flex: 1, padding: "10px 13px", borderRadius: 12, border: `2px solid ${t.cardBorder}`, background: t.inputBg, color: t.text, fontSize: fs, fontFamily: "inherit", outline: "none" }} />
        <Btn t={t} fs={fs} onClick={openAdd} disabled={insumos.length >= FIELD_LIMITS.MAX_INSUMOS}>+ Nuevo</Btn>
      </div>

      {filtered.length === 0 && <EmptyState icon="🧂" message="¡Agregá tu primer ingrediente!" t={t} fs={fs} />}

      {filtered.map(item => (
        <Card key={item.id} t={t}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: fs * 1.07, color: t.text, marginBottom: 3 }}>{item.nombre}</div>
              <div style={{ fontSize: fs * 0.87, color: t.textMid }}>
                ${formatCurrency(item.precio)} / {item.cantidad}{item.unidad}
              </div>
              <div style={{ marginTop: 6, display: "inline-block", background: t.lavenderSoft, borderRadius: 8, padding: "3px 10px", fontSize: fs * 0.8, fontWeight: 800, color: t.lavenderDark }}>
                ${item.costo.toFixed(4)} / {baseUnitLabel(item.unidad)}
              </div>
            </div>
            <div style={{ display: "flex", gap: 7, flexShrink: 0 }}>
              <Btn t={t} variant="ghost" small fs={fs} onClick={() => openEdit(item)}>✏️</Btn>
              <Btn t={t} variant="danger" small fs={fs} onClick={() => handleDelete(item.id)}>🗑</Btn>
            </div>
          </div>
        </Card>
      ))}

      {showForm && (
        <Modal t={t} title={editId ? "Editar insumo" : "Nuevo insumo"} onClose={closeForm} fs={fs}>
          <Input label="Nombre *" value={form.nombre} onChange={v => set("nombre", v)} placeholder="Harina, Manteca…" t={t} fs={fs} error={!!errors.nombre} maxLength={FIELD_LIMITS.NOMBRE} />
          <ErrorMsg msg={errors.nombre} t={t} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <Input label="Precio ($) *" value={form.precio} onChange={v => set("precio", v)} type="number" t={t} fs={fs} error={!!errors.precio} />
              <ErrorMsg msg={errors.precio} t={t} />
            </div>
            <div>
              <Input label="Cantidad *" value={form.cantidad} onChange={v => set("cantidad", v)} type="number" t={t} fs={fs} error={!!errors.cantidad} />
              <ErrorMsg msg={errors.cantidad} t={t} />
            </div>
          </div>
          <Select label="Unidad *" value={form.unidad} onChange={v => set("unidad", v)} options={UNITS} t={t} fs={fs} />

          {preview !== null && (
            <div style={{ background: t.lavenderSoft, borderRadius: 12, padding: "10px 14px", marginBottom: 12, fontSize: fs * 0.87, color: t.lavenderDark, fontWeight: 700 }}>
              Costo: ${preview.toFixed(4)} / {baseUnitLabel(form.unidad)}
            </div>
          )}

          <Btn t={t} fs={fs} onClick={handleSave} style={{ width: "100%" }}>
            {editId ? "Guardar cambios" : "Agregar insumo"}
          </Btn>
        </Modal>
      )}
    </div>
  );
}
