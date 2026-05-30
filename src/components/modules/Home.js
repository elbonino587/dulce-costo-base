import React from "react";
import { IconInsumos, IconRecetas, IconCalculadora, IconFacturacion } from "../ui/Icons";

const MODULES = [
  { id: "insumos",     label: "Insumos",     desc: "Ingredientes y precios",    bgLight: "#fde8ee", bgDark: "#4a2835", Icon: IconInsumos },
  { id: "recetas",     label: "Recetas",     desc: "Tus preparaciones",         bgLight: "#fef0e8", bgDark: "#4a3025", Icon: IconRecetas },
  { id: "calculadora", label: "Calculadora", desc: "Costos y precios",          bgLight: "#f0e8f8", bgDark: "#3a2845", Icon: IconCalculadora },
  { id: "facturacion", label: "Facturación", desc: "Remitos y comprobantes",    bgLight: "#e8f4ee", bgDark: "#1e3028", Icon: IconFacturacion },
];

export function Home({ t, fs, counts, onNav }) {
  return (
    <div style={{ animation: "fadeIn .4s ease" }}>
      <div style={{ textAlign: "center", marginBottom: 24, paddingTop: 4 }}>
        <div style={{ fontSize: fs * 0.8, color: t.textLight, letterSpacing: 2, textTransform: "uppercase", marginBottom: 5 }}>
          Tu asistente de repostería
        </div>
        <div style={{ fontSize: fs * 0.93, color: t.textMid, fontStyle: "italic" }}>
          Calculá, creá y vendé con amor ♥
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {MODULES.map(({ id, label, desc, bgLight, bgDark, Icon }, i) => (
          <div
            key={id}
            role="button"
            tabIndex={0}
            aria-label={label}
            onClick={() => onNav(id)}
            onKeyDown={e => e.key === "Enter" && onNav(id)}
            style={{
              background:   t.night ? bgDark : bgLight,
              borderRadius: 22,
              border:       `2px solid ${t.cardBorder}`,
              boxShadow:    `0 4px 18px ${t.shadow}`,
              padding:      "20px 14px 18px",
              cursor:       "pointer",
              display:      "flex",
              flexDirection:"column",
              alignItems:   "center",
              animation:    `fadeIn .45s ease ${i * 0.08}s both`,
              transition:   "transform .18s, box-shadow .18s",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px) scale(1.02)"; e.currentTarget.style.boxShadow = `0 10px 30px ${t.shadow}`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = `0 4px 18px ${t.shadow}`; }}
          >
            <Icon size={72} />
            <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: fs * 1.07, fontWeight: 900, color: t.text, marginTop: 10, marginBottom: 3, textAlign: "center" }}>
              {label}
            </div>
            <div style={{ fontSize: fs * 0.8, color: t.textLight, textAlign: "center" }}>{desc}</div>
            {counts[id] > 0 && (
              <div style={{ marginTop: 8, background: "rgba(255,255,255,.55)", borderRadius: 8, padding: "2px 10px", fontSize: fs * 0.8, fontWeight: 800, color: t.textMid }}>
                {counts[id]} {id === "insumos" ? "ingredientes" : id === "recetas" ? "recetas" : "registros"}
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: 28, fontSize: fs * 0.8, color: t.textLight }}>
        Hecho con ♥ para tu emprendimiento
      </div>
    </div>
  );
}
