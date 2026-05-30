import { useState, useReducer, useEffect, useCallback, useRef, createContext, useContext } from "react";

// ══ CONSTANTS ══════════════════════════════════════════════════════════════════
const STORAGE_KEYS = { INSUMOS:"dc_insumos_v1", RECETAS:"dc_recetas_v1", NEGOCIO:"dc_negocio_v1", SETTINGS:"dc_settings_v1", ONBOARDING:"dc_onboarding_v1", COMPROBANTES:"dc_comprobantes_v1" };
const UNITS = ["g","kg","ml","l","u"];
const UNIT_TO_BASE = { g:1, kg:1000, ml:1, l:1000, u:1 };
const UNIT_BASE_LABEL = { g:"g", kg:"g", ml:"ml", l:"ml", u:"u" };
const PAYMENT_METHODS = ["Efectivo","Transferencia","Mercado Pago","Tarjeta débito","Tarjeta crédito","Rapipago","Otro"];
const FONT_SIZES = [{value:13,label:"Pequeño"},{value:15,label:"Normal"},{value:17,label:"Grande"}];
const FL = { NOMBRE:80, DESCRIPCION:200, PROCEDIMIENTO:3000, NOTAS:500, ALIAS:60, CUIT:20, TEL:30, SOCIAL:60, DIRECCION:120, MAX_EXTRAS:20 };
const OB = { WELCOME:"welcome", NEGOCIO:"negocio", DONE:"done" };
const PIE_COLORS = ["#f4a0b0","#c9a8e0","#f4c490","#90c8b0","#a0b4f4","#f4a0c8"];

// ══ RESPONSIVE ════════════════════════════════════════════════════════════════
function useWindowWidth(){ const [w,setW]=useState(window.innerWidth); useEffect(()=>{ const h=()=>setW(window.innerWidth); window.addEventListener("resize",h); return()=>window.removeEventListener("resize",h); },[]); return w; }
const isDesktop = w => w >= 768;

// ══ THEME ═════════════════════════════════════════════════════════════════════
const THEMES = {
  rosado: {
    bg:"#fdf0ec", card:"#fff8f5", cardBorder:"#f2d5cc", accent:"#f4a0b0", accentSoft:"#fde8ee", accentDark:"#d4607a", lavender:"#c9a8e0", lavenderSoft:"#f0e8f8", lavenderDark:"#8a5cb0", text:"#3d2020", textMid:"#8a5060", textLight:"#c09090", danger:"#e07070", success:"#7ab888", shadow:"rgba(200,100,120,0.13)", inputBg:"#fff4f7", headerBg:"rgba(253,240,236,0.92)", night:false,
  },
  beige: {
    bg:"#f5f0e8", card:"#fdf8f0", cardBorder:"#e0d4bc", accent:"#b8956a", accentSoft:"#f0e8d8", accentDark:"#8a6030", lavender:"#a89870", lavenderSoft:"#ede8dc", lavenderDark:"#6a5030", text:"#2e2010", textMid:"#7a6040", textLight:"#b09870", danger:"#c07060", success:"#7a9868", shadow:"rgba(120,80,30,0.12)", inputBg:"#faf5ec", headerBg:"rgba(245,240,232,0.92)", night:false,
  },
  marron: {
    bg:"#f0e8e0", card:"#faf4ec", cardBorder:"#d4c0a8", accent:"#9a6848", accentSoft:"#ecddd0", accentDark:"#6a4028", lavender:"#c4a888", lavenderSoft:"#ede0d4", lavenderDark:"#7a5038", text:"#281808", textMid:"#6a4830", textLight:"#a88060", danger:"#c06050", success:"#6a9858", shadow:"rgba(100,60,20,0.13)", inputBg:"#f5ede4", headerBg:"rgba(240,232,224,0.92)", night:false,
  },
  noche_rosado: {
    bg:"#2e1e22", card:"#3d2730", cardBorder:"#5a3840", accent:"#f4a0b0", accentSoft:"#4a2835", accentDark:"#f8c0cc", lavender:"#c9a8e0", lavenderSoft:"#3a2845", lavenderDark:"#d8b8f0", text:"#fce8ec", textMid:"#e0b0bc", textLight:"#b08090", danger:"#f09090", success:"#90c8a0", shadow:"rgba(0,0,0,0.28)", inputBg:"#352028", headerBg:"rgba(46,30,34,0.92)", night:true,
  },
  noche_beige: {
    bg:"#1e1a14", card:"#2a2418", cardBorder:"#4a4030", accent:"#c8a870", accentSoft:"#352e20", accentDark:"#e8c890", lavender:"#a89870", lavenderSoft:"#302a1e", lavenderDark:"#c8b890", text:"#f0e8d8", textMid:"#c8b898", textLight:"#907858", danger:"#d08060", success:"#80a870", shadow:"rgba(0,0,0,0.32)", inputBg:"#252018", headerBg:"rgba(30,26,20,0.92)", night:true,
  },
};

const LIGHT = THEMES.rosado;
const DARK  = THEMES.noche_rosado;

const THEME_OPTIONS = [
  { id:"rosado",       label:"🌸 Rosado",       preview:"#f4a0b0" },
  { id:"beige",        label:"🌾 Beige",         preview:"#b8956a" },
  { id:"marron",       label:"🍂 Marrón suave",  preview:"#9a6848" },
  { id:"noche_rosado", label:"🌙 Noche rosado",  preview:"#3d2730" },
  { id:"noche_beige",  label:"🌙 Noche beige",   preview:"#2a2418" },
];

const getTheme = (themeId) => THEMES[themeId] || THEMES.rosado;

// ══ STORAGE ══════════════════════════════════════════════════════════════════
function sGet(key,fb=null){ try{ const r=localStorage.getItem(key); return r===null?fb:JSON.parse(r); }catch{ return fb; } }
function sSet(key,val){ try{ localStorage.setItem(key,JSON.stringify(val)); }catch{} }

// ══ SANITIZERS ═══════════════════════════════════════════════════════════════
const strip = s => String(s).replace(/<[^>]*>/g,"").replace(/javascript:/gi,"").replace(/on\w+\s*=/gi,"").trim();
const lim   = (s,n) => strip(s).slice(0,n);
const sNum  = (v,{min=0,max=9999999,dec=4}={}) => { const n=parseFloat(String(v).replace(/[^0-9.-]/g,"")); if(!isFinite(n))return NaN; return parseFloat(Math.min(Math.max(n,min),max).toFixed(dec)); };
const isImgURL = u => u&&typeof u==="string"&&/^data:image\/(png|jpeg|jpg|webp|gif);base64,/.test(u);
function sanInsumo(r){ return { id:Number(r.id)||Date.now(), nombre:lim(r.nombre||"",FL.NOMBRE), precio:sNum(r.precio,{dec:2}), cantidad:sNum(r.cantidad,{min:0.0001,dec:4}), unidad:UNITS.includes(r.unidad)?r.unidad:"g", costo:sNum(r.costo,{dec:6}), creadoEn:r.creadoEn||new Date().toISOString() }; }
function sanIng(i){ return { id:Number(i.id)||Date.now(), manual:Boolean(i.manual), insumoId:i.manual?null:(Number(i.insumoId)||null), nombre:i.manual?lim(i.nombre||"",FL.NOMBRE):"", cantidad:sNum(i.cantidad,{dec:4}), unidad:UNITS.includes(i.unidad)?i.unidad:"g", costo:i.manual?sNum(i.costo,{dec:2}):0 }; }
function sanReceta(r){ return { id:Number(r.id)||Date.now(), nombre:lim(r.nombre||"",FL.NOMBRE), procedimiento:lim(r.procedimiento||"",FL.PROCEDIMIENTO), diametro:lim(r.diametro||"",20), costo:sNum(r.costo,{dec:2}), precioVenta:sNum(r.precioVenta||0,{dec:2}), imagen:isImgURL(r.imagen)?r.imagen:null, ingredientes:Array.isArray(r.ingredientes)?r.ingredientes.slice(0,100).map(sanIng):[], creadoEn:r.creadoEn||new Date().toISOString() }; }
function sanNegocio(r){ return { nombre:lim(r.nombre||"",FL.NOMBRE), cuit:lim(r.cuit||"",FL.CUIT).replace(/[^0-9\-]/g,""), direccion:lim(r.direccion||"",FL.DIRECCION), tel:lim(r.tel||"",FL.TEL).replace(/[^0-9+\s\-()]/g,""), instagram:lim(r.instagram||"",FL.SOCIAL).replace(/[^a-zA-Z0-9._]/g,""), facebook:lim(r.facebook||"",FL.SOCIAL), pagos:Array.isArray(r.pagos)?r.pagos.filter(p=>typeof p==="string").slice(0,10):[], alias:lim(r.alias||"",FL.ALIAS).replace(/[^a-zA-Z0-9._-]/g,""), logo:isImgURL(r.logo)?r.logo:null }; }
function sanComp(r){ return { id:Number(r.id)||Date.now(), numero:Math.max(1,parseInt(r.numero)||1), cliente:lim(r.cliente||"",FL.NOMBRE), clienteDireccion:lim(r.clienteDireccion||"",FL.DIRECCION), clienteLocalidad:lim(r.clienteLocalidad||"",FL.NOMBRE), clienteTel:lim(r.clienteTel||"",FL.TEL), clienteCuit:lim(r.clienteCuit||"",FL.CUIT), notas:lim(r.notas||"",FL.NOTAS), metodoPago:lim(r.metodoPago||"",30), total:sNum(r.total,{dec:2}), fecha:lim(r.fecha||"",20), incluyeEnVentas:Boolean(r.incluyeEnVentas!==false), items:Array.isArray(r.items)?r.items.slice(0,50).map(i=>({id:Number(i.id)||Date.now(),desc:lim(i.desc||"",FL.DESCRIPCION),qty:Math.max(1,parseInt(i.qty)||1),precio:sNum(i.precio,{dec:2})})):[], creadoEn:r.creadoEn||new Date().toISOString() }; }
// ══ VALIDATORS ═══════════════════════════════════════════════════════════════
function valInsumo({nombre,precio,cantidad,unidad}){ const e={}; if(!nombre||nombre.trim().length<2)e.nombre="Mínimo 2 caracteres."; const p=parseFloat(precio); if(!precio||isNaN(p)||p<=0)e.precio="Precio inválido."; const c=parseFloat(cantidad); if(!cantidad||isNaN(c)||c<=0)e.cantidad="Cantidad inválida."; if(!UNITS.includes(unidad))e.unidad="Unidad inválida."; return e; }
function valReceta({nombre}){ const e={}; if(!nombre||nombre.trim().length<2)e.nombre="Mínimo 2 caracteres."; return e; }
function valNegocio({nombre}){ const e={}; if(!nombre||nombre.trim().length<2)e.nombre="Mínimo 2 caracteres."; return e; }
function valComp({cliente,items}){ const e={}; if(!cliente||cliente.trim().length<2)e.cliente="Mínimo 2 caracteres."; if(!items||items.length===0)e.items="Agregá al menos un ítem."; return e; }
function valItem({desc,qty,precio}){ const e={}; if(!desc||!desc.trim())e.desc="Requerido."; if(isNaN(parseInt(qty))||parseInt(qty)<1)e.qty="Inválido."; if(isNaN(parseFloat(precio))||parseFloat(precio)<=0)e.precio="Inválido."; return e; }
const isOk = e => Object.keys(e).length===0;

// ══ CALCULATIONS ══════════════════════════════════════════════════════════════
const costPerBase = (p,c,u) => { const b=UNIT_TO_BASE[u]??1; return c>0&&b>0?p/(c*b):0; };
const baseLabel   = u => UNIT_BASE_LABEL[u]??u;
const ingCost     = (ing,insumos) => { if(ing.manual)return parseFloat(ing.costo)||0; const ins=insumos.find(i=>i.id===ing.insumoId); return ins?ins.costo*(parseFloat(ing.cantidad)||0)*(UNIT_TO_BASE[ing.unidad]??1):0; };
const recipeCost  = (ings,insumos) => ings.reduce((s,i)=>s+ingCost(i,insumos),0);
const r2          = n => Math.round((n+Number.EPSILON)*100)/100;
const fmtC        = n => isFinite(n)?n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,"."):"0.00";
const fmtDate     = () => new Date().toLocaleDateString("es-AR");
const monthKey    = d => { try{ const p=d.split("/"); return p[2]+"-"+p[1].padStart(2,"0"); }catch{ return ""; } };

