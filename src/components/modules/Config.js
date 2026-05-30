import React, { useState } from "react";
import { useApp, A } from "../../context/AppContext";
import { validateNegocio, isValid } from "../../core/validators";
import { PAYMENT_METHODS, FONT_SIZES, FIELD_LIMITS } from "../../core/constants";
import { Btn, Input, Toggle, Tag, Modal, ErrorMsg } from "../ui";

export function ConfigPanel({ t, fs, onClose }) {
  const { state, send } = useApp();
  const [tab, setTab] = useState("apariencia"); // "apariencia" | "comercio"
  const [negForm, setNegForm] = useState({ ...state.negocio });
  const [negErrors, setNegErrors] = useState({});

  const setNeg = (field, value) => {
    setNegForm(p => ({ ...p, [field]: value }));
    if (negErrors[field]) setNegErrors(p => ({ ...p, [field]: undefined }));
  };

  const togglePago = p => setNeg("pagos", (negForm.pagos || []).includes(p) ? negForm.pagos.filter(x => x !== p) : [...(negForm.pagos || []), p]);

  const saveNegocio = () => {
    const errs = validateNegocio(negForm);
    if (!isValid(errs)) { setNegErrors(errs); return; }
    send(A.NEGOCIO_SET, negForm);
    onClose();
  };

  return (
    <Modal t={t} title="⚙️ Configuración" onClose={onClose} fs={fs}>
      {/* Tab switcher */}
      <div style={{ display: "flex", gap: 8, marginBottom: 18, background: t.bg, padding: 4, borderRadius: 12 }}>
        {[{ id: "apariencia", label: "🎨 Apariencia" }, { id: "comercio", label: "🏪 Mi comercio" }].map(tab_ => (
          <button key={tab_.id} onClick={() => setTab(tab_.id)} style={{ flex: 1, padding: "9px 8px", borderRadius: 10, border: "none", background: tab === tab_.id ? t.card : "transparent", color: tab === tab_.id ? t.text : t.textLight, fontWeight: 800, fontSize: fs * 0.87, cursor: "pointer", fontFamily: "inherit", boxShadow: tab === tab_.id ? `0 2px 8px ${t.shadow}` : "none", transition: "all .15s" }}>
            {tab_.label}
          </button>
        ))}
      </div>

      {/* ── Apariencia ─────────────────────────────────────────────────────── */}
      {tab === "apariencia" && (
        <div>
          <div style={{ background: t.bg, borderRadius: 14, padding: 14, marginBottom: 14 }}>
            <Toggle
              value={state.settings.nightMode}
              onChange={v => send(A.SETTINGS_SET, { nightMode: v })}
              label="🌙 Modo noche cálido"
              t={t} fs={fs}
            />
          </div>
          <div style={{ background: t.bg, borderRadius: 14, padding: 14 }}>
            <div style={{ fontSize: fs * 0.87, fontWeight: 800, color: t.textMid, marginBottom: 10 }}>🔤 Tamaño de texto</div>
            <div style={{ display: "flex", gap: 8 }}>
              {FONT_SIZES.map(({ value, label }) => (
                <button key={value} onClick={() => send(A.SETTINGS_SET, { fontSize: value })}
                  style={{ flex: 1, padding: "10px 4px", borderRadius: 12, border: `2px solid ${state.settings.fontSize === value ? t.accent : t.cardBorder}`, background: state.settings.fontSize === value ? t.accentSoft : "transparent", color: state.settings.fontSize === value ? t.accentDark : t.textMid, fontWeight: 800, fontSize: value, cursor: "pointer", fontFamily: "inherit", transition: "all .15s" }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Mi comercio ────────────────────────────────────────────────────── */}
      {tab === "comercio" && (
        <div>
          <div style={{ background: t.bg, borderRadius: 14, padding: 14, marginBottom: 14 }}>
            <div style={{ fontSize: fs * 0.8, fontWeight: 900, letterSpacing: 1, color: t.accent, marginBottom: 12, textTransform: "uppercase" }}>🏷 Datos del negocio</div>
            <Input label="Nombre *" value={negForm.nombre || ""} onChange={v => setNeg("nombre", v)} placeholder="Dulce & Cía." t={t} fs={fs} error={!!negErrors.nombre} maxLength={FIELD_LIMITS.NOMBRE} />
            <ErrorMsg msg={negErrors.nombre} t={t} />
            <Input label="CUIT / CUIL" value={negForm.cuit || ""} onChange={v => setNeg("cuit", v)} placeholder="20-12345678-9" t={t} fs={fs} maxLength={FIELD_LIMITS.CUIT} />
            <Input label="Dirección" value={negForm.direccion || ""} onChange={v => setNeg("direccion", v)} placeholder="Calle Falsa 123" t={t} fs={fs} maxLength={FIELD_LIMITS.DIRECCION} />
            <Input label="Teléfono / WhatsApp" value={negForm.tel || ""} onChange={v => setNeg("tel", v)} placeholder="+54 9 11 1234-5678" t={t} fs={fs} maxLength={FIELD_LIMITS.TEL} />
          </div>

          <div style={{ background: t.bg, borderRadius: 14, padding: 14, marginBottom: 14 }}>
            <div style={{ fontSize: fs * 0.8, fontWeight: 900, letterSpacing: 1, color: t.lavender, marginBottom: 12, textTransform: "uppercase" }}>📱 Redes sociales</div>
            <Input label="📷 Instagram (sin @)" value={negForm.instagram || ""} onChange={v => setNeg("instagram", v)} placeholder="tu_negocio" t={t} fs={fs} maxLength={FIELD_LIMITS.SOCIAL} />
            <Input label="👤 Facebook" value={negForm.facebook || ""} onChange={v => setNeg("facebook", v)} placeholder="tu.negocio" t={t} fs={fs} maxLength={FIELD_LIMITS.SOCIAL} />
          </div>

          <div style={{ background: t.bg, borderRadius: 14, padding: 14, marginBottom: 14 }}>
            <div style={{ fontSize: fs * 0.8, fontWeight: 900, letterSpacing: 1, color: t.lavender, marginBottom: 12, textTransform: "uppercase" }}>💳 Medios de pago</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              {PAYMENT_METHODS.map(p => (
                <Tag key={p} active={(negForm.pagos || []).includes(p)} onClick={() => togglePago(p)} t={t} fs={fs}>{p}</Tag>
              ))}
            </div>
            <Input label="Alias / CBU" value={negForm.alias || ""} onChange={v => setNeg("alias", v)} placeholder="tu.alias.mp" t={t} fs={fs} maxLength={FIELD_LIMITS.ALIAS} />
          </div>

          <Btn t={t} fs={fs} onClick={saveNegocio} style={{ width: "100%" }}>Guardar cambios</Btn>
        </div>
      )}
    </Modal>
  );
}
