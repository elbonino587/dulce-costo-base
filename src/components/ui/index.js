import React from "react";

// ─── Error message ────────────────────────────────────────────────────────────
export function ErrorMsg({ msg, t }) {
  if (!msg) return null;
  return (
    <div style={{ fontSize: 11, color: t.danger, marginTop: -6, marginBottom: 6, fontWeight: 700 }}>
      {msg}
    </div>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
export function Input({ label, value, onChange, type = "text", placeholder, t, fs, error, maxLength, style }) {
  return (
    <div style={{ marginBottom: error ? 4 : 10 }}>
      {label && (
        <div style={{ fontSize: (fs || 14) * 0.73, fontWeight: 800, letterSpacing: 1, color: t.textLight, marginBottom: 4, textTransform: "uppercase" }}>
          {label}
        </div>
      )}
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        style={{
          width: "100%", boxSizing: "border-box", padding: "10px 13px",
          borderRadius: 12, border: `2px solid ${error ? t.danger : t.cardBorder}`,
          background: t.inputBg, color: t.text, fontSize: fs || 14,
          outline: "none", fontFamily: "inherit", ...style,
        }}
      />
    </div>
  );
}

// ─── Textarea ─────────────────────────────────────────────────────────────────
export function Textarea({ label, value, onChange, placeholder, rows = 4, t, fs, maxLength }) {
  return (
    <div style={{ marginBottom: 10 }}>
      {label && (
        <div style={{ fontSize: (fs || 14) * 0.73, fontWeight: 800, letterSpacing: 1, color: t.textLight, marginBottom: 4, textTransform: "uppercase" }}>
          {label}
        </div>
      )}
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        style={{
          width: "100%", boxSizing: "border-box", padding: "10px 13px",
          borderRadius: 12, border: `2px solid ${t.cardBorder}`,
          background: t.inputBg, color: t.text, fontSize: fs || 14,
          fontFamily: "inherit", resize: "vertical", outline: "none",
        }}
      />
    </div>
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────
export function Select({ label, value, onChange, options, t, fs, error }) {
  return (
    <div style={{ marginBottom: error ? 4 : 10 }}>
      {label && (
        <div style={{ fontSize: (fs || 14) * 0.73, fontWeight: 800, letterSpacing: 1, color: t.textLight, marginBottom: 4, textTransform: "uppercase" }}>
          {label}
        </div>
      )}
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          width: "100%", padding: "10px 13px", borderRadius: 12,
          border: `2px solid ${error ? t.danger : t.cardBorder}`,
          background: t.inputBg, color: t.text, fontSize: fs || 14,
          fontFamily: "inherit", outline: "none",
        }}
      >
        {options.map(o => (
          <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
        ))}
      </select>
    </div>
  );
}

// ─── Button ───────────────────────────────────────────────────────────────────
const VARIANTS = {
  primary:   t => ({ background: t.accent,        color: "#fff",       boxShadow: `0 3px 10px ${t.shadow}` }),
  lavender:  t => ({ background: t.lavender,      color: "#fff",       boxShadow: `0 3px 10px ${t.shadow}` }),
  secondary: t => ({ background: t.accentSoft,    color: t.accentDark }),
  danger:    t => ({ background: "#fde8e8",        color: t.danger }),
  ghost:     t => ({ background: "transparent",   color: t.textMid,    border: `2px solid ${t.cardBorder}` }),
  success:   t => ({ background: "#e8f8ee",        color: t.success }),
};

export function Btn({ children, onClick, variant = "primary", small, t, style, fs, disabled, type = "button" }) {
  const base = {
    padding:    small ? "7px 14px" : "11px 20px",
    borderRadius: 12,
    border:     "none",
    cursor:     disabled ? "not-allowed" : "pointer",
    fontFamily: "inherit",
    fontWeight: 800,
    fontSize:   small ? Math.max(11, (fs || 14) * 0.85) : (fs || 14),
    transition: "all .18s",
    opacity:    disabled ? 0.6 : 1,
    ...style,
  };
  return (
    <button type={type} onClick={disabled ? undefined : onClick} style={{ ...base, ...(VARIANTS[variant]?.(t) ?? {}) }}>
      {children}
    </button>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, t, style, onClick }) {
  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? e => e.key === "Enter" && onClick() : undefined}
      style={{
        background:   t.card,
        borderRadius: 20,
        border:       `2px solid ${t.cardBorder}`,
        boxShadow:    `0 3px 16px ${t.shadow}`,
        padding:      18,
        marginBottom: 14,
        cursor:       onClick ? "pointer" : "default",
        transition:   "transform .15s, box-shadow .15s",
        ...style,
      }}
      onMouseEnter={onClick ? e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = `0 8px 24px ${t.shadow}`; } : undefined}
      onMouseLeave={onClick ? e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = `0 3px 16px ${t.shadow}`; } : undefined}
    >
      {children}
    </div>
  );
}