// ══ CONTEXT ═══════════════════════════════════════════════════════════════════
const Ctx = createContext(null);
const A = { OB_NEXT:"OB_NEXT", OB_COMPLETE:"OB_COMPLETE", INS_ADD:"INS_ADD", INS_UPD:"INS_UPD", INS_DEL:"INS_DEL", REC_ADD:"REC_ADD", REC_UPD:"REC_UPD", REC_DEL:"REC_DEL", COM_ADD:"COM_ADD", COM_DEL:"COM_DEL", NEG_SET:"NEG_SET", SET_UPD:"SET_UPD" };
const initState = () => ({ onboarding:sGet(STORAGE_KEYS.ONBOARDING,{step:OB.WELCOME,completed:false}), insumos:sGet(STORAGE_KEYS.INSUMOS,[]), recetas:sGet(STORAGE_KEYS.RECETAS,[]), comprobantes:sGet(STORAGE_KEYS.COMPROBANTES,[]), negocio:sGet(STORAGE_KEYS.NEGOCIO,{nombre:"",cuit:"",direccion:"",tel:"",instagram:"",facebook:"",pagos:[],alias:"",logo:null}), settings:sGet(STORAGE_KEYS.SETTINGS,{fontSize:15,nightMode:false,themeId:'rosado'}) });
function reducer(s,{type,payload}){
  switch(type){
    case A.OB_NEXT:     return {...s,onboarding:{...s.onboarding,step:payload}};
    case A.OB_COMPLETE: return {...s,onboarding:{step:OB.DONE,completed:true}};
    case A.INS_ADD:     return {...s,insumos:[...s.insumos,sanInsumo(payload)]};
    case A.INS_UPD:     return {...s,insumos:s.insumos.map(x=>x.id===payload.id?sanInsumo(payload):x)};
    case A.INS_DEL:     return {...s,insumos:s.insumos.filter(x=>x.id!==payload)};
    case A.REC_ADD:     return {...s,recetas:[...s.recetas,sanReceta(payload)]};
    case A.REC_UPD:     return {...s,recetas:s.recetas.map(x=>x.id===payload.id?sanReceta(payload):x)};
    case A.REC_DEL:     return {...s,recetas:s.recetas.filter(x=>x.id!==payload)};
    case A.COM_ADD: {
      const c=sanComp(payload);
      return {...s,comprobantes:[...s.comprobantes,c]};
    }
    case A.COM_DEL:     return {...s,comprobantes:s.comprobantes.filter(x=>x.id!==payload),ventas:s.ventas.filter(v=>v.remitoId!==payload)};
    case A.NEG_SET:     return {...s,negocio:sanNegocio(payload)};
    case A.SET_UPD:     return {...s,settings:{...s.settings,...payload}};
    default: return s;
  }
}
function AppProvider({children}){
  const [state,dispatch]=useReducer(reducer,null,initState);
  const send=useCallback((type,payload)=>dispatch({type,payload}),[]);
  useEffect(()=>{ sSet(STORAGE_KEYS.INSUMOS,state.insumos); sSet(STORAGE_KEYS.RECETAS,state.recetas); sSet(STORAGE_KEYS.COMPROBANTES,state.comprobantes); sSet(STORAGE_KEYS.NEGOCIO,state.negocio); sSet(STORAGE_KEYS.SETTINGS,state.settings); sSet(STORAGE_KEYS.ONBOARDING,state.onboarding); },[state]);
  return <Ctx.Provider value={{state,send}}>{children}</Ctx.Provider>;
}
const useApp=()=>useContext(Ctx);

// ══ UI PRIMITIVES ═════════════════════════════════════════════════════════════
const ErrMsg=({m,t})=>m?<div style={{fontSize:11,color:t.danger,marginTop:-6,marginBottom:6,fontWeight:700}}>{m}</div>:null;
function Inp({label,value,onChange,type="text",placeholder,t,fs,error,maxLength,style}){
  return <div style={{marginBottom:error?4:10}}>
    {label&&<div style={{fontSize:(fs||14)*.73,fontWeight:800,letterSpacing:1,color:t.textLight,marginBottom:4,textTransform:"uppercase"}}>{label}</div>}
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} style={{width:"100%",boxSizing:"border-box",padding:"10px 13px",borderRadius:12,border:`2px solid ${error?t.danger:t.cardBorder}`,background:t.inputBg,color:t.text,fontSize:fs||14,outline:"none",fontFamily:"inherit",...style}}/>
  </div>;
}
function TxtArea({label,value,onChange,placeholder,rows=4,t,fs,maxLength}){
  return <div style={{marginBottom:10}}>
    {label&&<div style={{fontSize:(fs||14)*.73,fontWeight:800,letterSpacing:1,color:t.textLight,marginBottom:4,textTransform:"uppercase"}}>{label}</div>}
    <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows} maxLength={maxLength} style={{width:"100%",boxSizing:"border-box",padding:"10px 13px",borderRadius:12,border:`2px solid ${t.cardBorder}`,background:t.inputBg,color:t.text,fontSize:fs||14,fontFamily:"inherit",resize:"vertical",outline:"none"}}/>
  </div>;
}
function Sel({label,value,onChange,options,t,fs}){
  return <div style={{marginBottom:10}}>
    {label&&<div style={{fontSize:(fs||14)*.73,fontWeight:800,letterSpacing:1,color:t.textLight,marginBottom:4,textTransform:"uppercase"}}>{label}</div>}
    <select value={value} onChange={e=>onChange(e.target.value)} style={{width:"100%",padding:"10px 13px",borderRadius:12,border:`2px solid ${t.cardBorder}`,background:t.inputBg,color:t.text,fontSize:fs||14,fontFamily:"inherit",outline:"none"}}>
      {options.map(o=><option key={o.value??o} value={o.value??o}>{o.label??o}</option>)}
    </select>
  </div>;
}
const BVARS={primary:t=>({background:t.accent,color:"#fff",boxShadow:`0 3px 10px ${t.shadow}`}),lavender:t=>({background:t.lavender,color:"#fff",boxShadow:`0 3px 10px ${t.shadow}`}),secondary:t=>({background:t.accentSoft,color:t.accentDark}),danger:t=>({background:"#fde8e8",color:t.danger}),ghost:t=>({background:"transparent",color:t.textMid,border:`2px solid ${t.cardBorder}`}),success:t=>({background:"#e8f8ee",color:t.success})};
function Btn({children,onClick,variant="primary",small,t,style,fs,disabled}){
  return <button onClick={disabled?undefined:onClick} style={{padding:small?"7px 14px":"11px 20px",borderRadius:12,border:"none",cursor:disabled?"not-allowed":"pointer",fontFamily:"inherit",fontWeight:800,fontSize:small?Math.max(11,(fs||14)*.85):(fs||14),transition:"all .18s",opacity:disabled?.6:1,...BVARS[variant]?.(t),...style}}>{children}</button>;
}
function Card({children,t,style,onClick}){
  return <div onClick={onClick} role={onClick?"button":undefined} tabIndex={onClick?0:undefined}
    style={{background:t.card,borderRadius:20,border:`2px solid ${t.cardBorder}`,boxShadow:`0 3px 16px ${t.shadow}`,padding:18,marginBottom:14,cursor:onClick?"pointer":"default",transition:"transform .15s,box-shadow .15s",...style}}
    onMouseEnter={onClick?e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=`0 8px 24px ${t.shadow}`;}:undefined}
    onMouseLeave={onClick?e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow=`0 3px 16px ${t.shadow}`;}:undefined}>
    {children}
  </div>;
}
function Modal({children,t,onClose,title,fs}){
  return <div role="dialog" aria-modal="true" style={{position:"fixed",inset:0,background:"rgba(60,10,20,.45)",zIndex:1000,display:"flex",alignItems:"flex-end",justifyContent:"center",backdropFilter:"blur(5px)"}} onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} style={{background:t.card,borderRadius:"24px 24px 0 0",padding:"22px 20px 36px",width:"100%",maxWidth:520,maxHeight:"90vh",overflowY:"auto",boxShadow:`0 -8px 40px ${t.shadow}`,animation:"slideUp .25s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <div style={{fontFamily:"'Nunito',sans-serif",fontSize:(fs||15)*1.15,fontWeight:900,color:t.text}}>{title}</div>
        <button onClick={onClose} style={{background:t.accentSoft,border:"none",borderRadius:10,width:32,height:32,fontSize:16,color:t.accentDark,cursor:"pointer"}}>✕</button>
      </div>
      {children}
    </div>
  </div>;
}
function Toggle({value,onChange,label,t,fs}){
  return <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
    <span style={{fontSize:fs||14,color:t.textMid,flex:1}}>{label}</span>
    <div onClick={()=>onChange(!value)} style={{width:46,height:26,borderRadius:13,background:value?t.accent:t.cardBorder,position:"relative",cursor:"pointer",transition:"background .2s"}}>
      <div style={{width:20,height:20,borderRadius:10,background:"#fff",position:"absolute",top:3,left:value?23:3,transition:"left .2s",boxShadow:"0 1px 4px rgba(0,0,0,.2)"}}/>
    </div>
  </div>;
}
function Tag({children,active,onClick,t,fs}){
  return <button onClick={onClick} style={{padding:"7px 12px",borderRadius:10,border:`2px solid ${active?t.lavender:t.cardBorder}`,background:active?t.lavenderSoft:"transparent",color:active?t.lavenderDark:t.textMid,fontWeight:700,fontSize:(fs||14)*.87,cursor:"pointer",fontFamily:"inherit"}}>
    {active?"✓ ":""}{children}
  </button>;
}
const Empty=({icon,msg,t,fs})=><div style={{textAlign:"center",color:t.textLight,padding:"40px 20px",fontSize:fs||14}}><div style={{fontSize:40,marginBottom:12}}>{icon}</div>{msg}</div>;

// ══ ICONS ════════════════════════════════════════════════════════════════════
function IcoInsumos({size=80}){return <svg width={size} height={size} viewBox="0 0 80 80" fill="none"><path d="M18 45 Q18 38 40 38 Q62 38 62 45 L62 58 Q62 68 40 68 Q18 68 18 58Z" fill="#f0e2c0"/><ellipse cx="40" cy="45" rx="22" ry="7" fill="#e8d8b8"/><path d="M28 38 Q28 30 40 30 Q52 30 52 38" fill="#d4b890" stroke="#d4b890" strokeWidth="2"/><path d="M25 50 Q40 47 55 50" stroke="#c4a870" strokeWidth="1.5" strokeDasharray="3,3" fill="none"/><rect x="28" y="52" width="24" height="10" rx="3" fill="#f8f0dc" stroke="#d4b890" strokeWidth="1"/><text x="40" y="59.5" textAnchor="middle" fontSize="5.5" fill="#8a6030" fontWeight="800">HARINA</text><rect x="50" y="22" width="7" height="18" rx="3.5" fill="#c8883a" transform="rotate(20 53 31)"/><ellipse cx="53" cy="23" rx="5" ry="3.5" fill="#d49848" transform="rotate(20 53 23)"/><ellipse cx="22" cy="60" rx="10" ry="6" fill="#f0c0c0"/><path d="M12 57 Q12 50 22 50 Q32 50 32 57" fill="#f8d0d0"/><ellipse cx="22" cy="50" rx="10" ry="3.5" fill="#ffe0e0"/></svg>;}
function IcoRecetas({size=80}){return <svg width={size} height={size} viewBox="0 0 80 80" fill="none"><rect x="16" y="12" width="46" height="58" rx="6" fill="#fff4ea"/>{[18,26,34,42,50,58,66].map((y,i)=><ellipse key={i} cx="18" cy={y} rx="4" ry="3" fill="#c08850"/>)}<path d="M52 12 L52 30 L47 26 L42 30 L42 12Z" fill="#f4a0b0"/><rect x="26" y="40" width="26" height="10" rx="4" fill="#f8c8d0"/><rect x="28" y="33" width="22" height="9" rx="3" fill="#fce0b0"/><line x1="26" y1="54" x2="52" y2="54" stroke="#e8c8b0" strokeWidth="1.5" strokeLinecap="round"/><line x1="26" y1="59" x2="46" y2="59" stroke="#e8c8b0" strokeWidth="1.5" strokeLinecap="round"/><line x1="56" y1="26" x2="64" y2="50" stroke="#f4a0b0" strokeWidth="2.5" strokeLinecap="round"/><ellipse cx="57" cy="24" rx="5" ry="7" fill="none" stroke="#f4a0b0" strokeWidth="2"/><text x="28" y="27" fontSize="8" fill="#f4a0b0">♥</text></svg>;}
function IcoCalc({size=80}){return <svg width={size} height={size} viewBox="0 0 80 80" fill="none"><rect x="16" y="12" width="48" height="58" rx="12" fill="#e8d0f8"/><rect x="22" y="18" width="36" height="14" rx="5" fill="#c8d8a0"/><text x="51" y="29" textAnchor="end" fontSize="8" fill="#506030" fontFamily="monospace" fontWeight="bold">123.45</text><text x="26" y="29" fontSize="8" fill="#8a6030">♥</text>{["C","%","÷"].map((l,i)=><g key={l}><rect x={22+i*13} y="36" width="11" height="9" rx="3" fill="#f4a0b0"/><text x={27.5+i*13} y="43" textAnchor="middle" fontSize="6" fill="white" fontWeight="bold">{l}</text></g>)}<rect x="61" y="36" width="11" height="9" rx="3" fill="#c9a8e0"/><text x="66.5" y="43" textAnchor="middle" fontSize="6" fill="white" fontWeight="bold">×</text>{["7","8","9"].map((l,i)=><g key={l}><rect x={22+i*13} y="48" width="11" height="9" rx="3" fill="#f8f0e8"/><text x={27.5+i*13} y="55" textAnchor="middle" fontSize="7" fill="#8a5060" fontWeight="bold">{l}</text></g>)}<rect x="61" y="48" width="11" height="9" rx="3" fill="#c9a8e0"/><text x="66.5" y="55" textAnchor="middle" fontSize="6" fill="white" fontWeight="bold">–</text>{["4","5","6"].map((l,i)=><g key={l}><rect x={22+i*13} y="60" width="11" height="9" rx="3" fill="#f8f0e8"/><text x={27.5+i*13} y="67" textAnchor="middle" fontSize="7" fill="#8a5060" fontWeight="bold">{l}</text></g>)}<rect x="61" y="60" width="11" height="9" rx="3" fill="#f4a0b0"/><text x="66.5" y="67" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">+</text></svg>;}
function IcoFact({size=80}){return <svg width={size} height={size} viewBox="0 0 80 80" fill="none"><rect x="16" y="12" width="36" height="48" rx="4" fill="#fff4f0"/><path d="M16 56 Q20 60 24 56 Q28 60 32 56 Q36 60 40 56 Q44 60 48 56 L48 60 Q44 64 40 60 Q36 64 32 60 Q28 64 24 60 Q20 64 16 60Z" fill="#f8e8d8"/><line x1="22" y1="22" x2="44" y2="22" stroke="#f4a0b0" strokeWidth="2" strokeLinecap="round"/><line x1="22" y1="28" x2="44" y2="28" stroke="#e8d0c0" strokeWidth="1.5" strokeLinecap="round"/><line x1="22" y1="33" x2="40" y2="33" stroke="#e8d0c0" strokeWidth="1.5" strokeLinecap="round"/><line x1="22" y1="38" x2="44" y2="38" stroke="#e8d0c0" strokeWidth="1.5" strokeLinecap="round"/><line x1="22" y1="43" x2="38" y2="43" stroke="#e8d0c0" strokeWidth="1.5" strokeLinecap="round"/><line x1="22" y1="49" x2="44" y2="49" stroke="#c9a8e0" strokeWidth="2" strokeLinecap="round"/><circle cx="58" cy="28" r="14" fill="#f4a0b0"/><circle cx="58" cy="28" r="11" fill="#ffc0d0"/><text x="58" y="33" textAnchor="middle" fontSize="14" fill="white">✓</text></svg>;}
function Logo({height=32}){
  const w=height*4.2;
  return <svg width={w} height={height} viewBox="0 0 210 48" fill="none">
    <text x="4" y="36" fontSize="30" fontFamily="'Nunito',sans-serif" fontWeight="900" fill="#f4a0b0" stroke="#e87090" strokeWidth="1.5">Dulce</text>
    <text x="108" y="36" fontSize="30" fontFamily="'Nunito',sans-serif" fontWeight="900" fill="#c9a8e0" stroke="#a878c8" strokeWidth="1.5">Costo</text>
    <text x="106" y="14" fontSize="10" fill="#f4a0b0" textAnchor="middle">♥</text>
  </svg>;
}


// ══ ONBOARDING ════════════════════════════════════════════════════════════════
function Welcome({t,fs}){
  const {send}=useApp();
  return <div style={{minHeight:"100vh",background:t.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"40px 28px",textAlign:"center",animation:"fadeIn .5s ease"}}>
    <div style={{position:"fixed",top:-60,right:-60,width:200,height:200,borderRadius:"50%",background:t.accent,opacity:.12,pointerEvents:"none"}}/>
    <div style={{position:"fixed",bottom:-80,left:-60,width:240,height:240,borderRadius:"50%",background:t.lavender,opacity:.10,pointerEvents:"none"}}/>
    <div style={{marginBottom:24}}><Logo height={44}/></div>
    <div style={{fontSize:fs*2,marginBottom:16}}>🧁</div>
    <h1 style={{fontFamily:"'Nunito',sans-serif",fontSize:fs*1.6,fontWeight:900,color:t.text,margin:"0 0 12px",lineHeight:1.2}}>¡Bienvenida a<br/>Dulce Costo!</h1>
    <p style={{fontSize:fs,color:t.textMid,lineHeight:1.65,margin:"0 0 40px",maxWidth:320}}>Tu asistente de repostería para calcular costos, guardar recetas y generar remitos con amor. 🍰</p>
    <Btn t={t} fs={fs} onClick={()=>send(A.OB_NEXT,OB.NEGOCIO)} style={{width:"100%",maxWidth:320,padding:"15px 20px",fontSize:fs*1.07,borderRadius:16}}>Continuar →</Btn>
  </div>;
}
function NegocioSetup({t,fs}){
  const {send}=useApp();
  const [errors,setErrors]=useState({});
  const [form,setForm]=useState({nombre:"",cuit:"",direccion:"",tel:"",instagram:"",facebook:"",pagos:[],alias:"",logo:null});
  const set=(f,v)=>{setForm(p=>({...p,[f]:v}));if(errors[f])setErrors(p=>({...p,[f]:undefined}));};
  const togglePago=p=>set("pagos",form.pagos.includes(p)?form.pagos.filter(x=>x!==p):[...form.pagos,p]);
  const accept=()=>{ const e=valNegocio(form); if(!isOk(e)){setErrors(e);return;} send(A.NEG_SET,form); send(A.OB_COMPLETE); };
  const skip=()=>send(A.OB_COMPLETE);
  return <div style={{minHeight:"100vh",background:t.bg,animation:"fadeIn .4s ease"}}>
    <div style={{background:t.card,borderBottom:`2px solid ${t.cardBorder}`,padding:"16px 20px",textAlign:"center"}}><Logo height={28}/></div>
    <div style={{padding:"22px 20px 56px",maxWidth:480,margin:"0 auto"}}>
      <div style={{background:`linear-gradient(135deg,${t.accentSoft},${t.lavenderSoft})`,borderRadius:20,padding:"18px 16px",marginBottom:20,border:`2px solid ${t.cardBorder}`}}>
        <div style={{fontSize:fs*1.4,marginBottom:8}}>🏪</div>
        <h2 style={{fontFamily:"'Nunito',sans-serif",fontSize:fs*1.15,fontWeight:900,color:t.text,margin:"0 0 6px"}}>Antes de iniciar, cargá los datos de tu comercio</h2>
        <p style={{fontSize:fs*.87,color:t.textMid,margin:0,lineHeight:1.5}}>Aparecerán en tus remitos. Podés completarlo ahora o más tarde desde Configuración.</p>
      </div>
      <div style={{background:t.card,borderRadius:18,border:`2px solid ${t.cardBorder}`,padding:18,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.accent,marginBottom:12,textTransform:"uppercase"}}>🏷 Datos del negocio</div>
        <Inp label="Nombre del negocio *" value={form.nombre} onChange={v=>set("nombre",v)} placeholder="Dulce & Cía." t={t} fs={fs} error={!!errors.nombre} maxLength={FL.NOMBRE}/>
        <ErrMsg m={errors.nombre} t={t}/>
        <Inp label="CUIT / CUIL" value={form.cuit} onChange={v=>set("cuit",v)} placeholder="20-12345678-9" t={t} fs={fs} maxLength={FL.CUIT}/>
        <Inp label="Dirección" value={form.direccion} onChange={v=>set("direccion",v)} placeholder="Calle Falsa 123" t={t} fs={fs} maxLength={FL.DIRECCION}/>
        <Inp label="Teléfono / WhatsApp" value={form.tel} onChange={v=>set("tel",v)} placeholder="+54 9 11 1234-5678" t={t} fs={fs} maxLength={FL.TEL}/>
      </div>
      <div style={{background:t.card,borderRadius:18,border:`2px solid ${t.cardBorder}`,padding:18,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.lavender,marginBottom:12,textTransform:"uppercase"}}>📱 Redes sociales</div>
        <Inp label="📷 Instagram (sin @)" value={form.instagram} onChange={v=>set("instagram",v)} placeholder="tu_negocio" t={t} fs={fs} maxLength={FL.SOCIAL}/>
        <Inp label="👤 Facebook" value={form.facebook} onChange={v=>set("facebook",v)} placeholder="tu.negocio" t={t} fs={fs} maxLength={FL.SOCIAL}/>
      </div>
      <div style={{background:t.card,borderRadius:18,border:`2px solid ${t.cardBorder}`,padding:18,marginBottom:22}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.lavender,marginBottom:12,textTransform:"uppercase"}}>💳 Medios de pago</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:12}}>{PAYMENT_METHODS.map(p=><Tag key={p} active={form.pagos.includes(p)} onClick={()=>togglePago(p)} t={t} fs={fs}>{p}</Tag>)}</div>
        <Inp label="Alias / CBU" value={form.alias} onChange={v=>set("alias",v)} placeholder="tu.alias.mp" t={t} fs={fs} maxLength={FL.ALIAS}/>
      </div>
      <Btn t={t} fs={fs} onClick={accept} style={{width:"100%",padding:"14px 20px",fontSize:fs*1.07,borderRadius:16,marginBottom:12}}>✓ Aceptar y comenzar</Btn>
      <Btn t={t} fs={fs} variant="ghost" onClick={skip} style={{width:"100%",padding:"12px 20px",borderRadius:16}}>Completar luego</Btn>
    </div>
  </div>;
}
function Onboarding({t,fs}){const {state}=useApp(); if(state.onboarding.step===OB.WELCOME)return <Welcome t={t} fs={fs}/>; return <NegocioSetup t={t} fs={fs}/>;}

