import React, { useState } from "react";
import { useApp, A } from "../../context/AppContext";
import { ONBOARDING_STEPS, PAYMENT_METHODS, FIELD_LIMITS } from "../../core/constants";
import { validateNegocio, isValid } from "../../core/validators";
import { Btn, Input, Tag } from "../ui";
import { LogoDulceCosto } from "../ui/Icons";

// ─── Welcome screen ───────────────────────────────────────────────────────────
function WelcomeScreen({ t, fs }) {
  const { send } = useApp();

  return (
    <div style={{
      minHeight: "100vh", background: t.bg,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "40px 28px", textAlign: "center",
      animation: "fadeIn .5s ease",
    }}>
      {/* decorative blobs */}
      <div style={{ position: "fixed", top: -60, right: -60, width: 200, height: 200, borderRadius: "50%", background: t.accent, opacity: .12, pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: -80, left: -60, width: 240, height: 240, borderRadius: "50%", background: t.lavender, opacity: .10, pointerEvents: "none" }} />

      <div style={{ marginBottom: 28 }}>
        <LogoDulceCosto height={48} />
      </div>

      <div style={{ fontSize: fs * 2, marginBottom: 16 }}>🧁</div>

      <h1 style={{ fontFamily: "'Nunito', sans-serif", fontSize: fs * 1.6, fontWeight: 900, color: t.text, margin: "0 0 12px", lineHeight: 1.2 }}>
        ¡Bienvenida a<br />Dulce Costo!
      </h1>

      <p style={{ fontSize: fs, color: t.textMid, lineHeight: 1.65, margin: "0 0 40px", maxWidth: 320 }}>
        Tu asistente de repostería para calcular costos, guardar recetas y generar remitos con amor. 🍰
      </p>

      <Btn t={t} fs={fs} onClick={() => send(A.ONBOARDING_NEXT, ONBOARDING_STEPS.NEGOCIO)}
        style={{ width: "100%", maxWidth: 320, padding: "15px 20px", fontSize: fs * 1.07, borderRadius: 16 }}>
        Continuar →
      </Btn>
    </div>
  );
}

