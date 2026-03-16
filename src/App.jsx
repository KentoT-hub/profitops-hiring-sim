import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Cell, ResponsiveContainer, ReferenceLine, PieChart, Pie,
} from "recharts";
import {
  Upload, FileSpreadsheet, ArrowUpRight, ArrowDownRight,
  TrendingUp, UserPlus, DollarSign,
  AlertTriangle, Info, ChevronsLeft, ChevronsRight, Bell, HelpCircle, User, LogOut,
  ChevronDown, ChevronUp, Calendar, Clock, Building2, Award,
  ExternalLink, BarChart3,
  Copy, Check, GitBranch, Users, Cog,
} from "lucide-react";
import * as Papa from "papaparse";

/* ═══════════════════════════════════════════════
   DESIGN SYSTEM — v4 unified with profit-dashboard
   ═══════════════════════════════════════════════ */
const C = {
  brand: "#2B7AC6", brandBg: "rgba(43,122,198,0.1)",
  dark: "#1B2A4A", success: "#22C55E", successBg: "rgba(34,197,94,0.12)",
  danger: "#EF4444", dangerBg: "rgba(239,68,68,0.08)", dangerBgSolid: "#FEF2F2",
  warning: "#F59E0B", warningBg: "rgba(245,158,11,0.10)",
  bg: "#F8FAFC", card: "#FFFFFF", text: "#1E293B", sub: "#64748B",
  border: "#E2E8F0", gray: "#94A3B8", grayLight: "#F1F5F9",
};
const LOGO_URL = "https://www.rice-cloud.info/wp-content/themes/webinus-template/images/common/logo-d.webp";
const globalCSS = "@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap');*{box-sizing:border-box;margin:0;padding:0}body{background:" + C.bg + "}@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}@keyframes slideUp{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}.mono{font-family:'IBM Plex Mono',monospace}::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:" + C.border + ";border-radius:3px}select:hover{border-color:" + C.brand + " !important}";

/* ═══════════════════════════════════════════════
   SAMPLE DATA — seededRandom(42)
   ═══════════════════════════════════════════════ */