// ══ INSUMOS ══════════════════════════════════════════════════════════════════
const EF={nombre:"",precio:"",cantidad:"",unidad:"g"};
function ModInsumos({t,fs,desk}){
  const {state,send}=useApp(); const {insumos}=state;
  const [showForm,setShow]=useState(false); const [editId,setEdit]=useState(null);
  const [search,setSrch]=useState(""); const [form,setForm]=useState(EF); const [errors,setErrors]=useState({});
  const set=(f,v)=>{setForm(p=>({...p,[f]:v}));if(errors[f])setErrors(p=>({...p,[f]:undefined}));};
  const filtered=insumos.filter(x=>x.nombre.toLowerCase().includes(search.toLowerCase()));
  const openAdd=()=>{setForm(EF);setEdit(null);setErrors({});setShow(true);};
  const openEdit=i=>{setForm({nombre:i.nombre,precio:String(i.precio),cantidad:String(i.cantidad),unidad:i.unidad});setEdit(i.id);setErrors({});setShow(true);};
  const close=()=>{setShow(false);setErrors({});};
  const save=()=>{ const e=valInsumo(form); if(!isOk(e)){setErrors(e);return;} const p=parseFloat(form.precio),c=parseFloat(form.cantidad); const pl={nombre:form.nombre.trim(),precio:p,cantidad:c,unidad:form.unidad,costo:costPerBase(p,c,form.unidad)}; editId?send(A.INS_UPD,{...pl,id:editId}):send(A.INS_ADD,{...pl,id:Date.now()}); close(); };
  const prev=()=>{ const p=parseFloat(form.precio),c=parseFloat(form.cantidad); return isFinite(p)&&isFinite(c)&&c>0?costPerBase(p,c,form.unidad):null; };
  return <div>
    <div style={{display:"flex",gap:10,marginBottom:16,alignItems:"center"}}>
      <input value={search} onChange={e=>setSrch(e.target.value)} placeholder="🔍 Buscar insumo…" style={{flex:1,padding:"10px 13px",borderRadius:12,border:`2px solid ${t.cardBorder}`,background:t.inputBg,color:t.text,fontSize:fs,fontFamily:"inherit",outline:"none"}}/>
      <Btn t={t} fs={fs} onClick={openAdd}>+ Nuevo</Btn>
    </div>
    {filtered.length===0&&<Empty icon="🧂" msg="¡Agregá tu primer ingrediente!" t={t} fs={fs}/>}
    {filtered.map(item=><Card key={item.id} t={t}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <div style={{fontWeight:800,fontSize:fs*1.07,color:t.text,marginBottom:3}}>{item.nombre}</div>
          <div style={{fontSize:fs*.87,color:t.textMid}}>${fmtC(item.precio)} / {item.cantidad}{item.unidad}</div>
          <div style={{marginTop:6,display:"inline-block",background:t.lavenderSoft,borderRadius:8,padding:"3px 10px",fontSize:fs*.8,fontWeight:800,color:t.lavenderDark}}>${item.costo.toFixed(4)} / {baseLabel(item.unidad)}</div>
        </div>
        <div style={{display:"flex",gap:7,flexShrink:0}}>
          <Btn t={t} variant="ghost" small fs={fs} onClick={()=>openEdit(item)}>✏️</Btn>
          <Btn t={t} variant="danger" small fs={fs} onClick={()=>send(A.INS_DEL,item.id)}>🗑</Btn>
        </div>
      </div>
    </Card>)}
    {showForm&&<Modal t={t} title={editId?"Editar insumo":"Nuevo insumo"} onClose={close} fs={fs}>
      <Inp label="Nombre *" value={form.nombre} onChange={v=>set("nombre",v)} placeholder="Harina, Manteca…" t={t} fs={fs} error={!!errors.nombre} maxLength={FL.NOMBRE}/><ErrMsg m={errors.nombre} t={t}/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <div><Inp label="Precio ($) *" value={form.precio} onChange={v=>set("precio",v)} type="number" t={t} fs={fs} error={!!errors.precio}/><ErrMsg m={errors.precio} t={t}/></div>
        <div><Inp label="Cantidad *" value={form.cantidad} onChange={v=>set("cantidad",v)} type="number" t={t} fs={fs} error={!!errors.cantidad}/><ErrMsg m={errors.cantidad} t={t}/></div>
      </div>
      <Sel label="Unidad *" value={form.unidad} onChange={v=>set("unidad",v)} options={UNITS} t={t} fs={fs}/>
      {prev()!==null&&<div style={{background:t.lavenderSoft,borderRadius:12,padding:"10px 14px",marginBottom:12,fontSize:fs*.87,color:t.lavenderDark,fontWeight:700}}>Costo: ${prev().toFixed(4)} / {baseLabel(form.unidad)}</div>}
      <Btn t={t} fs={fs} onClick={save} style={{width:"100%"}}>{editId?"Guardar cambios":"Agregar insumo"}</Btn>
    </Modal>}
  </div>;
}

