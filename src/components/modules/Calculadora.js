import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { calculatePricing, formatCurrency } from "../../core/calculations";
import { UNITS, MARGIN_PRESETS, FIELD_LIMITS, UNIT_TO_BASE } from "../../core/constants";
import { Btn, Card, Input, Select } from "../ui";

const EMPTY_EXTRA = { nombre: "", costo: "" };

export function ModCalculadora({ t, fs }) {
  const { state } = useApp();
  const { recetas, insumos } = state;

  const [modo, setModo]       = useState("receta");
  const [recetaId, setRecId]  = useState("");
  const [manualIng, setMIng]  = useState([]);
  const [addIng, setAddIng]   = useState({ insumoId: "", cantidad: "", unidad: "g" });
  const [extras, setExtras]   = useState([]);
  const [addExtra, setExtra]  = useState(EMPTY_EXTRA);
  const [porciones, setPorc]  = useState("1");
  const [margen, setMargen]   = useState("50");

  const costoBase = () => {
    if (modo === "receta") {
      const r = recetas.find(x => x.id === parseInt(recetaId));
      return r ? r.costo : 0;
    }
    return manualIng.reduce((s, ing) => {
      const ins = insumos.find(i => i.id === parseInt(ing.insumoId));
      if (!ins) return s;
      return s + ins.costo * parseFloat(ing.cantidad) * (UNIT_TO_BASE[ing.unidad] ?? 1);
    }, 0);
  };

  const totalExtras = extras.reduce((s, e) => s + (parseFloat(e.costo) || 0), 0);
  const result = calculatePricing({ costoBase: costoBase(), totalExtras, porciones: parseInt(porciones) || 1, margenPct: margen });

  const addManualIng = () => {
    if (!addIng.insumoId || !addIng.cantidad) return;
    setMIng(p => [...p, { ...addIng, id: Date.now() }]);
    setAddIng({ insumoId: "", cantidad: "", unidad: "g" });
  };

  const addExtraItem = () => {
    if (!addExtra.nombre.trim() || !addExtra.costo) return;
    if (extras.length >= FIELD_LIMITS.MAX_EXTRAS) return;
    setExtras(p => [...p, { ...addExtra, id: Date.now() }]);
    setExtra(EMPTY_EXTRA);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
        <Btn t={t} fs={fs} variant={modo === "receta" ? "primary" : "ghost"} onClick={() => setModo("receta")} style={{ flex: 1 }}>📋 Receta</Btn>
        <Btn t={t} fs={fs} variant={modo === "manual" ? "lavender" : "ghost"} onClick={() => setModo("manual")} style={{ flex: 1 }}>✍️ Manual</Btn>
      </div>

      {modo === "receta" && (
        <Select label="Seleccioná una receta" value={recetaId} onChange={setRecId}
          options={[{ value: "", label: "Elegir receta…" }, ...recetas.map(r => ({ value: r.id, label: r.nombre }))]} t={t} fs={fs} />
      )}

      {modo === "manual" && (
        <Card t={t}>
          <div style={{ fontSize: fs * 0.87, fontWeight: 800, color: t.textMid, marginBottom: 8 }}>Insumos agregados</div>
          {manualIng.map(ing => {
            const ins = insumos.find(i => i.id === parseInt(ing.insumoId));
            return (
              <div key={ing.id} style={{ display: "flex", justifyContent: "space-between", fontSize: fs * 0.87, marginBottom: 4, color: t.textMid }}>
                <span>{ins?.nombre ?? "?"} — {ing.cantidad}{ing.unidad}</span>
                <span onClick={() => setMIng(p => p.filter(x => x.id !== ing.id))} style={{ color: t.danger, cursor: "pointer" }}>✕</span>
              </div>
            );
          })}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 60px", gap: 8, marginTop: 8 }}>
            <Select value={addIng.insumoId} onChange={v => setAddIng(p => ({ ...p, insumoId: v }))}
              options={[{ value: "", label: "Insumo…" }, ...insumos.map(i => ({ value: i.id, label: i.nombre }))]} t={t} fs={fs} />
            <Input value={addIng.cantidad} onChange={v => setAddIng(p => ({ ...p, cantidad: v }))} type="number" placeholder="Cant." t={t} fs={fs} />
            <Select value={addIng.unidad} onChange={v => setAddIng(p => ({ ...p, unidad: v }))} options={UNITS} t={t} fs={fs} />
          </div>
          <Btn t={t} variant="secondary" small fs={fs} onClick={addManualIng}>+ Agregar</Btn>
        </Card>
      )}

      <Input label="Unidades / porciones a producir" value={porciones} onChange={setPorc} type="number" t={t} fs={fs} />

      {/* Extras */}
      <Card t={t}>
        <div style={{ fontSize: fs * 0.87, fontWeight: 800, color: t.textMid, marginBottom: 8 }}>📦 Extras (packaging, delivery…)</div>
        {extras.map(e => (
          <div key={e.id} style={{ display: "flex", justifyContent: "space-between", fontSize: fs * 0.87, marginBottom: 4, color: t.textMid }}>
            <span>{e.nombre}</span>
            <span>${formatCurrency(parseFloat(e.costo))}
              <span onClick={() => setExtras(p => p.filter(x => x.id !== e.id))} style={{ color: t.danger, cursor: "pointer", marginLeft: 8 }}>✕</span>
            </span>
          </div>
        ))}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
          <Input value={addExtra.nombre} onChange={v => setExtra(p => ({ ...p, nombre: v }))} placeholder="Descripción" t={t} fs={fs} maxLength={FIELD_LIMITS.DESCRIPCION} />
          <Input value={addExtra.costo} onChange={v => setExtra(p => ({ ...p, costo: v }))} type="number" placeholder="$ Costo" t={t} fs={fs} />
        </div>
        <Btn t={t} variant="secondary" small fs={fs} onClick={addExtraItem}>+ Agregar extra</Btn>
      </Card>

      {/* Margen */}
      <div style={{ fontSize: fs * 0.8, fontWeight: 800, letterSpacing: 1, color: t.textLight, marginBottom: 6, textTransform: "uppercase" }}>
        Margen de ganancia: {margen}%
      </div>
      <input type="range" min="0" max="200" value={margen} onChange={e => setMargen(e.target.value)}
        style={{ width: "100%", accentColor: t.accent, marginBottom: 10, height: 6 }} />
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {MARGIN_PRESETS.map(m => (
          <Btn key={m} t={t} variant={parseInt(margen) === m ? "primary" : "secondary"} small fs={fs} onClick={() => setMargen(String(m))}>
            +{m}%
          </Btn>
        ))}
      </div>

      {/* Result card */}
      <div style={{ background: `linear-gradient(135deg, ${t.accentSoft}, ${t.lavenderSoft})`, borderRadius: 20, padding: 20, border: `2px solid ${t.cardBorder}` }}>
        <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: fs * 1.07, fontWeight: 900, color: t.text, marginBottom: 14 }}>✨ Resumen</div>
        {[
          ["🧂 Costo base",    result.costoBase],
          ["📦 Extras",        result.totalExtras],
          ["💰 Costo total",   result.costoTotal],
          ["🍰 Por unidad",    result.costoPorcion],
          ["📈 Ganancia",      result.ganancia],
        ].map(([label, val]) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: fs * 0.93, color: t.textMid, marginBottom: 8, paddingBottom: 8, borderBottom: `1px dashed ${t.cardBorder}` }}>
            <span>{label}</span>
            <span style={{ fontWeight: 700, color: t.text }}>${formatCurrency(val)}</span>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, alignItems: "center" }}>
          <span style={{ fontSize: fs, fontWeight: 800, color: t.text }}>💎 Precio sugerido</span>
          <span style={{ fontSize: fs * 1.6, fontWeight: 900, color: t.accent }}>${formatCurrency(result.precioSugerido)}</span>
        </div>
      </div>
    </div>
  );
}