// ─── Negocio setup screen ─────────────────────────────────────────────────────
function NegocioSetupScreen({ t, fs }) {
  const { send } = useApp();
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    nombre: "", cuit: "", direccion: "", tel: "",
    instagram: "", facebook: "", pagos: [], alias: "",
  });

  const set = (field, value) => {
    setForm(p => ({ ...p, [field]: value }));
    if (errors[field]) setErrors(p => ({ ...p, [field]: undefined }));
  };

  const togglePago = p => set("pagos", form.pagos.includes(p) ? form.pagos.filter(x => x !== p) : [...form.pagos, p]);

  const handleAccept = () => {
    const errs = validateNegocio(form);
    if (!isValid(errs)) { setErrors(errs); return; }
    send(A.NEGOCIO_SET, form);
    send(A.ONBOARDING_COMPLETE);
  };

  const handleSkip = () => send(A.ONBOARDING_SKIP);

  return (
    <div style={{ minHeight: "100vh", background: t.bg, animation: "fadeIn .4s ease" }}>
      {/* decorative */}
      <div style={{ position: "fixed", top: -40, right: -40, width: 140, height: 140, borderRadius: "50%", background: t.accent, opacity: .10, pointerEvents: "none" }} />

      {/* header */}
      <div style={{ background: t.card, borderBottom: `2px solid ${t.cardBorder}`, padding: "18px 20px", textAlign: "center" }}>
        <LogoDulceCosto height={30} />
      </div>

      <div style={{ padding: "24px 20px 48px", maxWidth: 480, margin: "0 auto" }}>
        {/* banner */}
        <div style={{ background: `linear-gradient(135deg, ${t.accentSoft}, ${t.lavenderSoft})`, borderRadius: 20, padding: "20px 18px", marginBottom: 24, border: `2px solid ${t.cardBorder}` }}>
          <div style={{ fontSize: fs * 1.5, marginBottom: 8 }}>🏪</div>
          <h2 style={{ fontFamily: "'Nunito', sans-serif", fontSize: fs * 1.2, fontWeight: 900, color: t.text, margin: "0 0 8px" }}>
            Antes de iniciar, cargá los datos de tu comercio
          </h2>
          <p style={{ fontSize: fs * 0.87, color: t.textMid, margin: 0, lineHeight: 1.5 }}>
            Esta información aparecerá en tus remitos y comprobantes. Podés completarla ahora o más tarde desde Configuración.
          </p>
        </div>

        {/* Datos básicos */}
        <div style={{ background: t.card, borderRadius: 18, border: `2px solid ${t.cardBorder}`, padding: 18, marginBottom: 16 }}>
          <div style={{ fontSize: fs * 0.8, fontWeight: 900, letterSpacing: 1, color: t.accent, marginBottom: 14, textTransform: "uppercase" }}>
            🏷 Datos del negocio
          </div>
          <Input label="Nombre del negocio *" value={form.nombre} onChange={v => set("nombre", v)} placeholder="Dulce & Cía." t={t} fs={fs} error={errors.nombre} maxLength={FIELD_LIMITS.NOMBRE} />
          {errors.nombre && <div style={{ fontSize: fs * 0.73, color: t.danger, marginTop: -6, marginBottom: 8, fontWeight: 700 }}>{errors.nombre}</div>}
          <Input label="CUIT / CUIL" value={form.cuit} onChange={v => set("cuit", v)} placeholder="20-12345678-9" t={t} fs={fs} maxLength={FIELD_LIMITS.CUIT} />
          <Input label="Dirección" value={form.direccion} onChange={v => set("direccion", v)} placeholder="Calle Falsa 123, Ciudad" t={t} fs={fs} maxLength={FIELD_LIMITS.DIRECCION} />
          <Input label="Teléfono / WhatsApp" value={form.tel} onChange={v => set("tel", v)} placeholder="+54 9 11 1234-5678" t={t} fs={fs} maxLength={FIELD_LIMITS.TEL} />
        </div>

        {/* Redes sociales */}
        <div style={{ background: t.card, borderRadius: 18, border: `2px solid ${t.cardBorder}`, padding: 18, marginBottom: 16 }}>
          <div style={{ fontSize: fs * 0.8, fontWeight: 900, letterSpacing: 1, color: t.lavender, marginBottom: 14, textTransform: "uppercase" }}>
            📱 Redes sociales
          </div>
          <Input label="📷 Instagram (sin @)" value={form.instagram} onChange={v => set("instagram", v)} placeholder="tu_negocio" t={t} fs={fs} maxLength={FIELD_LIMITS.SOCIAL} />
          <Input label="👤 Facebook" value={form.facebook} onChange={v => set("facebook", v)} placeholder="tu.negocio" t={t} fs={fs} maxLength={FIELD_LIMITS.SOCIAL} />
        </div>

        {/* Medios de pago */}
        <div style={{ background: t.card, borderRadius: 18, border: `2px solid ${t.cardBorder}`, padding: 18, marginBottom: 24 }}>
          <div style={{ fontSize: fs * 0.8, fontWeight: 900, letterSpacing: 1, color: t.lavender, marginBottom: 14, textTransform: "uppercase" }}>
            💳 Medios de pago
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
            {PAYMENT_METHODS.map(p => (
              <Tag key={p} active={form.pagos.includes(p)} onClick={() => togglePago(p)} t={t} fs={fs}>{p}</Tag>
            ))}
          </div>
          <Input label="Alias / CBU (transferencia)" value={form.alias} onChange={v => set("alias", v)} placeholder="tu.alias.mp" t={t} fs={fs} maxLength={FIELD_LIMITS.ALIAS} />
        </div>

        {/* Actions */}
        <Btn t={t} fs={fs} onClick={handleAccept} style={{ width: "100%", padding: "14px 20px", fontSize: fs * 1.07, borderRadius: 16, marginBottom: 12 }}>
          ✓ Aceptar y comenzar
        </Btn>
        <Btn t={t} fs={fs} variant="ghost" onClick={handleSkip} style={{ width: "100%", padding: "12px 20px", borderRadius: 16 }}>
          Completar luego
        </Btn>
      </div>
    </div>
  );
}

// ─── Onboarding router ────────────────────────────────────────────────────────
export function Onboarding({ t, fs }) {
  const { state } = useApp();
  const { step } = state.onboarding;

  if (step === ONBOARDING_STEPS.WELCOME) return <WelcomeScreen t={t} fs={fs} />;
  if (step === ONBOARDING_STEPS.NEGOCIO) return <NegocioSetupScreen t={t} fs={fs} />;
  return null;
}