// ══ RECETAS ══════════════════════════════════════════════════════════════════
const RF={nombre:"",procedimiento:"",diametros:[],precioVenta:"",ingredientes:[]};
const RI={insumoId:"",cantidad:"",unidad:"g",manual:false,nombre:"",costo:""};
function ModRecetas({t,fs,desk}){
  const {state,send}=useApp(); const {recetas,insumos}=state;
  const [viewId,setView]=useState(null); const [showForm,setShow]=useState(false);
  const [editId,setEdit]=useState(null); const [form,setForm]=useState(RF);
  const [addIng,setAddIng]=useState(RI); const [img,setImg]=useState(null);
  const [errors,setErrors]=useState({}); const fileRef=useRef();
  const set=(f,v)=>{setForm(p=>({...p,[f]:v}));if(errors[f])setErrors(p=>({...p,[f]:undefined}));};
  const setIng=(f,v)=>setAddIng(p=>({...p,[f]:v}));
  const lbl=(ing)=>ing.manual?ing.nombre:(insumos.find(i=>i.id===ing.insumoId)?.nombre??"Eliminado");
  const calcC=(ings)=>recipeCost(ings,insumos);
  // Ganancia calculada a partir del precio de venta ingresado
  const ganancia=(costo,pventa)=>{ const c=parseFloat(costo)||0; const p=parseFloat(pventa)||0; if(c<=0||p<=0)return null; return {pct:r2(((p-c)/c)*100),monto:r2(p-c)}; };
  const openAdd=()=>{setForm(RF);setEdit(null);setImg(null);setErrors({});setShow(true);};
  const openEdit=r=>{setForm({nombre:r.nombre,procedimiento:r.procedimiento||"",diametros:Array.isArray(r.diametros)?r.diametros:(r.diametro?[r.diametro]:[]),precioVenta:String(r.precioVenta||""),ingredientes:r.ingredientes});setEdit(r.id);setImg(r.imagen);setErrors({});setShow(true);};
  const close=()=>{setShow(false);setErrors({});};
  const [newDiam,setNewDiam]=useState("");
  const save=()=>{ const e=valReceta(form); if(!isOk(e)){setErrors(e);return;} const costoFinal=r2(calcC(form.ingredientes)||0); const pl={nombre:form.nombre.trim(),procedimiento:form.procedimiento.trim(),diametros:form.diametros,costo:costoFinal,precioVenta:parseFloat(form.precioVenta)||0,ingredientes:form.ingredientes,imagen:img}; editId?send(A.REC_UPD,{...pl,id:editId}):send(A.REC_ADD,{...pl,id:Date.now()}); close(); };
  const addDiam=()=>{ if(!newDiam.trim())return; setForm(p=>({...p,diametros:[...p.diametros,newDiam.trim()]})); setNewDiam(""); };
  const rmDiam=d=>setForm(p=>({...p,diametros:p.diametros.filter(x=>x!==d)}));
  const addI=()=>{ if(addIng.manual){if(!addIng.nombre.trim()||!addIng.costo)return;}else{if(!addIng.insumoId||!addIng.cantidad)return;} setForm(p=>({...p,ingredientes:[...p.ingredientes,{...addIng,insumoId:addIng.manual?null:parseInt(addIng.insumoId),id:Date.now()}]})); setAddIng(RI); };
  const rmIng=id=>setForm(p=>({...p,ingredientes:p.ingredientes.filter(x=>x.id!==id)}));
  const handleImg=e=>{ const f=e.target.files[0]; if(!f)return; if(f.size>5*1024*1024){alert("Máx 5 MB");return;} const rd=new FileReader(); rd.onload=ev=>setImg(ev.target.result); rd.readAsDataURL(f); };
  // Calcular costo sugerido desde ingredientes
  const costoIng=r2(calcC(form.ingredientes));
  const gan=ganancia(costoIng||parseFloat(form.costManual)||0, form.precioVenta);

  if(viewId){
    const r=recetas.find(x=>x.id===viewId); if(!r){setView(null);return null;}
    const g=ganancia(r.costo,r.precioVenta);
    return <div>
      <Btn t={t} fs={fs} variant="ghost" onClick={()=>setView(null)} style={{marginBottom:14,padding:"9px 16px"}}>← Volver</Btn>
      <div style={{background:t.card,borderRadius:20,border:`2px solid ${t.cardBorder}`,boxShadow:`0 4px 24px ${t.shadow}`,overflow:"hidden",backgroundImage:`repeating-linear-gradient(transparent,transparent 27px,${t.cardBorder}55 27px,${t.cardBorder}55 28px)`,backgroundPositionY:"44px"}}>
        {r.imagen&&<img src={r.imagen} alt={r.nombre} style={{width:"100%",height:200,objectFit:"cover"}}/>}
        <div style={{padding:20}}>
          <div style={{fontFamily:"'Nunito',sans-serif",fontSize:fs*1.5,fontWeight:900,color:t.accent,marginBottom:4}}>{r.nombre}</div>
          {r.diametros?.length>0&&<div style={{fontSize:fs*.87,color:t.textMid,marginBottom:4}}>⭕ Diámetros: {r.diametros.join(", ")}</div>}
          <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:14}}>
            <div style={{background:t.accentSoft,borderRadius:8,padding:"4px 12px",fontSize:fs*.8,fontWeight:800,color:t.accentDark}}>Costo: ${fmtC(r.costo)}</div>
            {r.precioVenta>0&&<div style={{background:t.lavenderSoft,borderRadius:8,padding:"4px 12px",fontSize:fs*.8,fontWeight:800,color:t.lavenderDark}}>Precio venta: ${fmtC(r.precioVenta)}</div>}
            {g&&<div style={{background:"#e8f8ee",borderRadius:8,padding:"4px 12px",fontSize:fs*.8,fontWeight:800,color:t.success}}>Ganancia: {g.pct}% (${fmtC(g.monto)})</div>}
          </div>
          {r.ingredientes.length>0&&<><div style={{fontWeight:900,fontSize:fs,color:t.lavender,marginBottom:8}}>🧂 Ingredientes</div>
          {r.ingredientes.map(ing=><div key={ing.id} style={{display:"flex",justifyContent:"space-between",fontSize:fs*.93,color:t.textMid,marginBottom:6,paddingBottom:6,borderBottom:`1px dashed ${t.cardBorder}`}}><span>{lbl(ing)}{!ing.manual&&` — ${ing.cantidad}${ing.unidad}`}</span><span style={{color:t.accentDark,fontWeight:700}}>${fmtC(ingCost(ing,insumos))}</span></div>)}</>}
          {r.procedimiento&&<><div style={{fontWeight:900,fontSize:fs,color:t.lavender,margin:"16px 0 8px"}}>📝 Procedimiento</div><div style={{fontSize:fs*.93,color:t.textMid,lineHeight:1.7,whiteSpace:"pre-wrap"}}>{r.procedimiento}</div></>}
        </div>
      </div>
      <div style={{display:"flex",gap:10,marginTop:14}}>
        <Btn t={t} fs={fs} variant="secondary" onClick={()=>{openEdit(r);setView(null);}} style={{flex:1}}>✏️ Editar</Btn>
        <Btn t={t} fs={fs} variant="danger" onClick={()=>{send(A.REC_DEL,r.id);setView(null);}} style={{flex:1}}>🗑 Eliminar</Btn>
      </div>
    </div>;
  }

  return <div>
    <div style={{display:"flex",justifyContent:"flex-end",marginBottom:16}}><Btn t={t} fs={fs} onClick={openAdd}>+ Nueva receta</Btn></div>
    {recetas.length===0&&<Empty icon="📖" msg="¡Guardá tus primeras recetas!" t={t} fs={fs}/>}
    <div style={{display:"grid",gridTemplateColumns:desk?"repeat(3,1fr)":"1fr 1fr",gap:desk?18:12}}>
      {recetas.map(r=><div key={r.id} onClick={()=>setView(r.id)} role="button" tabIndex={0} style={{background:t.card,borderRadius:18,border:`2px solid ${t.cardBorder}`,boxShadow:`0 2px 10px ${t.shadow}`,overflow:"hidden",cursor:"pointer",transition:"transform .15s"}} onMouseEnter={e=>e.currentTarget.style.transform="scale(1.02)"} onMouseLeave={e=>e.currentTarget.style.transform=""}>
        {r.imagen?<img src={r.imagen} alt={r.nombre} style={{width:"100%",height:100,objectFit:"cover"}}/>:<div style={{height:80,background:t.accentSoft,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36}}>🎂</div>}
        <div style={{padding:"10px 12px"}}>
          <div style={{fontWeight:800,fontSize:fs,color:t.text,marginBottom:2}}>{r.nombre}</div>
          {r.diametros?.length>0&&<div style={{fontSize:fs*.73,color:t.textLight}}>⭕ {r.diametros.join(", ")}</div>}
          <div style={{fontSize:fs*.8,color:t.textLight}}>Costo: ${fmtC(r.costo)}</div>
        </div>
      </div>)}
    </div>
    {showForm&&<Modal t={t} title={editId?"Editar receta":"Nueva receta"} onClose={close} fs={fs}>
      <Inp label="Nombre *" value={form.nombre} onChange={v=>set("nombre",v)} placeholder="Torta, alfajores…" t={t} fs={fs} error={!!errors.nombre} maxLength={FL.NOMBRE}/><ErrMsg m={errors.nombre} t={t}/>
      <div style={{marginBottom:10}}>
        <div style={{fontSize:(fs||14)*.73,fontWeight:800,letterSpacing:1,color:t.textLight,marginBottom:6,textTransform:"uppercase"}}>Diámetros disponibles</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:8}}>
          {form.diametros.map(d=><div key={d} style={{background:t.lavenderSoft,borderRadius:8,padding:"4px 10px",fontSize:fs*.87,color:t.lavenderDark,fontWeight:700,display:"flex",alignItems:"center",gap:6}}>
            ⭕ {d} <span onClick={()=>rmDiam(d)} style={{color:t.danger,cursor:"pointer",fontSize:12}}>✕</span>
          </div>)}
        </div>
        <div style={{display:"flex",gap:8}}>
          <input value={newDiam} onChange={e=>setNewDiam(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addDiam()} placeholder="ej: 20cm" maxLength={20} style={{flex:1,padding:"8px 12px",borderRadius:10,border:`2px solid ${t.cardBorder}`,background:t.inputBg,color:t.text,fontSize:fs*.87,fontFamily:"inherit",outline:"none"}}/>
          <Btn t={t} variant="secondary" small fs={fs} onClick={addDiam}>+ Agregar</Btn>
        </div>
      </div>
      <div style={{fontSize:fs*.87,fontWeight:800,color:t.textMid,margin:"12px 0 8px"}}>🧂 Ingredientes</div>
      {form.ingredientes.map(ing=><div key={ing.id} style={{display:"flex",justifyContent:"space-between",background:t.accentSoft,borderRadius:8,padding:"6px 10px",marginBottom:5,fontSize:fs*.87}}><span style={{color:t.text}}>{lbl(ing)}{!ing.manual&&` — ${ing.cantidad}${ing.unidad}`}</span><span onClick={()=>rmIng(ing.id)} style={{color:t.danger,cursor:"pointer"}}>✕</span></div>)}
      <div style={{background:t.bg,borderRadius:14,padding:12,marginBottom:12}}>
        <div style={{display:"flex",gap:8,marginBottom:8}}><Btn t={t} variant={!addIng.manual?"primary":"ghost"} small fs={fs} onClick={()=>setIng("manual",false)}>De insumos</Btn><Btn t={t} variant={addIng.manual?"lavender":"ghost"} small fs={fs} onClick={()=>setIng("manual",true)}>Manual</Btn></div>
        {!addIng.manual?<div style={{display:"grid",gridTemplateColumns:"1fr 80px 60px",gap:8}}><Sel value={addIng.insumoId} onChange={v=>setIng("insumoId",v)} options={[{value:"",label:"Insumo…"},...insumos.map(i=>({value:i.id,label:i.nombre}))]} t={t} fs={fs}/><Inp value={addIng.cantidad} onChange={v=>setIng("cantidad",v)} type="number" placeholder="Cant." t={t} fs={fs}/><Sel value={addIng.unidad} onChange={v=>setIng("unidad",v)} options={UNITS} t={t} fs={fs}/></div>:<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}><Inp value={addIng.nombre} onChange={v=>setIng("nombre",v)} placeholder="Nombre" t={t} fs={fs} maxLength={FL.NOMBRE}/><Inp value={addIng.costo} onChange={v=>setIng("costo",v)} type="number" placeholder="Costo $" t={t} fs={fs}/></div>}
        <Btn t={t} variant="secondary" small fs={fs} onClick={addI} style={{marginTop:8}}>+ Añadir ingrediente</Btn>
      </div>
      {costoIng>0
        ? <div style={{background:t.lavenderSoft,borderRadius:10,padding:"10px 14px",marginBottom:10,fontSize:fs*.87,color:t.lavenderDark,fontWeight:700}}>💰 Costo calculado automáticamente: <span style={{color:t.accent}}>${fmtC(costoIng)}</span></div>
        : <div style={{background:t.accentSoft,borderRadius:10,padding:"10px 14px",marginBottom:10,fontSize:fs*.8,color:t.accentDark}}>Agregá ingredientes para calcular el costo automáticamente.</div>
      }
      <Inp label="Precio de venta ($)" value={form.precioVenta} onChange={v=>set("precioVenta",v)} type="number" placeholder="¿A cuánto lo vendés?" t={t} fs={fs}/>
      {/* Barra de ganancia */}
      {gan&&<div style={{background:`linear-gradient(135deg,${t.accentSoft},${t.lavenderSoft})`,borderRadius:12,padding:"12px 14px",marginBottom:12}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
          <span style={{fontSize:fs*.87,fontWeight:800,color:t.text}}>Ganancia: {gan.pct}%</span>
          <span style={{fontSize:fs*.87,fontWeight:800,color:t.success}}>+${fmtC(gan.monto)}</span>
        </div>
        <div style={{background:t.cardBorder,borderRadius:6,height:10,overflow:"hidden"}}>
          <div style={{height:10,borderRadius:6,background:gan.pct>=100?"#7ab888":gan.pct>=50?t.lavender:t.accent,width:`${Math.min(100,gan.pct/3)}%`,transition:"width .3s"}}/>
        </div>
        <div style={{display:"flex",gap:8,marginTop:10}}>
          {[100,200,300].map(pct=>{
            const pvSug=r2((parseFloat(form.costo)||costoIng)*(1+pct/100));
            return <button key={pct} onClick={()=>set("precioVenta",String(pvSug))} style={{flex:1,padding:"6px 4px",borderRadius:8,border:`2px solid ${t.cardBorder}`,background:t.card,color:t.textMid,fontWeight:800,fontSize:fs*.8,cursor:"pointer",fontFamily:"inherit"}}>+{pct}%<br/><span style={{color:t.accent}}>${fmtC(pvSug)}</span></button>;
          })}
        </div>
      </div>}
      <TxtArea label="Procedimiento" value={form.procedimiento} onChange={v=>set("procedimiento",v)} placeholder="Paso a paso…" t={t} fs={fs} maxLength={FL.PROCEDIMIENTO}/>
      <div style={{marginBottom:14}}>
        <div style={{fontSize:fs*.73,fontWeight:800,letterSpacing:1,color:t.textLight,marginBottom:6,textTransform:"uppercase"}}>Imagen (opcional)</div>
        <input type="file" accept="image/*" ref={fileRef} style={{display:"none"}} onChange={handleImg}/>
        <div style={{display:"flex",gap:8,alignItems:"center"}}><Btn t={t} variant="ghost" small fs={fs} onClick={()=>fileRef.current.click()}>📷 Elegir foto</Btn>{img&&<img src={img} alt="" style={{width:40,height:40,objectFit:"cover",borderRadius:8}}/>}</div>
      </div>
      <Btn t={t} fs={fs} onClick={save} style={{width:"100%"}}>{editId?"Guardar":"Crear receta"}</Btn>
    </Modal>}
  </div>;
}