function seededRandom(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const DEPTS = ["SaaS事業部", "コンサルティング事業部", "DX推進課", "管理本部"];
const MONTHS_24 = ["2024-04","2024-05","2024-06","2024-07","2024-08","2024-09","2024-10","2024-11","2024-12","2025-01","2025-02","2025-03","2025-04","2025-05","2025-06","2025-07","2025-08","2025-09","2025-10","2025-11","2025-12","2026-01","2026-02","2026-03"];

function generateCompanyBaseline() {
  const rng = seededRandom(42);
  const dCfg = {
    "SaaS事業部": { rb: 5500, rg: 200, rs: [.92,.95,1.05,1,.88,.98,1.08,1.1,.95,1.02,.97,1.12], cr: .25, hc: 18, sal: 550 },
    "コンサルティング事業部": { rb: 3200, rg: 40, rs: [.9,.95,1.1,1.05,.85,.95,1.08,1.12,.92,1,.98,1.15], cr: .55, hc: 12, sal: 620 },
    "DX推進課": { rb: 620, rg: 15, rs: [.85,.9,1,.95,.8,.88,1.05,1.1,.92,1,.95,1.08], cr: 1.15, hc: 5, sal: 480 },
    "管理本部": { rb: 0, rg: 0, rs: [1,1,1,1,1,1,1,1,1,1,1,1], cr: 0, hc: 8, sal: 450 },
  };
  const sCfg = {
    "SaaS事業部": { w: 380, r: 85, a: 220, f: 65, t: 42, tr: 28, s: 15, d: 95 },
    "コンサルティング事業部": { w: 520, r: 60, a: 45, f: 38, t: 18, tr: 85, s: 12, d: 25 },
    "DX推進課": { w: 180, r: 25, a: 60, f: 15, t: 22, tr: 35, s: 18, d: 40 },
    "管理本部": { w: 680, r: 180, a: 10, f: 45, t: 35, tr: 15, s: 22, d: 120 },
  };
  const rn = (b, v) => b * (1 + (rng() - .5) * 2 * v);
  const monthly = MONTHS_24.map((m, mi) => {
    let tR = 0, tC = 0, tS = 0, tW = 0;
    const dd = {};
    DEPTS.forEach(d => {
      const c = dCfg[d], sg = sCfg[d];
      const rev = c.rb > 0 ? Math.round(rn((c.rb + c.rg * mi) * c.rs[mi % 12], .05)) : 0;
      const cogs = c.rb > 0 ? Math.round(rev * rn(c.cr, .04)) : 0;
      const wg = Math.round(rn(sg.w, .08));
      const sgT = wg + [sg.r, sg.a, sg.f, sg.t, sg.tr, sg.s, sg.d].reduce((s, b) => s + Math.round(rn(b, .08)), 0);
      tR += rev; tC += cogs; tS += sgT; tW += wg;
      dd[d] = { rev, cogs, sga: sgT, gp: rev - cogs, op: rev - cogs - sgT, wages: wg, hc: c.hc };
    });
    return { month: m, label: m.slice(2, 4) + "/" + parseInt(m.slice(5)), tR, tC, tS, tW, gp: tR - tC, op: tR - tC - tS, dd };
  });
  const r6 = monthly.slice(-6);
  const aR = Math.round(r6.reduce((s, m) => s + m.tR, 0) / 6);
  const aGP = Math.round(r6.reduce((s, m) => s + m.gp, 0) / 6);
  const aOP = Math.round(r6.reduce((s, m) => s + m.op, 0) / 6);
  const aW = Math.round(r6.reduce((s, m) => s + m.tW, 0) / 6);
  const gpR = aGP / aR;
  const tHC = Object.values(dCfg).reduce((s, d) => s + d.hc, 0);
  const pcR = Math.round(aR / tHC);
  const lcR = aW / aR;
  const aFC = Math.round(r6.reduce((s, m) => { let fc = 0; DEPTS.forEach(d => { fc += m.dd[d].wages + Math.round(m.dd[d].sga * .35); }); return s + fc; }, 0) / 6);
  return { monthly, aR, aGP, aOP, gpR, tHC, pcR, lcR, aFC, dCfg };
}

/* ═══════════════════════════════════════════════
   COST CALCULATION ENGINE
   ═══════════════════════════════════════════════ */
const SI_RATE = .1505;
const DEF_BONUS = 2;
const RECRUIT_RATE = .30;

function calcCost(sal, bonus, cnt, siRate = SI_RATE) {
  const mBase = sal / 12, mBonus = sal * (bonus / 12) / 12;
  const mSI = (mBase + mBonus) * siRate, mTot = mBase + mBonus + mSI;
  return {
    mPP: Math.round(mTot), mT: Math.round(mTot * cnt),
    aPP: Math.round(mTot * 12), aT: Math.round(mTot * 12 * cnt),
    recCost: Math.round(sal * RECRUIT_RATE * cnt),
    mult: (1 + bonus / 12 + siRate * (1 + bonus / 12)),
    bd: { base: Math.round(mBase * cnt), bonus: Math.round(mBonus * cnt), si: Math.round(mSI * cnt) },
  };
}

function simPhased(cost1, cost2, start1, start2, cnt1, cnt2, expRPP, gpR, ramp) {
  const ms = []; let cum = -(cost1.recCost + cost2.recCost), pb = null;
  for (let i = 0; i < 12; i++) {
    let aC = 0, aR = 0;
    const msh1 = i - start1;
    if (msh1 >= 0) { aC += cost1.mT; aR += Math.round(expRPP * cnt1 * (ramp[Math.min(msh1, ramp.length - 1)] || 1)); }
    const msh2 = i - start2;
    if (msh2 >= 0) { aC += cost2.mT; aR += Math.round(expRPP * cnt2 * (ramp[Math.min(msh2, ramp.length - 1)] || 1)); }
    const aGP = Math.round(aR * gpR), net = aGP - aC;
    cum += net;
    if (pb === null && cum >= 0 && (msh1 >= 0 || msh2 >= 0)) pb = i;
    ms.push({ m: i + 1, label: `${i + 1}ヶ月目`, aC, aR, aGP, net, cum });
  }
  return { ms, pb };
}

/* ═══════════════════════════════════════════════
   PRESETS
   ═══════════════════════════════════════════════ */
const PRESETS = [
  { label: "営業2名", cnt: 2, sal: 500, dept: "SaaS事業部", rev: 100 },
  { label: "エンジニア3名", cnt: 3, sal: 600, dept: "DX推進課", rev: 80 },
  { label: "コンサル1名", cnt: 1, sal: 700, dept: "コンサルティング事業部", rev: 120 },
];

/* ═══════════════════════════════════════════════
   UI PRIMITIVES — v4 design system
   ═══════════════════════════════════════════════ */
function fmtShort(n) {
  if (n == null || isNaN(n)) return "¥0";
  const abs = Math.abs(n);
  if (abs >= 1e8) return (n < 0 ? "-" : "") + "¥" + (abs / 1e8).toFixed(1) + "億";
  if (abs >= 1e4) return (n < 0 ? "-" : "") + "¥" + Math.round(abs / 1e4).toLocaleString("ja-JP") + "万";
  return (n < 0 ? "-¥" : "¥") + Math.abs(Math.round(n)).toLocaleString("ja-JP");
}
function fmtFull(n) {
  if (n == null || isNaN(n)) return "¥0";
  const abs = Math.abs(Math.round(n));
  return (n < 0 ? "-¥" : "¥") + abs.toLocaleString("ja-JP");
}

function AnimNum({ value, prefix = "", suffix = "", duration = 600, style = {} }) {
  const [disp, setDisp] = useState(value); const prev = useRef(value);
  useEffect(() => {
    const f = prev.current, t = value; if (f === t) return;
    const s = performance.now();
    const step = ts => { const p = Math.min((ts - s) / duration, 1); setDisp(Math.round(f + (t - f) * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); prev.current = t;
  }, [value, duration]);
  const fmt = n => { const a = Math.abs(n); if (a >= 1e8) return (a / 1e8).toFixed(1) + "億"; if (a >= 1e4) return Math.round(a / 1e4).toLocaleString() + "万"; return n.toLocaleString(); };
  return <span className="mono" style={{ fontWeight: 700, ...style }}>{prefix}{fmt(disp)}{suffix}</span>;
}

function InfoTip({ text }) {
  const [s, set] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center", cursor: "help" }}
      onMouseEnter={() => set(true)} onMouseLeave={() => set(false)}>
      <Info size={13} color={C.sub} />
      {s && <span style={{
        position: "absolute", bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)",
        background: C.dark, color: "#fff", fontSize: 11, fontWeight: 400, padding: "8px 12px",
        borderRadius: 6, whiteSpace: "normal", zIndex: 999, pointerEvents: "none", width: 220, lineHeight: 1.5,
        boxShadow: "0 4px 16px rgba(0,0,0,0.25)", textAlign: "left",
      }}>
        {text}
        <span style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)",
          width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: "5px solid " + C.dark }} />
      </span>}
    </span>
  );
}

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "rgba(255,255,255,0.98)", border: "1px solid " + C.border, borderRadius: 6, padding: "8px 12px", boxShadow: "0 4px 16px rgba(0,0,0,0.1)", fontSize: 12 }}>
      <p style={{ fontWeight: 700, color: C.text, marginBottom: 4, fontSize: 11 }}>{label}</p>
      {payload.map((p, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
          <div style={{ width: 8, height: 8, borderRadius: 2, background: p.color || p.fill }} />
          <span style={{ color: C.sub }}>{p.name}:</span>
          <span className="mono" style={{ fontWeight: 600, color: C.text }}>{fmtShort(p.value * 10000)}</span>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   SLIDER — v4 styling
   ═══════════════════════════════════════════════ */
function SliderInput({ label, value, onChange, min, max, step = 1, format, tip }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 12, color: C.text, fontWeight: 500 }}>{label}</span>
          {tip && <InfoTip text={tip} />}
        </div>
        <span className="mono" style={{ fontSize: 14, fontWeight: 700, color: C.text, minWidth: 70, textAlign: "right" }}>{format ? format(value) : value}</span>
      </div>
      <div style={{ position: "relative", height: 20, display: "flex", alignItems: "center" }}>
        <div style={{ position: "absolute", left: 0, right: 0, height: 4, borderRadius: 2, background: C.border }} />
        <div style={{ position: "absolute", left: 0, width: pct + "%", height: 4, borderRadius: 2, background: C.brand, transition: "width 50ms" }} />
        <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))}
          style={{ position: "absolute", left: 0, right: 0, width: "100%", height: 20, opacity: 0, cursor: "pointer", margin: 0 }} />
        <div style={{ position: "absolute", left: `calc(${pct}% - 8px)`, width: 16, height: 16, borderRadius: "50%", background: "#fff",
          border: "2px solid " + C.brand, boxShadow: "0 1px 3px rgba(0,0,0,0.15)", transition: "left 50ms", pointerEvents: "none" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <span style={{ fontSize: 10, color: C.gray }}>{format ? format(min) : min}</span>
        <span style={{ fontSize: 10, color: C.gray }}>{format ? format(max) : max}</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   COST DONUT
   ═══════════════════════════════════════════════ */
function CostDonut({ bd }) {
  const data = [{ name: "基本給", value: bd.base, color: C.brand }, { name: "賞与（月割）", value: bd.bonus, color: "#6366F1" }, { name: "社会保険料", value: bd.si, color: C.warning }];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <ResponsiveContainer width={110} height={110}>
        <PieChart><Pie data={data} dataKey="value" cx="50%" cy="50%" innerRadius={28} outerRadius={46} paddingAngle={2} strokeWidth={0}>
          {data.map((d, i) => <Cell key={i} fill={d.color} />)}
        </Pie></PieChart>
      </ResponsiveContainer>
      <div>{data.map((d, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
          <div style={{ width: 8, height: 8, borderRadius: 2, background: d.color, flexShrink: 0 }} />
          <span style={{ fontSize: 11, color: C.sub }}>{d.name}</span>
          <span className="mono" style={{ fontSize: 11, fontWeight: 600, color: C.text }}>¥{d.value.toLocaleString()}万</span>
        </div>
      ))}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   DASHBOARD PAGE
   経営者の3つのISSUE:
   1. この採用、財務的に耐えられるか？
   2. 何人、いつ採るのが最適か？
   3. 採用後の部門収益はどう変わるか？
   ═══════════════════════════════════════════════ */
function DashboardPage({ bl, onLogout }) {
  const [cnt, setCnt] = useState(2);
  const [sal, setSal] = useState(500);
  const [bonusM, setBonusM] = useState(DEF_BONUS);
  const [siRate, setSiRate] = useState(SI_RATE * 100);
  const [rampM, setRampM] = useState(5);
  const [start, setStart] = useState(1);
  const [dept, setDept] = useState("SaaS事業部");
  const [revF, setRevF] = useState(100);
  const [copied, setCopied] = useState(false);
  const [showPhased, setShowPhased] = useState(false);
  const [showMonthly, setShowMonthly] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const calc = useMemo(() => {
    const actSI = siRate / 100;
    const c = calcCost(sal, bonusM, cnt, actSI);
    const expRPP = Math.round(bl.pcR * revF / 100);
    const reqRPP = Math.round(c.mPP / bl.gpR);
    const ramp = Array.from({ length: rampM }, (_, i) => Math.round(((i + 1) / rampM) * 100) / 100);

    const s12 = []; let cum = -c.recCost, pb = null;
    for (let i = 0; i < 12; i++) {
      const msh = i - start;
      let aC = 0, aR = 0;
      if (msh >= 0) { aC = c.mT; aR = Math.round(expRPP * cnt * (ramp[Math.min(msh, rampM - 1)] || 1)); }
      const aGP = Math.round(aR * bl.gpR), net = aGP - aC;
      cum += net;
      if (pb === null && cum >= 0 && msh >= 0) pb = i;
      s12.push({ m: i + 1, label: `${i + 1}ヶ月目`, aC, aR, aGP, net, cum });
    }
    const s = { ms: s12, pb };

    const nFC = bl.aFC + c.mT;
    const bep = Math.round(nFC / bl.gpR);
    const tolerance = bl.aR - bep;
    const cBEP = Math.round(bl.aFC / bl.gpR);
    const cTolerance = bl.aR - cBEP;

    const fullGP = Math.round(expRPP * cnt * bl.gpR);
    const monthlyImpact = fullGP - c.mT;

    const cnt1 = Math.ceil(cnt / 2), cnt2 = cnt - cnt1;
    const c1 = calcCost(sal, bonusM, cnt1, actSI), c2 = calcCost(sal, bonusM, cnt2, actSI);
    const sP = cnt2 > 0 ? simPhased(c1, c2, start, start + 3, cnt1, cnt2, expRPP, bl.gpR, ramp) : null;

    const sumText = `${cnt}名採用 / 月額+¥${c.mT.toLocaleString()}万 / 年間+¥${c.aT.toLocaleString()}万(+採用費¥${c.recCost.toLocaleString()}万) / 回収${pb !== null ? `${pb + 1}ヶ月` : "12ヶ月超"}`;

    return { c, expRPP, reqRPP, s, tolerance, cTolerance, monthlyImpact, sP, cnt1, cnt2, ramp, sumText };
  }, [cnt, sal, bonusM, siRate, rampM, start, dept, revF, bl]);

  const applyPreset = p => { setCnt(p.cnt); setSal(p.sal); setDept(p.dept); setRevF(p.rev); };
  const handleCopy = () => { navigator.clipboard?.writeText(calc.sumText).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); };
  const yen = v => `¥${v.toLocaleString()}万`;

  const selSt = { padding: "6px 28px 6px 10px", borderRadius: 6, fontSize: 12, border: "1px solid " + C.border, color: C.text, background: C.card, fontWeight: 500, cursor: "pointer", WebkitAppearance: "none", MozAppearance: "none", appearance: "none", fontFamily: "inherit", height: 32, backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%2364748B' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center" };

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Noto Sans JP', sans-serif", background: C.bg }}>
      <style>{globalCSS}</style>

      {/* SIDEBAR — position: fixed, matching v4 dashboard */}
      <aside style={{ width: sidebarOpen ? 220 : 60, background: C.dark, display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 50, boxShadow: "2px 0 8px rgba(0,0,0,0.1)", transition: "width 0.25s ease", overflow: "hidden" }}>
        <div style={{ padding: "10px 10px 6px", display: "flex", justifyContent: sidebarOpen ? "flex-end" : "center" }}>
          <button onClick={() => setSidebarOpen(v => !v)} style={{ width: 28, height: 28, borderRadius: 4, border: "none", background: "rgba(255,255,255,0.08)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {sidebarOpen ? <ChevronsLeft size={14} color="rgba(255,255,255,0.5)" /> : <ChevronsRight size={14} color="rgba(255,255,255,0.5)" />}
          </button>
        </div>
        <div style={{ padding: sidebarOpen ? "4px 18px 14px" : "4px 0 14px", borderBottom: "1px solid rgba(255,255,255,0.08)", textAlign: sidebarOpen ? "left" : "center" }}>
          {sidebarOpen && <img src={LOGO_URL} alt="RICE CLOUD" style={{ height: 22, filter: "brightness(0) invert(1)", opacity: 0.88 }} onError={e => { e.target.style.display = "none"; }} />}
          {sidebarOpen && <p style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", marginTop: 6 }}>ProfitOps</p>}
          {!sidebarOpen && <div style={{ width: 32, height: 32, borderRadius: 6, background: C.brand, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}><BarChart3 size={16} color="#fff" /></div>}
        </div>
        <nav style={{ padding: sidebarOpen ? "12px 10px" : "12px 6px", flex: 1 }}>
          <div title={!sidebarOpen ? "採用シミュレーション" : undefined}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: sidebarOpen ? "9px 12px" : "9px 0", justifyContent: sidebarOpen ? "flex-start" : "center", borderRadius: 6, background: C.brand, color: "#fff", fontSize: 13, fontWeight: 600, marginBottom: 4, cursor: "pointer" }}>
            <UserPlus size={16} /> {sidebarOpen && "採用シミュレーション"}
          </div>
        </nav>
        <div style={{ padding: sidebarOpen ? "12px 10px" : "12px 6px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <button title={!sidebarOpen ? "freeeデータ取込" : undefined}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", justifyContent: sidebarOpen ? "flex-start" : "center", borderRadius: 6, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.6)", fontSize: 12, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}>
            <FileSpreadsheet size={14} /> {sidebarOpen && "freeeデータ取込"}
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ marginLeft: sidebarOpen ? 220 : 60, flex: 1, minWidth: 0, transition: "margin-left 0.25s ease" }}>
        {/* Top Banner — 48px, sticky */}
        <div style={{ position: "sticky", top: 0, zIndex: 40, background: "#fff", borderBottom: "1px solid " + C.border, height: 48, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: C.dark }}>ProfitOps</span>
            <div style={{ width: 1, height: 18, background: C.border }} />
            <span style={{ fontSize: 12, color: C.sub }}>採用シミュレーション</span>
            <span style={{ fontSize: 10, color: C.gray, marginLeft: 8 }}>テクノフューチャー株式会社（デモ）</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ cursor: "pointer", padding: 4, borderRadius: 6 }}
              onMouseEnter={e => { e.currentTarget.style.background = C.grayLight; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
              <Bell size={18} color={C.sub} />
            </div>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.grayLight, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <User size={15} color={C.sub} />
            </div>
            <div style={{ cursor: "pointer", padding: 4, borderRadius: 6 }} onClick={onLogout}
              onMouseEnter={e => { e.currentTarget.style.background = C.grayLight; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
              <LogOut size={16} color={C.sub} />
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: "20px 24px 32px", maxWidth: 1120 }}>

          {/* ═══ ISSUE 1: この採用、財務的に耐えられるか？ ═══ */}
          <h2 style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 14 }}>この採用、財務的に耐えられるか</h2>

          {/* KPI 4 cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
            {[
              { label: "月額コスト増", value: calc.c.mT, prefix: "+¥", suffix: "万", sub: `1人 ¥${calc.c.mPP.toLocaleString()}万/月` },
              { label: "年間コスト増", value: calc.c.aT, prefix: "+¥", suffix: "万", sub: `採用費 ¥${calc.c.recCost.toLocaleString()}万 別途` },
              { label: "投資回収", value: calc.s.pb !== null ? calc.s.pb + 1 : null, prefix: "", suffix: "ヶ月", sub: "採用費含む", danger: calc.s.pb === null },
              { label: "フル稼働時の月次影響", value: calc.monthlyImpact, prefix: calc.monthlyImpact >= 0 ? "+¥" : "¥", suffix: "万", sub: "粗利 - 人件費", color: calc.monthlyImpact >= 0 ? C.success : C.danger },
            ].map((kpi, i) => (
              <div key={i} style={{ background: "#fff", border: "1px solid " + C.border, borderRadius: 6, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}>
                <div style={{ fontSize: 11, color: C.sub, marginBottom: 6, display: "flex", alignItems: "center", gap: 4 }}>
                  {kpi.label}
                </div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 700, color: kpi.color || (kpi.danger ? C.danger : C.text), marginBottom: 4 }}>
                  {kpi.value !== null ? <AnimNum value={kpi.value} prefix={kpi.prefix} suffix={kpi.suffix} /> : "12ヶ月超"}
                </div>
                <div style={{ fontSize: 10, color: C.gray }}>{kpi.sub}</div>
              </div>
            ))}
          </div>

          {/* Templates + Copy */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <span style={{ fontSize: 11, color: C.sub }}>テンプレート</span>
              {PRESETS.map((p, i) => (
                <button key={i} onClick={() => applyPreset(p)}
                  style={{ padding: "5px 12px", background: "#fff", border: "1px solid " + C.border, borderRadius: 6, fontSize: 11,
                    color: C.text, cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = C.brand; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; }}>
                  {p.label}
                </button>
              ))}
            </div>
            <button onClick={handleCopy}
              style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 12px", background: "#fff", border: "1px solid " + C.border,
                borderRadius: 6, fontSize: 11, color: C.sub, cursor: "pointer", fontFamily: "inherit" }}>
              {copied ? <><Check size={12} color={C.success} /> コピー済</> : <><Copy size={12} /> サマリーをコピー</>}
            </button>
          </div>

          {/* 2-col: Input + Right panels */}
          <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 340px) 1fr", gap: 16, marginBottom: 24 }}>

            {/* Left: Input card */}
            <div style={{ background: "#fff", border: "1px solid " + C.border, borderRadius: 6, padding: 20, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 18 }}>採用条件</h3>
              <SliderInput label="採用人数" value={cnt} onChange={setCnt} min={1} max={10} format={v => `${v}人`} />
              <SliderInput label="平均年収" value={sal} onChange={setSal} min={300} max={1200} step={50} format={v => `${v}万円`} tip="額面年収（税引前）" />
              <SliderInput label="賞与" value={bonusM} onChange={setBonusM} min={0} max={6} step={0.5} format={v => `${v}ヶ月`} tip="年間賞与の月数" />
              <SliderInput label="入社時期" value={start} onChange={setStart} min={0} max={6} format={v => v === 0 ? "来月" : `${v + 1}ヶ月後`} />
              <SliderInput label="期待売上（現在比）" value={revF} onChange={setRevF} min={50} max={150} step={10}
                format={v => `${v}%`} tip={`現在 ¥${bl.pcR.toLocaleString()}万/人·月`} />
              <SliderInput label="立ち上がり期間" value={rampM} onChange={setRampM} min={1} max={12}
                format={v => `${v}ヶ月`} tip="100%稼働までの期間" />

              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: C.text }}>配置先部門</span>
                </div>
                <select value={dept} onChange={e => setDept(e.target.value)} style={{ ...selSt, width: "100%" }}>
                  {DEPTS.filter(d => d !== "管理本部").map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              {/* Calc params */}
              <div style={{ borderTop: "1px solid " + C.border, paddingTop: 12, marginTop: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.text, marginBottom: 8 }}>計算パラメータ</div>
                <div style={{ fontSize: 11, color: C.sub, lineHeight: 1.8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>社会保険料率</span>
                    <select value={siRate} onChange={e => setSiRate(Number(e.target.value))}
                      style={{ border: "1px solid " + C.border, borderRadius: 4, fontSize: 11, padding: "1px 4px", background: C.card, fontFamily: "inherit" }}>
                      {[14.0, 14.5, 15.05, 15.5, 16.0].map(r => <option key={r} value={r}>{r}%</option>)}
                    </select>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>採用エージェント費</span><span>年収×{(RECRUIT_RATE * 100).toFixed(0)}%</span></div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>実質コスト倍率</span><span className="mono" style={{ fontWeight: 600 }}>×{calc.c.mult.toFixed(3)}</span></div>
                </div>
              </div>

              {/* Per-person detail */}
              <div style={{ borderTop: "1px solid " + C.border, paddingTop: 12, marginTop: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.text, marginBottom: 8 }}>1人あたり月額明細</div>
                <div style={{ fontSize: 11, color: C.sub, lineHeight: 2 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>基本給</span><span className="mono">¥{(sal / 12).toFixed(1)}万</span></div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>賞与月割</span><span className="mono">¥{(sal * bonusM / 12 / 12).toFixed(1)}万</span></div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>社会保険（会社負担）</span><span className="mono">¥{((sal / 12 + sal * bonusM / 12 / 12) * siRate / 100).toFixed(1)}万</span></div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid " + C.border, paddingTop: 4, fontWeight: 600, color: C.text }}><span>合計</span><span className="mono">¥{calc.c.mPP.toLocaleString()}万/月</span></div>
                </div>
              </div>
            </div>

            {/* Right column */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Revenue decline tolerance + Cost breakdown */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ background: "#fff", border: "1px solid " + C.border, borderRadius: 6, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}>
                  <h4 style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                    売上低下耐性
                    <InfoTip text="月商がここまで落ちても赤字にならない金額" />
                  </h4>
                  <div style={{ textAlign: "center", padding: "8px 0" }}>
                    <div className="mono" style={{ fontSize: 26, fontWeight: 700, color: calc.tolerance > 0 ? C.success : C.danger }}>
                      {yen(calc.tolerance)}
                    </div>
                    <div style={{ fontSize: 11, color: C.sub, marginTop: 4 }}>月商がここまで落ちても赤字にならない</div>
                  </div>
                  <div style={{ borderTop: "1px solid " + C.border, paddingTop: 10, marginTop: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                      <span style={{ color: C.gray }}>採用前</span>
                      <span className="mono" style={{ fontWeight: 600 }}>{yen(calc.cTolerance)}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                      <span style={{ color: C.gray }}>採用後</span>
                      <span className="mono" style={{ fontWeight: 600, color: calc.tolerance > 0 ? C.success : C.danger }}>{yen(calc.tolerance)}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginTop: 4, paddingTop: 4, borderTop: "1px solid " + C.border }}>
                      <span style={{ color: C.gray }}>差額</span>
                      <span className="mono" style={{ fontWeight: 600, color: C.danger }}>-{yen(calc.cTolerance - calc.tolerance)}</span>
                    </div>
                  </div>
                </div>
                <div style={{ background: "#fff", border: "1px solid " + C.border, borderRadius: 6, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}>
                  <h4 style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 12 }}>コスト内訳（月額・{cnt}名分）</h4>
                  <CostDonut bd={calc.c.bd} />
                  <div style={{ marginTop: 12, padding: "8px 10px", background: C.grayLight, borderRadius: 6, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: C.sub }}>月額合計</span>
                    <span className="mono" style={{ fontSize: 16, fontWeight: 700, color: C.text }}>¥{calc.c.mT.toLocaleString()}万</span>
                  </div>
                </div>
              </div>

              {/* Required revenue per person */}
              <div style={{ background: "#fff", border: "1px solid " + C.border, borderRadius: 6, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 11, color: C.sub, marginBottom: 4, display: "flex", alignItems: "center", gap: 4 }}>
                      人件費回収に必要な月商/人
                      <InfoTip text="人件費を粗利で回収するために1人あたり必要な月商" />
                    </div>
                    <div className="mono" style={{ fontSize: 22, fontWeight: 700, color: C.brand }}>¥{calc.reqRPP.toLocaleString()}万</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 11, color: C.sub, marginBottom: 4 }}>現在の1人あたり月商</div>
                    <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: C.text }}>¥{bl.pcR.toLocaleString()}万</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 11, color: C.sub, marginBottom: 4 }}>期待売上/人</div>
                    <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: calc.expRPP >= calc.reqRPP ? C.success : C.warning }}>¥{calc.expRPP.toLocaleString()}万</div>
                  </div>
                </div>
              </div>

              {/* Hiring ROI summary */}
              <div style={{ background: "#fff", border: "1px solid " + C.border, borderRadius: 6, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}>
                <h4 style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 14 }}>採用投資サマリー</h4>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {[
                    { label: "初期投資（採用費）", value: `¥${calc.c.recCost.toLocaleString()}万`, color: C.text },
                    { label: "月額ランニング", value: `¥${calc.c.mT.toLocaleString()}万/月`, color: C.text },
                    { label: "12ヶ月累計コスト", value: `¥${(calc.c.recCost + calc.c.mT * 12).toLocaleString()}万`, color: C.danger },
                    { label: "12ヶ月累計売上期待", value: `¥${calc.s.ms.length > 0 ? Math.round(calc.s.ms.reduce((s, d) => s + d.aR, 0)).toLocaleString() : 0}万`, color: C.success },
                  ].map((item, i) => (
                    <div key={i} style={{ padding: "10px 12px", background: C.grayLight, borderRadius: 6 }}>
                      <div style={{ fontSize: 10, color: C.sub, marginBottom: 4 }}>{item.label}</div>
                      <div className="mono" style={{ fontSize: 15, fontWeight: 700, color: item.color }}>{item.value}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 12, padding: "10px 12px", background: calc.monthlyImpact >= 0 ? "rgba(22,163,74,0.06)" : "rgba(220,38,38,0.06)", borderRadius: 6, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.text }}>フル稼働後の月次ROI</span>
                  <span className="mono" style={{ fontSize: 18, fontWeight: 700, color: calc.monthlyImpact >= 0 ? C.success : C.danger }}>
                    {calc.monthlyImpact >= 0 ? "+" : ""}¥{calc.monthlyImpact.toLocaleString()}万/月
                  </span>
                </div>
              </div>

              {/* Go/No-Go Checklist */}
              <div style={{ background: "#fff", border: "1px solid " + C.border, borderRadius: 6, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}>
                <h4 style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 12 }}>採用判定チェック</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { label: "月次ROIがプラス", ok: calc.monthlyImpact >= 0 },
                    { label: "12ヶ月以内に回収", ok: calc.s.pb !== null },
                    { label: "期待売上 > 必要売上", ok: calc.expRPP >= calc.reqRPP },
                    { label: "売上低下耐性がプラス", ok: calc.tolerance > 0 },
                  ].map((item, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", background: item.ok ? "rgba(22,163,74,0.05)" : "rgba(220,38,38,0.05)", borderRadius: 4, border: "1px solid " + (item.ok ? "rgba(22,163,74,0.15)" : "rgba(220,38,38,0.15)") }}>
                      <div style={{ width: 18, height: 18, borderRadius: "50%", background: item.ok ? C.success : C.danger, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>{item.ok ? "\u2713" : "\u2717"}</span>
                      </div>
                      <span style={{ fontSize: 11, color: C.text, fontWeight: 500 }}>{item.label}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 10, padding: "8px 10px", background: [calc.monthlyImpact >= 0, calc.s.pb !== null, calc.expRPP >= calc.reqRPP, calc.tolerance > 0].filter(Boolean).length >= 3 ? "rgba(22,163,74,0.08)" : "rgba(220,38,38,0.08)", borderRadius: 6, textAlign: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: [calc.monthlyImpact >= 0, calc.s.pb !== null, calc.expRPP >= calc.reqRPP, calc.tolerance > 0].filter(Boolean).length >= 3 ? C.success : C.danger }}>
                    {[calc.monthlyImpact >= 0, calc.s.pb !== null, calc.expRPP >= calc.reqRPP, calc.tolerance > 0].filter(Boolean).length}/4 クリア — {[calc.monthlyImpact >= 0, calc.s.pb !== null, calc.expRPP >= calc.reqRPP, calc.tolerance > 0].filter(Boolean).length >= 3 ? "採用推奨" : "要検討"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ═══ ISSUE 2: 何人、いつ採るのが最適か？ ═══ */}
          <h2 style={{ fontSize: 14, fontWeight: 700, color: C.text, marginTop: 8, marginBottom: 14 }}>何人、いつ採るのが最適か</h2>

          <div style={{ background: "#fff", border: "1px solid " + C.border, borderRadius: 6, padding: "16px 16px 12px", boxShadow: "0 1px 2px rgba(0,0,0,0.06)", marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
              <div>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 4 }}>12ヶ月シミュレーション</h3>
                <p style={{ fontSize: 12, color: C.sub, margin: 0 }}>採用費 ¥{calc.c.recCost.toLocaleString()}万 + 月額 ¥{calc.c.mT.toLocaleString()}万/月</p>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                {calc.s.pb !== null && (
                  <div style={{ padding: "4px 10px", background: C.grayLight, borderRadius: 4, fontSize: 11, fontWeight: 600, color: C.text }}>
                    {calc.s.pb + 1}ヶ月で回収
                  </div>
                )}
                {cnt > 1 && (
                  <button onClick={() => setShowPhased(!showPhased)}
                    style={{ padding: "5px 12px", background: showPhased ? C.brandBg : "#fff", border: "1px solid " + (showPhased ? C.brand : C.border),
                      borderRadius: 6, fontSize: 11, color: showPhased ? C.brand : C.sub, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4 }}>
                    <GitBranch size={13} /> 段階的採用
                  </button>
                )}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart data={showPhased && calc.sP ? calc.sP.ms : calc.s.ms} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: C.sub }} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: C.sub }} axisLine={false} tickLine={false} tickFormatter={v => `${v}万`} />
                <Tooltip content={<ChartTip />} />
                <ReferenceLine y={0} stroke={C.gray} strokeDasharray="4 4" />
                {(() => {
                  const data = showPhased && calc.sP ? calc.sP : calc.s;
                  return data.pb !== null && <ReferenceLine x={data.ms[data.pb]?.label} stroke={C.success} strokeWidth={2} strokeDasharray="6 3"
                    label={{ value: "回収", position: "top", style: { fontSize: 10, fill: C.success, fontWeight: 600 } }} />;
                })()}
                <Bar dataKey="net" name="月次損益" radius={[3, 3, 0, 0]}>
                  {(showPhased && calc.sP ? calc.sP.ms : calc.s.ms).map((m, i) => <Cell key={i} fill={m.net >= 0 ? C.success : C.danger} fillOpacity={0.7} />)}
                </Bar>
                <Line type="monotone" dataKey="cum" name="累積損益" stroke={C.brand} strokeWidth={2.5}
                  dot={props => {
                    const { cx, cy, index } = props;
                    const data = showPhased && calc.sP ? calc.sP : calc.s;
                    const isPB = index === data.pb;
                    return <circle cx={cx} cy={cy} r={isPB ? 6 : 3} fill={isPB ? C.success : C.brand} stroke={isPB ? "#fff" : "none"} strokeWidth={isPB ? 2 : 0} />;
                  }} />
              </ComposedChart>
            </ResponsiveContainer>
            {showPhased && cnt > 1 && (
              <div style={{ marginTop: 10, padding: "8px 12px", background: C.grayLight, borderRadius: 6, fontSize: 11, color: C.sub }}>
                段階採用: {calc.cnt1}名（{start === 0 ? "来月" : `${start + 1}ヶ月後`}）→ {calc.cnt2}名追加（{start + 4}ヶ月後）
                ／回収: {calc.sP?.pb !== null ? `${calc.sP.pb + 1}ヶ月` : "12ヶ月以内は困難"}
              </div>
            )}

            {/* Monthly detail table */}
            <div style={{ marginTop: 14 }}>
              <button onClick={() => setShowMonthly(!showMonthly)}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", background: "none", border: "1px solid " + C.border,
                  borderRadius: 6, fontSize: 11, color: C.sub, cursor: "pointer", fontFamily: "inherit" }}>
                {showMonthly ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                月別明細を{showMonthly ? "閉じる" : "表示"}
              </button>
              {showMonthly && (
                <div style={{ overflowX: "auto", marginTop: 10 }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                    <thead><tr style={{ background: C.grayLight }}>
                      {["月", "人件費", "期待売上", "粗利", "月次損益", "累積損益"].map(h => (
                        <th key={h} style={{ padding: "8px 10px", textAlign: h === "月" ? "left" : "right", color: C.sub, fontWeight: 500, fontSize: 11, borderBottom: "1px solid " + C.border }}>{h}</th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {(showPhased && calc.sP ? calc.sP.ms : calc.s.ms).map((m, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid " + C.border, background: m.cum >= 0 && m.aC > 0 ? "rgba(34,197,94,0.04)" : "transparent" }}>
                          <td style={{ padding: "6px 10px", fontSize: 12 }}>{m.label}</td>
                          <td className="mono" style={{ padding: "6px 10px", textAlign: "right" }}>{m.aC > 0 ? yen(m.aC) : "—"}</td>
                          <td className="mono" style={{ padding: "6px 10px", textAlign: "right" }}>{m.aR > 0 ? yen(m.aR) : "—"}</td>
                          <td className="mono" style={{ padding: "6px 10px", textAlign: "right" }}>{m.aGP > 0 ? yen(m.aGP) : "—"}</td>
                          <td className="mono" style={{ padding: "6px 10px", textAlign: "right", color: m.net >= 0 ? C.success : C.danger, fontWeight: 600 }}>
                            {m.net !== 0 ? `${m.net > 0 ? "+" : ""}${yen(m.net)}` : "—"}
                          </td>
                          <td className="mono" style={{ padding: "6px 10px", textAlign: "right", fontWeight: 600, color: m.cum >= 0 ? C.success : C.danger }}>
                            {yen(m.cum)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* ═══ ISSUE 3: 採用後の部門収益はどう変わるか？ ═══ */}
          <h2 style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 14 }}>採用後の部門収益はどう変わるか</h2>

          <div style={{ background: "#fff", border: "1px solid " + C.border, borderRadius: 6, overflow: "hidden", boxShadow: "0 1px 2px rgba(0,0,0,0.06)", marginBottom: 24 }}>
            <div style={{ padding: "12px 16px", borderBottom: "1px solid " + C.border, background: C.grayLight }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: C.text }}>部門別インパクト</span>
              <span style={{ fontSize: 11, color: C.sub, marginLeft: 12 }}>{dept}に{cnt}名配置</span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead><tr style={{ background: C.grayLight }}>
                  {["部門", "人数", "月商", "営業利益", "コスト増", "採用後利益", "差額"].map(h => (
                    <th key={h} style={{ padding: "9px 12px", textAlign: h === "部門" ? "left" : "right", color: C.sub, fontWeight: 500, fontSize: 11, borderBottom: "1px solid " + C.border }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {DEPTS.filter(d => d !== "管理本部").map((d, i) => {
                    const dd = bl.monthly[bl.monthly.length - 1].dd[d]; const isT = d === dept;
                    const aC = isT ? calc.c.mT : 0;
                    const aGP = isT ? Math.round(calc.expRPP * cnt * bl.gpR) : 0;
                    const nOP = dd.op + aGP - aC, ch = nOP - dd.op;
                    return (
                      <tr key={d} style={{ borderBottom: "1px solid " + C.border, background: isT ? C.brandBg : (i % 2 === 0 ? "#fff" : C.grayLight) }}>
                        <td style={{ padding: "9px 12px", fontWeight: isT ? 600 : 400, color: C.text }}>{d}</td>
                        <td className="mono" style={{ padding: "9px 12px", textAlign: "right", color: C.text }}>{dd.hc}{isT && <span style={{ color: C.brand, fontWeight: 600 }}> → {dd.hc + cnt}</span>}</td>
                        <td className="mono" style={{ padding: "9px 12px", textAlign: "right", color: C.text }}>{yen(dd.rev)}</td>
                        <td className="mono" style={{ padding: "9px 12px", textAlign: "right", color: dd.op < 0 ? C.danger : C.text }}>{yen(dd.op)}</td>
                        <td className="mono" style={{ padding: "9px 12px", textAlign: "right", color: aC > 0 ? C.danger : C.gray }}>{aC > 0 ? `+${yen(aC)}` : "—"}</td>
                        <td className="mono" style={{ padding: "9px 12px", textAlign: "right", fontWeight: 600, color: nOP < 0 ? C.danger : C.success }}>{yen(nOP)}</td>
                        <td className="mono" style={{ padding: "9px 12px", textAlign: "right" }}>
                          {ch !== 0 ? <span style={{ color: ch > 0 ? C.success : C.danger, fontWeight: 600 }}>{ch > 0 ? "+" : ""}{yen(ch)}</span> : <span style={{ color: C.gray }}>—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* freee CSV import */}
          <div style={{ background: "#fff", border: "1px solid " + C.border, borderRadius: 6, padding: 20, boxShadow: "0 1px 2px rgba(0,0,0,0.06)", marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 24, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 260 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 8 }}>御社のデータでシミュレーション</h3>
                <p style={{ fontSize: 12, color: C.sub, lineHeight: 1.6, marginBottom: 12 }}>
                  freee会計の仕訳帳CSVをアップロードすると、サンプルデータの代わりに御社の実績値で計算します。
                </p>
                <div style={{ padding: "6px 10px", background: C.grayLight, borderRadius: 6, fontSize: 11, color: C.sub }}>
                  現在: テクノフューチャー株式会社のデモデータで動作中
                </div>
              </div>
              <div style={{ width: 260, border: "2px dashed " + C.border, borderRadius: 6, padding: "28px 20px", textAlign: "center", cursor: "pointer" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = C.brand; e.currentTarget.style.background = "rgba(43,122,198,0.02)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = "transparent"; }}>
                <Upload size={24} color={C.gray} style={{ marginBottom: 6, display: "block", marginLeft: "auto", marginRight: "auto" }} />
                <p style={{ fontSize: 12, color: C.text, fontWeight: 500, margin: "0 0 4px" }}>CSVをアップロード</p>
                <p style={{ fontSize: 10, color: C.sub, margin: 0 }}>ドラッグ&ドロップまたはクリック</p>
              </div>
            </div>
          </div>

          {/* Privacy footer */}
          <div style={{ padding: "10px 0", textAlign: "center", borderTop: "1px solid " + C.border }}>
            <span style={{ fontSize: 9, color: C.sub }}>お客様のデータはお使いのパソコン内でのみ処理されます</span>
          </div>

        </div>
      </main>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   APP ROOT
   ═══════════════════════════════════════════════ */
export default function App() {
  const [screen, setScreen] = useState("login");
  const bl = useMemo(() => generateCompanyBaseline(), []);

  const loginIdRef = useRef(null);
  const loginPwRef = useRef(null);
  const [loginErr, setLoginErr] = useState(null);

  const doLogin = () => {
    const id = loginIdRef.current ? loginIdRef.current.value : "";
    const pw = loginPwRef.current ? loginPwRef.current.value : "";
    if (id === "cellmuller_demo" && pw === "cellmuller20260312") {
      setLoginErr(null); setScreen("dashboard");
    } else {
      setLoginErr("IDまたはパスワードが正しくありません");
    }
  };

  if (screen === "login") {
    const inputSt = { width: "100%", padding: "9px 12px", borderRadius: 6, border: "1px solid " + C.border, fontSize: 13, fontFamily: "inherit", color: C.text, outline: "none", transition: "all 0.15s ease" };
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(160deg, #1B2A4A 0%, #142038 40%, #0D1829 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "'Noto Sans JP', sans-serif" }}>
        <style>{globalCSS}</style>
        <div style={{ marginBottom: 24, textAlign: "center", animation: "fadeIn 0.3s ease-out" }}>
          <img src={LOGO_URL} alt="RICE CLOUD" style={{ height: 30, marginBottom: 12, filter: "brightness(0) invert(1)", opacity: 0.9 }} onError={e => { e.target.style.display = "none"; }} />
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#fff" }}>ProfitOps</h1>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginTop: 4 }}>採用シミュレーション</p>
        </div>
        <div style={{ background: "#fff", borderRadius: 8, padding: "28px 28px 24px", width: "100%", maxWidth: 400, boxShadow: "0 16px 48px rgba(0,0,0,0.3)", animation: "slideUp 0.3s ease-out" }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 18 }}>ログイン</h2>
          {loginErr && <div style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "9px 12px", background: "#FEF2F2", borderRadius: 6, marginBottom: 14, border: "1px solid #FCA5A5" }}>
            <AlertTriangle size={15} color={C.danger} style={{ flexShrink: 0, marginTop: 1 }} /><p style={{ color: C.danger, fontSize: 11, lineHeight: 1.5, margin: 0 }}>{loginErr}</p>
          </div>}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.sub, marginBottom: 5 }}>ログインID</label>
            <input ref={loginIdRef} type="text" placeholder="your_id" autoComplete="username" style={inputSt}
              onFocus={e => { e.target.style.borderColor = C.brand; }}
              onBlur={e => { e.target.style.borderColor = C.border; }}
              onKeyDown={e => { if (e.key === "Enter") doLogin(); }} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.sub, marginBottom: 5 }}>パスワード</label>
            <input ref={loginPwRef} type="password" placeholder="••••••••" autoComplete="current-password" style={inputSt}
              onFocus={e => { e.target.style.borderColor = C.brand; }}
              onBlur={e => { e.target.style.borderColor = C.border; }}
              onKeyDown={e => { if (e.key === "Enter") doLogin(); }} />
          </div>
          <button onClick={doLogin} style={{ width: "100%", padding: "10px", borderRadius: 6, background: C.brand, color: "#fff", fontWeight: 600, fontSize: 13, border: "none", cursor: "pointer", fontFamily: "inherit" }}
            onMouseEnter={e => { e.currentTarget.style.background = "#3A8DD4"; }}
            onMouseLeave={e => { e.currentTarget.style.background = C.brand; }}>ログイン</button>
          <p style={{ textAlign: "center", fontSize: 10, color: C.gray, marginTop: 16 }}>テクノフューチャー株式会社 デモ環境</p>
        </div>
      </div>
    );
  }

  return <DashboardPage bl={bl} onLogout={() => setScreen("login")} />;
}