// ─── Modal (bottom sheet) ─────────────────────────────────────────────────────
export function Modal({ children, t, onClose, title, fs }) {
  // Trap focus on mount
  React.useEffect(() => {
    const prev = document.activeElement;
    return () => prev?.focus?.();
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(60,10,20,.45)",
        zIndex: 1000, display: "flex",
        alignItems: "flex-end", justifyContent: "center",
        backdropFilter: "blur(5px)",
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background:   t.card,
          borderRadius: "24px 24px 0 0",
          padding:      "22px 20px 36px",
          width:        "100%",
          maxWidth:     480,
          maxHeight:    "90vh",
          overflowY:    "auto",
          boxShadow:    `0 -8px 40px ${t.shadow}`,
          animation:    "slideUp .25s ease",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: (fs || 15) * 1.15, fontWeight: 900, color: t.text }}>
            {title}
          </div>
          <button
            aria-label="Cerrar"
            onClick={onClose}
            style={{ background: t.accentSoft, border: "none", borderRadius: 10, width: 32, height: 32, fontSize: 16, color: t.accentDark, cursor: "pointer" }}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Section divider ─────────────────────────────────────────────────────────
export function SectionLabel({ children, t, fs }) {
  return (
    <div style={{ fontSize: (fs || 14) * 0.78, fontWeight: 800, letterSpacing: 1, color: t.textLight, margin: "14px 0 8px", textTransform: "uppercase" }}>
      {children}
    </div>
  );
}

// ─── Tag/chip ─────────────────────────────────────────────────────────────────
export function Tag({ children, active, onClick, t, fs }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "7px 12px", borderRadius: 10,
        border: `2px solid ${active ? t.lavender : t.cardBorder}`,
        background: active ? t.lavenderSoft : "transparent",
        color: active ? t.lavenderDark : t.textMid,
        fontWeight: 700, fontSize: (fs || 14) * 0.87,
        cursor: "pointer", fontFamily: "inherit",
      }}
    >
      {active ? "✓ " : ""}{children}
    </button>
  );
}

// ─── Toggle switch ────────────────────────────────────────────────────────────
export function Toggle({ value, onChange, label, t, fs }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
      <span style={{ fontSize: fs || 14, color: t.textMid, flex: 1 }}>{label}</span>
      <div
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        style={{ width: 46, height: 26, borderRadius: 13, background: value ? t.accent : t.cardBorder, position: "relative", cursor: "pointer", transition: "background .2s" }}
      >
        <div style={{ width: 20, height: 20, borderRadius: 10, background: "#fff", position: "absolute", top: 3, left: value ? 23 : 3, transition: "left .2s", boxShadow: "0 1px 4px rgba(0,0,0,.2)" }} />
      </div>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
export function EmptyState({ icon, message, t, fs }) {
  return (
    <div style={{ textAlign: "center", color: t.textLight, padding: "40px 20px", fontSize: fs || 14 }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
      {message}
    </div>
  );
}