// ══ CALCULADORA ══════════════════════════════════════════════════════════════
function ModCalculadora({t,fs,desk}){
  const {state}=useApp(); const {recetas,insumos}=state;
  const [modo,setModo]=useState("receta"); const [recetaId,setRecId]=useState("");
  const [mIng,setMIng]=useState([]); const [addIng,setAddIng]=useState({insumoId:"",cantidad:"",unidad:"g"});
  const [extras,setExtras]=useState([]); const [addEx,setAddEx]=useState({nombre:"",costo:""});
  const [porciones,setPorc]=useState("1"); const [margen,setMargen]=useState("100");
  const costoBase=()=>{ if(modo==="receta"){const r=recetas.find(x=>x.id===parseInt(recetaId));return r?r.costo:0;} return mIng.reduce((s,ing)=>{const ins=insumos.find(i=>i.id===parseInt(ing.insumoId));return ins?s+ins.costo*(parseFloat(ing.cantidad)||0)*(UNIT_TO_BASE[ing.unidad]??1):s;},0); };
  const totalEx=extras.reduce((s,e)=>s+(parseFloat(e.costo)||0),0);
  const ct=r2(costoBase()+totalEx); const porc=Math.max(1,parseInt(porciones)||1);
  const cp=r2(ct/porc); const m=parseFloat(margen)/100;
  const ps=r2(cp*(1+m)); const gan=r2(ps-cp);
  return <div>
    <div style={{display:"flex",gap:10,marginBottom:18}}><Btn t={t} fs={fs} variant={modo==="receta"?"primary":"ghost"} onClick={()=>setModo("receta")} style={{flex:1}}>📋 Receta</Btn><Btn t={t} fs={fs} variant={modo==="manual"?"lavender":"ghost"} onClick={()=>setModo("manual")} style={{flex:1}}>✍️ Manual</Btn></div>
    {modo==="receta"&&<Sel label="Seleccioná una receta" value={recetaId} onChange={setRecId} options={[{value:"",label:"Elegir receta…"},...recetas.map(r=>({value:r.id,label:r.nombre}))]} t={t} fs={fs}/>}
    {modo==="manual"&&<Card t={t}><div style={{fontSize:fs*.87,fontWeight:800,color:t.textMid,marginBottom:8}}>Insumos</div>{mIng.map(ing=>{const ins=insumos.find(i=>i.id===parseInt(ing.insumoId));return <div key={ing.id} style={{display:"flex",justifyContent:"space-between",fontSize:fs*.87,marginBottom:4,color:t.textMid}}><span>{ins?.nombre??""} — {ing.cantidad}{ing.unidad}</span><span onClick={()=>setMIng(p=>p.filter(x=>x.id!==ing.id))} style={{color:t.danger,cursor:"pointer"}}>✕</span></div>;})}<div style={{display:"grid",gridTemplateColumns:"1fr 80px 60px",gap:8,marginTop:8}}><Sel value={addIng.insumoId} onChange={v=>setAddIng(p=>({...p,insumoId:v}))} options={[{value:"",label:"Insumo…"},...insumos.map(i=>({value:i.id,label:i.nombre}))]} t={t} fs={fs}/><Inp value={addIng.cantidad} onChange={v=>setAddIng(p=>({...p,cantidad:v}))} type="number" placeholder="Cant." t={t} fs={fs}/><Sel value={addIng.unidad} onChange={v=>setAddIng(p=>({...p,unidad:v}))} options={UNITS} t={t} fs={fs}/></div><Btn t={t} variant="secondary" small fs={fs} onClick={()=>{if(!addIng.insumoId||!addIng.cantidad)return;setMIng(p=>[...p,{...addIng,id:Date.now()}]);setAddIng({insumoId:"",cantidad:"",unidad:"g"});}}>+ Agregar</Btn></Card>}
    <Inp label="Unidades a producir" value={porciones} onChange={setPorc} type="number" t={t} fs={fs}/>
    <Card t={t}><div style={{fontSize:fs*.87,fontWeight:800,color:t.textMid,marginBottom:8}}>📦 Extras (packaging, delivery…)</div>
      {extras.map(e=><div key={e.id} style={{display:"flex",justifyContent:"space-between",fontSize:fs*.87,marginBottom:4,color:t.textMid}}><span>{e.nombre}</span><span>${fmtC(parseFloat(e.costo))}<span onClick={()=>setExtras(p=>p.filter(x=>x.id!==e.id))} style={{color:t.danger,cursor:"pointer",marginLeft:8}}>✕</span></span></div>)}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginTop:8}}><Inp value={addEx.nombre} onChange={v=>setAddEx(p=>({...p,nombre:v}))} placeholder="Descripción" t={t} fs={fs} maxLength={FL.DESCRIPCION}/><Inp value={addEx.costo} onChange={v=>setAddEx(p=>({...p,costo:v}))} type="number" placeholder="$ Costo" t={t} fs={fs}/></div>
      <Btn t={t} variant="secondary" small fs={fs} onClick={()=>{if(!addEx.nombre.trim()||!addEx.costo)return;if(extras.length>=FL.MAX_EXTRAS)return;setExtras(p=>[...p,{...addEx,id:Date.now()}]);setAddEx({nombre:"",costo:""});}}>+ Agregar extra</Btn></Card>
    <div style={{fontSize:fs*.8,fontWeight:800,letterSpacing:1,color:t.textLight,marginBottom:6,textTransform:"uppercase"}}>Margen de ganancia: {margen}%</div>
    <input type="range" min="0" max="500" value={margen} onChange={e=>setMargen(e.target.value)} style={{width:"100%",accentColor:t.accent,marginBottom:10,height:6}}/>
    <div style={{display:"flex",gap:8,marginBottom:20}}>{[100,200,300].map(m=><Btn key={m} t={t} variant={parseInt(margen)===m?"primary":"secondary"} small fs={fs} onClick={()=>setMargen(String(m))}>+{m}%</Btn>)}</div>
    <div style={{background:`linear-gradient(135deg,${t.accentSoft},${t.lavenderSoft})`,borderRadius:20,padding:20,border:`2px solid ${t.cardBorder}`}}>
      <div style={{fontFamily:"'Nunito',sans-serif",fontSize:fs*1.07,fontWeight:900,color:t.text,marginBottom:14}}>✨ Resumen</div>
      {[["🧂 Costo base",r2(costoBase())],["📦 Extras",totalEx],["💰 Costo total",ct],["🍰 Por unidad",cp],["📈 Ganancia",gan]].map(([l,v])=><div key={l} style={{display:"flex",justifyContent:"space-between",fontSize:fs*.93,color:t.textMid,marginBottom:8,paddingBottom:8,borderBottom:`1px dashed ${t.cardBorder}`}}><span>{l}</span><span style={{fontWeight:700,color:t.text}}>${fmtC(v)}</span></div>)}
      <div style={{display:"flex",justifyContent:"space-between",marginTop:8,alignItems:"center"}}><span style={{fontSize:fs,fontWeight:800,color:t.text}}>💎 Precio sugerido</span><span style={{fontSize:fs*1.6,fontWeight:900,color:t.accent}}>${fmtC(ps)}</span></div>
    </div>
  </div>;
}

// ══ PDF PRINT HELPER ══════════════════════════════════════════════════════════
function printRemito(c,negocio){
  const win=window.open("","_blank");
  if(!win){ alert("Por favor permití las ventanas emergentes para imprimir el remito."); return; }
  const ig=negocio.instagram?`<div style="color:#8a5cb0">📷 Instagram: @${negocio.instagram}</div>`:"";
  const fb=negocio.facebook?`<div style="color:#8a5cb0">👤 Facebook: ${negocio.facebook}</div>`:"";
  const rows=c.items.map(i=>`<tr><td style="padding:8px 10px;border-bottom:1px solid #f2d5cc">${i.desc}</td><td style="padding:8px 10px;border-bottom:1px solid #f2d5cc;text-align:center">${i.qty}</td><td style="padding:8px 10px;border-bottom:1px solid #f2d5cc;text-align:right">$${fmtC(parseFloat(i.precio))}</td><td style="padding:8px 10px;border-bottom:1px solid #f2d5cc;text-align:right;font-weight:700">$${fmtC(i.qty*i.precio)}</td></tr>`).join("");
  const clienteExtra=[c.clienteDireccion?`Dir: ${c.clienteDireccion}`:"",c.clienteLocalidad||"",c.clienteTel?`Tel: ${c.clienteTel}`:"",c.clienteCuit?`CUIT/CUIL: ${c.clienteCuit}`:""].filter(Boolean).join(" | ");
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Remito ${String(c.numero).padStart(4,"0")}</title>
  <style>body{font-family:'Helvetica Neue',Arial,sans-serif;margin:0;padding:32px;color:#3d2020;background:#fff}h1{margin:0;font-size:24px;color:#f4a0b0}table{width:100%;border-collapse:collapse}.header{display:flex;justify-content:space-between;margin-bottom:24px}.total{text-align:right;font-size:20px;font-weight:700;color:#f4a0b0;padding:12px 10px}.th{background:#fde8ee;padding:8px 10px;font-size:11px;font-weight:800;letter-spacing:1px;color:#d4607a}@media print{button{display:none}}</style></head><body>
  <div class="header"><div><h1>${negocio.nombre||"Tu negocio"}</h1>${negocio.cuit?`<div>CUIT/CUIL: ${negocio.cuit}</div>`:""}${negocio.direccion?`<div>${negocio.direccion}</div>`:""}${negocio.tel?`<div>Tel: ${negocio.tel}</div>`:""}${ig}${fb}${negocio.pagos?.length?`<div style="margin-top:6px;color:#8a5060">Medios de pago: ${negocio.pagos.join(", ")}</div>`:""}</div><div style="text-align:right"><div style="font-size:13px;color:#8a5060">REMITO</div><div style="font-size:28px;font-weight:900;color:#f4a0b0">#${String(c.numero).padStart(4,"0")}</div><div>${c.fecha}</div></div></div>
  <hr style="border:2px dashed #f2d5cc;margin:16px 0">
  <div style="margin-bottom:16px"><div style="font-size:11px;color:#c09090;text-transform:uppercase;letter-spacing:1px">Cliente</div><div style="font-size:18px;font-weight:700">${c.cliente}</div>${clienteExtra?`<div style="font-size:12px;color:#8a5060;margin-top:4px">${clienteExtra}</div>`:""}</div>
  <table><thead><tr><th class="th" style="text-align:left">DESCRIPCIÓN</th><th class="th" style="text-align:center">CANT</th><th class="th" style="text-align:right">PRECIO</th><th class="th" style="text-align:right">SUBTOTAL</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="total">TOTAL: $${fmtC(c.total)}</div>
  ${c.metodoPago?`<div style="font-size:13px;color:#8a5060;margin-top:8px">Método de pago: ${c.metodoPago}</div>`:""}
  ${c.notas?`<div style="font-size:13px;color:#8a5060;margin-top:8px;font-style:italic">Nota: ${c.notas}</div>`:""}
  <br><button onclick="window.print()" style="background:#f4a0b0;color:#fff;border:none;padding:12px 28px;border-radius:10px;font-size:15px;cursor:pointer;font-weight:700">🖨️ Imprimir / Guardar PDF</button>
  </body></html>`);
  win.document.close();
  setTimeout(()=>win.print(),600);
}


// ══ FACTURACIÓN ══════════════════════════════════════════════════════════════
const CF={cliente:"",clienteDireccion:"",clienteLocalidad:"",clienteTel:"",clienteCuit:"",notas:"",metodoPago:"",incluyeEnVentas:true,items:[]};
const CI={desc:"",qty:"1",precio:""};
function ModFacturacion({t,fs,desk}){
  const {state,send}=useApp(); const {comprobantes,negocio,recetas}=state;
  const [viewId,setView]=useState(null); const [showForm,setShow]=useState(false);
  const [form,setForm]=useState(CF); const [addItem,setAddItem]=useState(CI);
  const [errors,setErrors]=useState({}); const [iErr,setIErr]=useState({});
  const [showClienteExtra,setShowClienteExtra]=useState(false);
  const logoRef=useRef();
  const set=(f,v)=>{setForm(p=>({...p,[f]:v}));if(errors[f])setErrors(p=>({...p,[f]:undefined}));};
  const total=form.items.reduce((s,i)=>s+parseInt(i.qty||1)*parseFloat(i.precio||0),0);
  const addI=()=>{ const e=valItem(addItem); if(!isOk(e)){setIErr(e);return;} setForm(p=>({...p,items:[...p.items,{...addItem,id:Date.now()}]})); setAddItem(CI); setIErr({}); };
  const save=()=>{ const e=valComp(form); if(!isOk(e)){setErrors(e);return;} const num=comprobantes.length+1; send(A.COM_ADD,{id:Date.now(),numero:num,...form,total,fecha:fmtDate()}); setForm(CF); setShow(false); };

  if(viewId){
    const c=comprobantes.find(x=>x.id===viewId); if(!c){setView(null);return null;}
    return <div>
      <Btn t={t} fs={fs} variant="ghost" onClick={()=>setView(null)} style={{marginBottom:14,padding:"9px 16px"}}>← Volver</Btn>
      <div id="remito-print" style={{background:t.card,borderRadius:20,border:`2px solid ${t.cardBorder}`,padding:22,boxShadow:`0 4px 20px ${t.shadow}`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18}}>
          <div>
            {negocio.logo&&<img src={negocio.logo} alt="logo" style={{height:48,marginBottom:8,borderRadius:6}}/>}
            <div style={{fontFamily:"'Nunito',sans-serif",fontSize:fs*1.4,fontWeight:900,color:t.accent}}>{negocio.nombre||"Tu negocio"}</div>
            {negocio.cuit&&<div style={{fontSize:fs*.8,color:t.textLight}}>CUIT/CUIL: {negocio.cuit}</div>}
            {negocio.direccion&&<div style={{fontSize:fs*.8,color:t.textLight}}>{negocio.direccion}</div>}
            {negocio.tel&&<div style={{fontSize:fs*.8,color:t.textLight}}>☎ {negocio.tel}</div>}
            {negocio.instagram&&<div style={{fontSize:fs*.8,color:t.lavenderDark}}>📷 Instagram: @{negocio.instagram}</div>}
            {negocio.facebook&&<div style={{fontSize:fs*.8,color:t.lavenderDark}}>👤 Facebook: {negocio.facebook}</div>}
          </div>
          <div style={{textAlign:"right"}}><div style={{fontWeight:800,fontSize:fs*.87,color:t.textMid}}>REMITO</div><div style={{fontWeight:900,fontSize:fs*1.3,color:t.accent}}>#{String(c.numero).padStart(4,"0")}</div><div style={{fontSize:fs*.8,color:t.textLight}}>{c.fecha}</div></div>
        </div>
        <div style={{borderTop:`2px dashed ${t.cardBorder}`,paddingTop:14,marginBottom:14}}>
          <div style={{fontSize:fs*.8,color:t.textLight,marginBottom:2}}>Cliente</div>
          <div style={{fontWeight:800,fontSize:fs*1.07,color:t.text}}>{c.cliente}</div>
          {c.clienteDireccion&&<div style={{fontSize:fs*.8,color:t.textMid}}>📍 {c.clienteDireccion}{c.clienteLocalidad?`, ${c.clienteLocalidad}`:""}</div>}
          {c.clienteTel&&<div style={{fontSize:fs*.8,color:t.textMid}}>☎ {c.clienteTel}</div>}
          {c.clienteCuit&&<div style={{fontSize:fs*.8,color:t.textMid}}>CUIT/CUIL: {c.clienteCuit}</div>}
        </div>
        <div style={{background:t.bg,borderRadius:12,overflow:"hidden",marginBottom:14}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 44px 74px 74px",padding:"8px 12px",background:t.accentSoft,fontSize:fs*.73,fontWeight:800,color:t.accentDark}}><span>DESCRIPCIÓN</span><span>CANT</span><span>PRECIO</span><span style={{textAlign:"right"}}>SUBTOTAL</span></div>
          {c.items.map(i=><div key={i.id} style={{display:"grid",gridTemplateColumns:"1fr 44px 74px 74px",padding:"9px 12px",borderBottom:`1px solid ${t.cardBorder}`,fontSize:fs*.87,color:t.textMid}}><span>{i.desc}</span><span>{i.qty}</span><span>${fmtC(parseFloat(i.precio))}</span><span style={{textAlign:"right",fontWeight:700,color:t.text}}>${fmtC(i.qty*i.precio)}</span></div>)}
          <div style={{display:"flex",justifyContent:"flex-end",padding:"12px 14px",fontSize:fs*1.13,fontWeight:900,color:t.accent}}>TOTAL: ${fmtC(c.total)}</div>
        </div>
        {c.metodoPago&&<div style={{fontSize:fs*.87,color:t.textMid,marginBottom:4}}>💳 Método de pago: <strong>{c.metodoPago}</strong></div>}
        {c.notas&&<div style={{fontSize:fs*.87,color:t.textLight,fontStyle:"italic"}}>📝 {c.notas}</div>}
      </div>
      <div style={{display:"flex",gap:10,marginTop:12}}>
        <Btn t={t} fs={fs} variant="lavender" onClick={()=>printRemito(c,negocio)} style={{flex:1}}>📄 PDF / Imprimir</Btn>
        <Btn t={t} fs={fs} variant="danger" onClick={()=>{send(A.COM_DEL,c.id);setView(null);}} style={{flex:1}}>🗑 Eliminar</Btn>
      </div>
    </div>;
  }

  return <div>
    {comprobantes.length>=5&&<div style={{background:t.accentSoft,borderRadius:12,padding:"12px 14px",marginBottom:14,fontSize:fs*.87,color:t.accentDark,fontWeight:700,textAlign:"center"}}>🔒 Versión Base: máximo 5 remitos.</div>}
    <div style={{display:"flex",justifyContent:"flex-end",marginBottom:16}}><Btn t={t} fs={fs} onClick={()=>{if(comprobantes.length>=5)return;setForm(CF);setErrors({});setShow(true);}} disabled={comprobantes.length>=5}>+ Nuevo remito</Btn></div>
    {comprobantes.length===0&&<Empty icon="🧾" msg="Tus remitos aparecerán acá" t={t} fs={fs}/>}
    {[...comprobantes].reverse().map(c=><Card key={c.id} t={t} onClick={()=>setView(c.id)}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><div style={{fontWeight:800,fontSize:fs,color:t.text}}>Remito #{String(c.numero).padStart(4,"0")}</div><div style={{fontSize:fs*.87,color:t.textMid}}>{c.cliente} · {c.fecha}</div></div><div style={{fontSize:fs*1.2,fontWeight:900,color:t.accent}}>${fmtC(c.total)}</div></div></Card>)}
    {showForm&&<Modal t={t} title="Nuevo remito" onClose={()=>setShow(false)} fs={fs}>
      <Inp label="Cliente *" value={form.cliente} onChange={v=>set("cliente",v)} placeholder="Nombre del cliente" t={t} fs={fs} error={!!errors.cliente} maxLength={FL.NOMBRE}/><ErrMsg m={errors.cliente} t={t}/>
      <div style={{marginBottom:10}}>
        <button onClick={()=>setShowClienteExtra(x=>!x)} style={{background:"none",border:`1.5px dashed ${t.cardBorder}`,borderRadius:8,padding:"5px 12px",fontSize:fs*.8,color:t.textMid,cursor:"pointer",fontFamily:"inherit"}}>
          {showClienteExtra?"▲ Ocultar":"▼ + Datos del cliente (dirección, tel, CUIT)"}
        </button>
      </div>
      {showClienteExtra&&<div style={{background:t.bg,borderRadius:12,padding:12,marginBottom:10}}>
        <Inp label="Dirección" value={form.clienteDireccion} onChange={v=>set("clienteDireccion",v)} placeholder="Calle 123" t={t} fs={fs} maxLength={FL.DIRECCION}/>
        <Inp label="Localidad" value={form.clienteLocalidad} onChange={v=>set("clienteLocalidad",v)} placeholder="Ciudad" t={t} fs={fs} maxLength={FL.NOMBRE}/>
        <Inp label="Teléfono" value={form.clienteTel} onChange={v=>set("clienteTel",v)} placeholder="+54..." t={t} fs={fs} maxLength={FL.TEL}/>
        <Inp label="CUIT / CUIL" value={form.clienteCuit} onChange={v=>set("clienteCuit",v)} placeholder="20-12345678-9" t={t} fs={fs} maxLength={FL.CUIT}/>
      </div>}
      <div style={{fontSize:fs*.87,fontWeight:800,color:t.textMid,margin:"10px 0 8px"}}>Productos / servicios</div><ErrMsg m={errors.items} t={t}/>
      {form.items.map(i=><div key={i.id} style={{display:"flex",justifyContent:"space-between",background:t.accentSoft,borderRadius:8,padding:"6px 10px",marginBottom:5,fontSize:fs*.87}}><span>{i.desc} × {i.qty}</span><span>${fmtC(i.qty*i.precio)}<span onClick={()=>setForm(p=>({...p,items:p.items.filter(x=>x.id!==i.id)}))} style={{color:t.danger,cursor:"pointer",marginLeft:8}}>✕</span></span></div>)}
      {/* Agregar manual */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 56px 78px",gap:8}}>
        <div><Inp value={addItem.desc} onChange={v=>setAddItem(p=>({...p,desc:v}))} placeholder="Descripción manual" t={t} fs={fs} error={!!iErr.desc} maxLength={FL.DESCRIPCION}/><ErrMsg m={iErr.desc} t={t}/></div>
        <div><Inp value={addItem.qty} onChange={v=>setAddItem(p=>({...p,qty:v}))} type="number" placeholder="Cant" t={t} fs={fs} error={!!iErr.qty}/><ErrMsg m={iErr.qty} t={t}/></div>
        <div><Inp value={addItem.precio} onChange={v=>setAddItem(p=>({...p,precio:v}))} type="number" placeholder="Precio" t={t} fs={fs} error={!!iErr.precio}/><ErrMsg m={iErr.precio} t={t}/></div>
      </div>
      <Btn t={t} variant="secondary" small fs={fs} onClick={addI}>+ Agregar manual</Btn>
      {form.items.length>0&&<div style={{background:t.accentSoft,borderRadius:12,padding:"10px 14px",margin:"12px 0",fontSize:fs,fontWeight:800,color:t.accent,textAlign:"right"}}>Total: ${fmtC(total)}</div>}
      <Sel label="Método de pago" value={form.metodoPago} onChange={v=>set("metodoPago",v)} options={[{value:"",label:"Seleccionar…"},...PAYMENT_METHODS.map(p=>({value:p,label:p}))]} t={t} fs={fs}/>
      <TxtArea label="Notas (opcional)" value={form.notas} onChange={v=>set("notas",v)} placeholder="Observaciones…" t={t} fs={fs} maxLength={FL.NOTAS}/>
      <Toggle value={form.incluyeEnVentas} onChange={v=>set("incluyeEnVentas",v)} label="📊 Incluir en panel de ventas" t={t} fs={fs}/>
      <Btn t={t} fs={fs} onClick={save} style={{width:"100%"}}>Generar remito</Btn>
    </Modal>}
  </div>;
}

// ══ CONFIG ═══════════════════════════════════════════════════════════════════
function ConfigPanel({t,fs,onClose}){
  const {state,send}=useApp();
  const [tab,setTab]=useState("apariencia");
  const [nf,setNF]=useState({...state.negocio}); const [ne,setNE]=useState({});
  const [importMsg,setImportMsg]=useState(null); const [showGuia,setShowGuia]=useState(false);
  const importRef=useRef(); const logoRef=useRef();
  const setN=(f,v)=>{setNF(p=>({...p,[f]:v}));if(ne[f])setNE(p=>({...p,[f]:undefined}));};
  const toggleP=p=>setN("pagos",(nf.pagos||[]).includes(p)?nf.pagos.filter(x=>x!==p):[...(nf.pagos||[]),p]);
  const saveN=()=>{ const e=valNegocio(nf); if(!isOk(e)){setNE(e);return;} send(A.NEG_SET,nf); onClose(); };
  const handleLogo=e=>{ const f=e.target.files[0]; if(!f)return; if(f.size>2*1024*1024){alert("Máx 2 MB");return;} const rd=new FileReader(); rd.onload=ev=>setN("logo",ev.target.result); rd.readAsDataURL(f); };
  const handleExport=()=>{ try{ const data={version:"1.1",fecha:new Date().toISOString(),insumos:state.insumos,recetas:state.recetas,comprobantes:state.comprobantes,ventas:state.ventas,negocio:state.negocio}; const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="dulce-costo-backup-"+new Date().toLocaleDateString("es-AR").replace(/\//g,"-")+".json"; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); }catch(err){ alert("No se pudo exportar."); } };
  const handleImport=e=>{ const file=e.target.files[0]; if(!file)return; if(!file.name.endsWith(".json")){ setImportMsg({ok:false,txt:"El archivo debe ser .json"}); return; } const reader=new FileReader(); reader.onload=ev=>{ try{ const data=JSON.parse(ev.target.result); if(!data.version||!Array.isArray(data.insumos)){ setImportMsg({ok:false,txt:"Archivo inválido o corrupto."}); return; } if(Array.isArray(data.insumos))data.insumos.forEach(i=>send(A.INS_ADD,i)); if(Array.isArray(data.recetas))data.recetas.forEach(r=>send(A.REC_ADD,r)); if(Array.isArray(data.comprobantes))data.comprobantes.forEach(c=>send(A.COM_ADD,c)); if(data.negocio)send(A.NEG_SET,data.negocio); setImportMsg({ok:true,txt:"Importado: "+data.insumos.length+" insumos, "+data.recetas.length+" recetas."}); }catch(err){ setImportMsg({ok:false,txt:"Error al leer el archivo."}); } }; reader.readAsText(file); e.target.value=""; };
  const TABS=[{id:"apariencia",label:"🎨 App"},{id:"comercio",label:"🏪 Comercio"},{id:"datos",label:"💾 Datos"},{id:"legal",label:"📋 Legal"}];
  return <Modal t={t} title="⚙️ Configuración" onClose={onClose} fs={fs}>
    <div style={{display:"flex",gap:6,marginBottom:18,background:t.bg,padding:4,borderRadius:12}}>
      {TABS.map(tb=><button key={tb.id} onClick={()=>setTab(tb.id)} style={{flex:1,padding:"9px 4px",borderRadius:10,border:"none",background:tab===tb.id?t.card:"transparent",color:tab===tb.id?t.text:t.textLight,fontWeight:800,fontSize:fs*.8,cursor:"pointer",fontFamily:"inherit",boxShadow:tab===tb.id?`0 2px 8px ${t.shadow}`:"none",transition:"all .15s"}}>{tb.label}</button>)}
    </div>
    {tab==="apariencia"&&<div>
      {/* Theme selector */}
      <div style={{background:t.bg,borderRadius:14,padding:14,marginBottom:14}}>
        <div style={{fontSize:fs*.87,fontWeight:800,color:t.textMid,marginBottom:12}}>🎨 Tema de color</div>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {THEME_OPTIONS.map(({id,label,preview})=>{
            const active=(state.settings.themeId||"rosado")===id;
            return <button key={id} onClick={()=>send(A.SET_UPD,{themeId:id,nightMode:id.startsWith("noche")})}
              style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",borderRadius:12,border:`2px solid ${active?t.accent:t.cardBorder}`,background:active?t.accentSoft:"transparent",cursor:"pointer",fontFamily:"inherit",transition:"all .15s",textAlign:"left"}}>
              <div style={{width:28,height:28,borderRadius:"50%",background:preview,flexShrink:0,border:"2px solid rgba(0,0,0,.08)",boxShadow:"0 2px 6px rgba(0,0,0,.12)"}}/>
              <span style={{fontSize:fs*.93,fontWeight:active?900:700,color:active?t.accentDark:t.textMid}}>{label}</span>
              {active&&<span style={{marginLeft:"auto",color:t.accent,fontWeight:900,fontSize:fs}}>✓</span>}
            </button>;
          })}
        </div>
      </div>
      {/* Font size */}
      <div style={{background:t.bg,borderRadius:14,padding:14}}><div style={{fontSize:fs*.87,fontWeight:800,color:t.textMid,marginBottom:10}}>🔤 Tamaño de texto</div><div style={{display:"flex",gap:8}}>{FONT_SIZES.map(({value,label})=><button key={value} onClick={()=>send(A.SET_UPD,{fontSize:value})} style={{flex:1,padding:"10px 4px",borderRadius:12,border:`2px solid ${state.settings.fontSize===value?t.accent:t.cardBorder}`,background:state.settings.fontSize===value?t.accentSoft:"transparent",color:state.settings.fontSize===value?t.accentDark:t.textMid,fontWeight:800,fontSize:value,cursor:"pointer",fontFamily:"inherit",transition:"all .15s"}}>{label}</button>)}</div></div>
    </div>}
    {tab==="comercio"&&<div>
      <div style={{background:t.bg,borderRadius:14,padding:14,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.accent,marginBottom:12,textTransform:"uppercase"}}>🏷 Datos del negocio</div>
        <Inp label="Nombre *" value={nf.nombre||""} onChange={v=>setN("nombre",v)} placeholder="Dulce & Cía." t={t} fs={fs} error={!!ne.nombre} maxLength={FL.NOMBRE}/><ErrMsg m={ne.nombre} t={t}/>
        <Inp label="CUIT / CUIL" value={nf.cuit||""} onChange={v=>setN("cuit",v)} placeholder="20-12345678-9" t={t} fs={fs} maxLength={FL.CUIT}/>
        <Inp label="Dirección" value={nf.direccion||""} onChange={v=>setN("direccion",v)} placeholder="Calle Falsa 123" t={t} fs={fs} maxLength={FL.DIRECCION}/>
        <Inp label="Teléfono / WhatsApp" value={nf.tel||""} onChange={v=>setN("tel",v)} placeholder="+54 9 11 1234-5678" t={t} fs={fs} maxLength={FL.TEL}/>
        <div style={{background:t.accentSoft,borderRadius:10,padding:"8px 12px",marginBottom:10,fontSize:fs*.8,color:t.accentDark}}>🔒 El logo en remitos está disponible en la versión Pro.</div>
      </div>
      <div style={{background:t.bg,borderRadius:14,padding:14,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.lavender,marginBottom:12,textTransform:"uppercase"}}>📱 Redes sociales</div>
        <Inp label="📷 Instagram (sin @)" value={nf.instagram||""} onChange={v=>setN("instagram",v)} placeholder="tu_negocio" t={t} fs={fs} maxLength={FL.SOCIAL}/>
        <Inp label="👤 Facebook" value={nf.facebook||""} onChange={v=>setN("facebook",v)} placeholder="tu.negocio" t={t} fs={fs} maxLength={FL.SOCIAL}/>
      </div>
      <div style={{background:t.bg,borderRadius:14,padding:14,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.lavender,marginBottom:12,textTransform:"uppercase"}}>💳 Medios de pago</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:12}}>{PAYMENT_METHODS.map(p=><Tag key={p} active={(nf.pagos||[]).includes(p)} onClick={()=>toggleP(p)} t={t} fs={fs}>{p}</Tag>)}</div>
        <Inp label="Alias / CBU" value={nf.alias||""} onChange={v=>setN("alias",v)} placeholder="tu.alias.mp" t={t} fs={fs} maxLength={FL.ALIAS}/>
      </div>
      <Btn t={t} fs={fs} onClick={saveN} style={{width:"100%"}}>Guardar cambios</Btn>
    </div>}
    {tab==="legal"&&<div>
      {/* Términos de uso */}
      <div style={{background:t.bg,borderRadius:14,padding:16,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.accent,marginBottom:12,textTransform:"uppercase"}}>📄 Términos de uso</div>
        <div style={{fontSize:fs*.87,color:t.textMid,lineHeight:1.7}}>
          <p style={{margin:"0 0 10px"}}>Al utilizar <strong style={{color:t.text}}>Dulce Costo</strong> aceptás los siguientes términos:</p>
          <p style={{margin:"0 0 10px"}}>🔢 <strong style={{color:t.text}}>Cálculos orientativos:</strong> Los cálculos de costos, precios y ganancias que genera esta aplicación son <strong style={{color:t.accent}}>estimativos y de carácter orientativo</strong>. No constituyen asesoramiento financiero, contable ni impositivo.</p>
          <p style={{margin:"0 0 10px"}}>⚠️ <strong style={{color:t.text}}>Responsabilidad del usuario:</strong> El uso de los resultados obtenidos es responsabilidad exclusiva del usuario. Dulce Costo no se responsabiliza por decisiones comerciales, pérdidas económicas ni errores derivados del uso de la aplicación.</p>
          <p style={{margin:"0 0 10px"}}>✏️ <strong style={{color:t.text}}>Datos ingresados:</strong> La exactitud de los resultados depende de los datos ingresados por el usuario. Se recomienda verificar los valores con un profesional contable o impositivo ante dudas.</p>
          <p style={{margin:"0 0 10px"}}>🔄 <strong style={{color:t.text}}>Modificaciones:</strong> Nos reservamos el derecho de modificar las funciones de la aplicación en cualquier momento para mejorar su funcionamiento o adecuarla a requerimientos legales.</p>
          <p style={{margin:0}}>📅 <strong style={{color:t.text}}>Versión:</strong> Dulce Costo v1.0 — 2025</p>
        </div>
      </div>

      {/* Política de privacidad */}
      <div style={{background:t.bg,borderRadius:14,padding:16,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.lavender,marginBottom:12,textTransform:"uppercase"}}>🔒 Política de privacidad</div>
        <div style={{fontSize:fs*.87,color:t.textMid,lineHeight:1.7}}>
          <p style={{margin:"0 0 10px"}}>Tu privacidad es importante. Por eso:</p>
          <p style={{margin:"0 0 10px"}}>📱 <strong style={{color:t.text}}>Almacenamiento local:</strong> Todos los datos que ingresás (insumos, recetas, remitos, datos del negocio) se guardan <strong style={{color:t.accent}}>únicamente en tu dispositivo</strong>, en el almacenamiento local del navegador. No se envían a ningún servidor externo.</p>
          <p style={{margin:"0 0 10px"}}>🚫 <strong style={{color:t.text}}>Sin registro:</strong> No requerimos cuenta de usuario, email ni ningún dato personal para usar la aplicación.</p>
          <p style={{margin:"0 0 10px"}}>🌐 <strong style={{color:t.text}}>Sin rastreo:</strong> No utilizamos cookies de seguimiento ni herramientas de analítica que recopilen datos personales.</p>
          <p style={{margin:"0 0 10px"}}>💾 <strong style={{color:t.text}}>Control de datos:</strong> Podés exportar, importar o eliminar tus datos en cualquier momento desde la pestaña <em>Datos</em> de esta misma configuración.</p>
          <p style={{margin:"0 0 10px"}}>🤝 <strong style={{color:t.text}}>Sin terceros:</strong> No compartimos ni vendemos ningún dato a terceros.</p>
          <p style={{margin:0}}>📬 <strong style={{color:t.text}}>Contacto:</strong> Ante cualquier consulta sobre el uso de tus datos, podés contactarnos a través de los canales indicados en la configuración de tu negocio.</p>
        </div>
      </div>

      {/* Descargo de responsabilidad */}
      <div style={{background:t.lavenderSoft,borderRadius:14,padding:14,border:`2px solid ${t.cardBorder}`,marginBottom:14}}>
        <div style={{fontSize:fs*.87,color:t.lavenderDark,lineHeight:1.6,fontStyle:"italic",textAlign:"center"}}>
          Dulce Costo es una herramienta de gestión para emprendimientos. Los resultados son orientativos. Ante decisiones importantes, consultá con un profesional. 🍰
        </div>
      </div>

    </div>}

    {tab==="datos"&&<div>
      <div style={{background:`linear-gradient(135deg,${t.accentSoft},${t.lavenderSoft})`,borderRadius:16,padding:20,marginBottom:14,textAlign:"center",border:`2px solid ${t.cardBorder}`}}>
        <div style={{fontSize:40,marginBottom:10}}>💎</div>
        <div style={{fontFamily:"'Nunito',sans-serif",fontSize:fs*1.15,fontWeight:900,color:t.text,marginBottom:8}}>Función Pro</div>
        <p style={{fontSize:fs*.87,color:t.textMid,margin:"0 0 14px",lineHeight:1.6}}>La exportación de datos, panel de ventas, remitos ilimitados y más están disponibles en <strong>Dulce Costo Pro</strong>.</p>
        <div style={{background:t.card,borderRadius:12,padding:"12px 14px",fontSize:fs*.87,color:t.textMid,lineHeight:1.8,textAlign:"left"}}>
          ✅ Remitos ilimitados con PDF<br/>
          ✅ Panel de ventas y gráficos<br/>
          ✅ Exportar e importar datos<br/>
          ✅ Logo en remitos<br/>
          ✅ Agregar desde recetas en remitos
        </div>
      </div>
    </div>}
        {tab==="legal"&&<div>
      {/* Términos de uso */}
      <div style={{background:t.bg,borderRadius:14,padding:16,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.accent,marginBottom:12,textTransform:"uppercase"}}>📄 Términos de uso</div>
        <div style={{fontSize:fs*.87,color:t.textMid,lineHeight:1.7}}>
          <p style={{margin:"0 0 10px"}}>Al utilizar <strong style={{color:t.text}}>Dulce Costo</strong> aceptás los siguientes términos:</p>
          <p style={{margin:"0 0 10px"}}>🔢 <strong style={{color:t.text}}>Cálculos orientativos:</strong> Los cálculos de costos, precios y ganancias que genera esta aplicación son <strong style={{color:t.accent}}>estimativos y de carácter orientativo</strong>. No constituyen asesoramiento financiero, contable ni impositivo.</p>
          <p style={{margin:"0 0 10px"}}>⚠️ <strong style={{color:t.text}}>Responsabilidad del usuario:</strong> El uso de los resultados obtenidos es responsabilidad exclusiva del usuario. Dulce Costo no se responsabiliza por decisiones comerciales, pérdidas económicas ni errores derivados del uso de la aplicación.</p>
          <p style={{margin:"0 0 10px"}}>✏️ <strong style={{color:t.text}}>Datos ingresados:</strong> La exactitud de los resultados depende de los datos ingresados por el usuario. Se recomienda verificar los valores con un profesional contable o impositivo ante dudas.</p>
          <p style={{margin:"0 0 10px"}}>🔄 <strong style={{color:t.text}}>Modificaciones:</strong> Nos reservamos el derecho de modificar las funciones de la aplicación en cualquier momento para mejorar su funcionamiento o adecuarla a requerimientos legales.</p>
          <p style={{margin:0}}>📅 <strong style={{color:t.text}}>Versión:</strong> Dulce Costo v1.0 — 2025</p>
        </div>
      </div>

      {/* Política de privacidad */}
      <div style={{background:t.bg,borderRadius:14,padding:16,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.lavender,marginBottom:12,textTransform:"uppercase"}}>🔒 Política de privacidad</div>
        <div style={{fontSize:fs*.87,color:t.textMid,lineHeight:1.7}}>
          <p style={{margin:"0 0 10px"}}>Tu privacidad es importante. Por eso:</p>
          <p style={{margin:"0 0 10px"}}>📱 <strong style={{color:t.text}}>Almacenamiento local:</strong> Todos los datos que ingresás (insumos, recetas, remitos, datos del negocio) se guardan <strong style={{color:t.accent}}>únicamente en tu dispositivo</strong>, en el almacenamiento local del navegador. No se envían a ningún servidor externo.</p>
          <p style={{margin:"0 0 10px"}}>🚫 <strong style={{color:t.text}}>Sin registro:</strong> No requerimos cuenta de usuario, email ni ningún dato personal para usar la aplicación.</p>
          <p style={{margin:"0 0 10px"}}>🌐 <strong style={{color:t.text}}>Sin rastreo:</strong> No utilizamos cookies de seguimiento ni herramientas de analítica que recopilen datos personales.</p>
          <p style={{margin:"0 0 10px"}}>💾 <strong style={{color:t.text}}>Control de datos:</strong> Podés exportar, importar o eliminar tus datos en cualquier momento desde la pestaña <em>Datos</em> de esta misma configuración.</p>
          <p style={{margin:"0 0 10px"}}>🤝 <strong style={{color:t.text}}>Sin terceros:</strong> No compartimos ni vendemos ningún dato a terceros.</p>
          <p style={{margin:0}}>📬 <strong style={{color:t.text}}>Contacto:</strong> Ante cualquier consulta sobre el uso de tus datos, podés contactarnos a través de los canales indicados en la configuración de tu negocio.</p>
        </div>
      </div>

      {/* Descargo de responsabilidad */}
      <div style={{background:t.lavenderSoft,borderRadius:14,padding:14,border:`2px solid ${t.cardBorder}`,marginBottom:14}}>
        <div style={{fontSize:fs*.87,color:t.lavenderDark,lineHeight:1.6,fontStyle:"italic",textAlign:"center"}}>
          Dulce Costo es una herramienta de gestión para emprendimientos. Los resultados son orientativos. Ante decisiones importantes, consultá con un profesional. 🍰
        </div>
      </div>

    </div>}

    {tab==="datos"&&<div>
      <div style={{background:t.bg,borderRadius:14,padding:16,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.accent,marginBottom:6,textTransform:"uppercase"}}>📤 Exportar mis datos</div>
        <p style={{fontSize:fs*.87,color:t.textMid,margin:"0 0 12px",lineHeight:1.5}}>Descargá un archivo con todos tus datos para hacer un respaldo o pasarlos a otro dispositivo.</p>
        <div style={{background:t.accentSoft,borderRadius:10,padding:"10px 12px",marginBottom:12,fontSize:fs*.8,color:t.accentDark}}>📊 {state.insumos.length} insumos · {state.recetas.length} recetas · {state.comprobantes.length} remitos · {state.ventas.length} ventas</div>
        <Btn t={t} fs={fs} onClick={handleExport} style={{width:"100%"}}>⬇️ Descargar backup (.json)</Btn>
      </div>
      <div style={{background:t.bg,borderRadius:14,padding:16,marginBottom:14}}>
        <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.lavender,marginBottom:6,textTransform:"uppercase"}}>📥 Importar datos</div>
        <p style={{fontSize:fs*.87,color:t.textMid,margin:"0 0 12px",lineHeight:1.5}}>Seleccioná un archivo de backup de Dulce Costo para cargar tus datos en este dispositivo.</p>
        <input type="file" accept=".json" ref={importRef} style={{display:"none"}} onChange={handleImport}/>
        <Btn t={t} fs={fs} variant="lavender" onClick={()=>importRef.current.click()} style={{width:"100%"}}>⬆️ Seleccionar archivo (.json)</Btn>
        {importMsg&&<div style={{marginTop:10,padding:"10px 12px",borderRadius:10,background:importMsg.ok?t.lavenderSoft:t.accentSoft,fontSize:fs*.87,color:importMsg.ok?t.lavenderDark:t.accentDark,fontWeight:700}}>{importMsg.txt}</div>}
      </div>
      <div style={{background:t.bg,borderRadius:14,padding:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer"}} onClick={()=>setShowGuia(g=>!g)}>
          <div style={{fontSize:fs*.78,fontWeight:900,letterSpacing:1,color:t.lavender,textTransform:"uppercase"}}>📖 ¿Cómo sincronizar?</div>
          <span style={{fontSize:fs,color:t.lavender,fontWeight:800}}>{showGuia?"▲":"▼"}</span>
        </div>
        {showGuia&&<div style={{marginTop:12}}>
          <div style={{fontWeight:900,fontSize:fs,color:t.text,marginBottom:8}}>🖥️ Computadora → Celular</div>
          {[["1","Abrí Dulce Costo en la computadora"],["2","⚙️ → 💾 Datos → Descargar backup"],["3","El archivo .json se guarda en Descargas"],["4","Envialo al celular por WhatsApp, Drive o email"],["5","En el celular: ⚙️ → 💾 Datos → Seleccionar archivo"]].map(([n,txt])=><div key={n} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}><div style={{minWidth:24,height:24,borderRadius:"50%",background:t.accentSoft,color:t.accentDark,fontWeight:900,fontSize:fs*.8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{n}</div><div style={{fontSize:fs*.87,color:t.textMid,lineHeight:1.5}}>{txt}</div></div>)}
          <div style={{height:1,background:t.cardBorder,margin:"12px 0"}}/>
          <div style={{fontWeight:900,fontSize:fs,color:t.text,marginBottom:8}}>📱 Celular → Computadora</div>
          {[["1","Abrí Dulce Costo en el celular"],["2","⚙️ → 💾 Datos → Descargar backup"],["3","Envialo a la computadora por WhatsApp Web o Drive"],["4","En la computadora: ⚙️ → 💾 Datos → Seleccionar archivo"]].map(([n,txt])=><div key={n} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}><div style={{minWidth:24,height:24,borderRadius:"50%",background:t.lavenderSoft,color:t.lavenderDark,fontWeight:900,fontSize:fs*.8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{n}</div><div style={{fontSize:fs*.87,color:t.textMid,lineHeight:1.5}}>{txt}</div></div>)}
          <div style={{background:t.lavenderSoft,borderRadius:10,padding:"10px 12px",fontSize:fs*.8,color:t.lavenderDark,lineHeight:1.5,marginTop:8}}>💡 <strong>Tip:</strong> Guardá el backup en Google Drive o iCloud para tenerlo disponible desde cualquier dispositivo.</div>
        </div>}
      </div>
    </div>}
  </Modal>;
}

// ══ HOME ═════════════════════════════════════════════════════════════════════
const MODS=[{id:"insumos",label:"Insumos",desc:"Ingredientes y precios",bgL:"#fde8ee",bgD:"#4a2835",Icon:IcoInsumos},{id:"recetas",label:"Recetas",desc:"Tus preparaciones",bgL:"#fef0e8",bgD:"#4a3025",Icon:IcoRecetas},{id:"calculadora",label:"Calculadora",desc:"Costos y precios",bgL:"#f0e8f8",bgD:"#3a2845",Icon:IcoCalc},{id:"facturacion",label:"Facturación",desc:"Remitos y comprobantes",bgL:"#e8f4ee",bgD:"#1e3028",Icon:IcoFact}];
function Home({t,fs,counts,onNav,desk}){
  return <div style={{animation:"fadeIn .4s ease"}}>
    <div style={{textAlign:"center",marginBottom:desk?36:24,paddingTop:4}}>
      <div style={{fontSize:fs*.8,color:t.textLight,letterSpacing:2,textTransform:"uppercase",marginBottom:5}}>Tu asistente de repostería</div>
      <div style={{fontSize:fs*.93,color:t.textMid,fontStyle:"italic"}}>Calculá, creá y vendé con amor ♥</div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:desk?"repeat(4,1fr)":"repeat(2,1fr)",gap:desk?16:12}}>
      {MODS.map(({id,label,desc,bgL,bgD,Icon},i)=><div key={id} role="button" tabIndex={0} onClick={()=>onNav(id)} onKeyDown={e=>e.key==="Enter"&&onNav(id)}
        style={{background:t.night?bgD:bgL,borderRadius:20,border:`2px solid ${t.cardBorder}`,boxShadow:`0 4px 18px ${t.shadow}`,padding:desk?"28px 16px 22px":"18px 12px 16px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",animation:`fadeIn .45s ease ${i*.07}s both`,transition:"transform .18s,box-shadow .18s"}}
        onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px) scale(1.02)";e.currentTarget.style.boxShadow=`0 10px 30px ${t.shadow}`;}}
        onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow=`0 4px 18px ${t.shadow}`;}}>
        <Icon size={desk?68:60}/>
        <div style={{fontFamily:"'Nunito',sans-serif",fontSize:fs,fontWeight:900,color:t.text,marginTop:8,marginBottom:2,textAlign:"center"}}>{label}</div>
        <div style={{fontSize:fs*.75,color:t.textLight,textAlign:"center"}}>{desc}</div>

      </div>)}
    </div>
    <div style={{textAlign:"center",marginTop:28,fontSize:fs*.8,color:t.textLight}}>Hecho con ♥ para tu emprendimiento</div>
  </div>;
}

// ══ APP ROOT ═════════════════════════════════════════════════════════════════
const TITLES={insumos:"Insumos",recetas:"Recetas",calculadora:"Calculadora",facturacion:"Facturación"};
function Inner(){
  const {state}=useApp();
  const {onboarding,insumos,recetas,comprobantes,settings}=state;
  const themeId=settings.themeId||(settings.nightMode?"noche_rosado":"rosado");
  const t=getTheme(themeId); const fs=settings.fontSize;
  const [page,setPage]=useState("home"); const [showCfg,setShowCfg]=useState(false);
  const ww=useWindowWidth(); const desk=isDesktop(ww);
  if(!onboarding.completed)return <Onboarding t={t} fs={fs}/>;
  const counts={insumos:insumos.length,recetas:recetas.length,calculadora:0,facturacion:comprobantes.length};
  return <>
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800;900&display=swap');
      *,*::before,*::after{box-sizing:border-box;}
      body{margin:0;padding:0;-webkit-font-smoothing:antialiased;background:${t.bg};}
      @keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
      @keyframes slideUp{from{transform:translateY(60px);opacity:0}to{transform:none;opacity:1}}
      *{-webkit-tap-highlight-color:transparent;}
      input,select,textarea{-webkit-appearance:none;}
      input[type=range]{height:6px;border-radius:3px;}
      ::-webkit-scrollbar{width:4px;}
      ::-webkit-scrollbar-thumb{border-radius:4px;background:${t.cardBorder};}
    `}</style>
    <div style={{minHeight:"100vh",background:t.bg,fontFamily:"'Nunito',sans-serif",fontSize:fs,color:t.text,transition:"background .3s,color .3s"}}>
      <header style={{position:"sticky",top:0,zIndex:100,background:t.headerBg,backdropFilter:"blur(14px)",borderBottom:`2px solid ${t.cardBorder}`,padding:desk?"12px 40px":"10px 16px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {page!=="home"&&<button aria-label="Volver" onClick={()=>setPage("home")} style={{background:t.accentSoft,border:"none",borderRadius:12,width:42,height:42,fontSize:22,cursor:"pointer",color:t.accentDark,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,flexShrink:0,transition:"background .15s"}} onMouseEnter={e=>e.currentTarget.style.background=t.cardBorder} onMouseLeave={e=>e.currentTarget.style.background=t.accentSoft}>‹</button>}
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <Logo height={desk?40:page==="home"?32:26}/>
            {page!=="home"&&<span style={{fontSize:fs*.8,color:t.textLight,letterSpacing:1,textTransform:"uppercase"}}>/ {TITLES[page]}</span>}
          </div>
        </div>
        <button aria-label="Configuración" onClick={()=>setShowCfg(true)} style={{background:t.accentSoft,border:"none",borderRadius:12,padding:"9px 12px",cursor:"pointer",fontSize:18,transition:"background .15s"}} onMouseEnter={e=>e.currentTarget.style.background=t.cardBorder} onMouseLeave={e=>e.currentTarget.style.background=t.accentSoft}>⚙️</button>
      </header>
      <main style={{padding:desk?"32px 40px 56px":"20px 16px 56px",maxWidth:desk?1100:600,margin:"0 auto"}}>
        {page==="home"        &&<Home t={t} fs={fs} counts={counts} onNav={setPage} desk={desk}/>}
        {page==="insumos"     &&<ModInsumos     t={t} fs={fs} desk={desk}/>}
        {page==="recetas"     &&<ModRecetas     t={t} fs={fs} desk={desk}/>}
        {page==="calculadora" &&<ModCalculadora t={t} fs={fs} desk={desk}/>}
        {page==="facturacion" &&<ModFacturacion t={t} fs={fs} desk={desk}/>}
      </main>
    </div>
    {showCfg&&<ConfigPanel t={t} fs={fs} onClose={()=>setShowCfg(false)}/>}
  </>;
}

export default function App(){
  return <AppProvider><Inner/></AppProvider>;
}
