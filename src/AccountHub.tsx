import { useState, useMemo, useEffect, useRef } from "react";
import type { ChangeEvent, PointerEvent, KeyboardEvent, CSSProperties, ReactNode } from "react";

// Standalone replacement for the canvas host hook useGrokTheme(): follows the
// browser's prefers-color-scheme, which is also what the published Page host
// uses by default. Only "kind" is read by this component.
function useGrokTheme(): { kind: "light" | "dark" } {
  const query = "(prefers-color-scheme: dark)";
  const [kind, setKind] = useState<"light" | "dark">(() =>
    typeof window !== "undefined" && window.matchMedia && window.matchMedia(query).matches ? "dark" : "light",
  );
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(query);
    const onChange = () => setKind(mq.matches ? "dark" : "light");
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return { kind };
}

const C = {
  blue: "#2b4c8c",
  blueTint: "#7f9ac7",
  blueDeep: "var(--mkz-bluedeep)",
  ochre: "#d4a21a",
  ochreLight: "#e8c766",
  ochreText: "var(--mkz-ochretext)",
  ink: "var(--mkz-ink)",
  paper: "var(--mkz-paper)",
  linen: "var(--mkz-linen)",
  stone: "var(--mkz-stone)",
  grey: "var(--mkz-grey)",
  offSwitch: "var(--mkz-off)",
  white: "var(--mkz-card)",
  pos: "var(--mkz-pos)",
  neg: "var(--mkz-neg)",
  field: "var(--mkz-field)",
  tile: "var(--mkz-tile)",
  track: "var(--mkz-track)",
  blueVal: "var(--mkz-blueval)",
  cashLine: "var(--mkz-cashline)",
  onOchre: "#141414",
  soft: "var(--mkz-soft)",
  onBlue: "var(--mkz-onblue)",
  blueLine: "var(--mkz-blueline)",
};
const F = {
  head: "'Bodoni Moda','Bodoni 72',Didot,Georgia,serif",
  body: "'Schibsted Grotesk',system-ui,-apple-system,'Segoe UI',sans-serif",
  mono: "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace",
};

const usd = (n: number, d: number = 2): string =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const signed = (n: number, d: number = 2): string => (n >= 0 ? "+" : "\u2212") + usd(Math.abs(n), d);
const pct = (n: number, d: number = 1): string => {
  const a = Math.abs(n).toFixed(d);
  if (Number(a) === 0) return a + "%";
  return (n >= 0 ? "+" : "\u2212") + a + "%";

};
const tone = (n: number): string => (n > 0 ? C.pos : n < 0 ? C.neg : C.grey);
const keyAct = (fn: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fn();
  }
};

type Range = "1D" | "1W" | "1M" | "1Y" | "Max";
type Dim = "Asset" | "Asset class" | "Region" | "Sector";
type Tab = "Portfolio" | "Cash";
type Filter = "All" | "Portfolio" | "Cash";

type Holding = {
  id: string;
  name: string;
  cls: string;
  region: string;
  sector: string;
  target: number;
  actual: number;
  chg: Record<Range, number>;
};

const HOLDINGS: Holding[] = [
  { id: "SOL", name: "Solana", cls: "Crypto", region: "Crypto-native", sector: "Crypto assets", target: 20, actual: 22.4, chg: { "1D": 1.8, "1W": 4.2, "1M": 6.5, "1Y": 38.0, Max: 61.0 } },
  { id: "BTC", name: "Bitcoin", cls: "Crypto", region: "Crypto-native", sector: "Crypto assets", target: 20, actual: 18.1, chg: { "1D": 0.6, "1W": 1.9, "1M": 3.1, "1Y": 24.0, Max: 52.0 } },
  { id: "ETH", name: "Ether", cls: "Crypto", region: "Crypto-native", sector: "Crypto assets", target: 12, actual: 12.6, chg: { "1D": 1.1, "1W": 2.8, "1M": -2.4, "1Y": 12.0, Max: 19.0 } },
  { id: "NVDAx", name: "Tokenized NVIDIA", cls: "Tokenized stocks", region: "United States", sector: "Technology", target: 10, actual: 9.8, chg: { "1D": -0.4, "1W": 1.2, "1M": 4.8, "1Y": 32.0, Max: 58.0 } },
  { id: "AAPLx", name: "Tokenized Apple", cls: "Tokenized stocks", region: "United States", sector: "Technology", target: 6, actual: 6.2, chg: { "1D": 0.2, "1W": 0.8, "1M": 1.9, "1Y": 14.0, Max: 22.0 } },
  { id: "T-BILL", name: "Tokenized T-bills", cls: "Bonds", region: "United States", sector: "Government debt", target: 15, actual: 14.2, chg: { "1D": 0.0, "1W": 0.1, "1M": 0.3, "1Y": 3.9, Max: 5.6 } },
  { id: "GOLD", name: "Tokenized gold", cls: "Commodities", region: "Global", sector: "Gold", target: 10, actual: 9.4, chg: { "1D": 0.3, "1W": -0.5, "1M": 2.2, "1Y": 19.0, Max: 30.0 } },
  { id: "USDC", name: "USD stablecoin", cls: "Cash", region: "United States", sector: "Cash", target: 7, actual: 7.3, chg: { "1D": 0, "1W": 0, "1M": 0, "1Y": 0, Max: 0 } },
];

const PORTFOLIO_TOTAL = 36820.45;

const BAND = 2.0;
const CASH_BALANCE = 12480;
const CASH_APY = 4.1;
const WALLET_BALANCE = 20000;
const NET_FEE = 0.01;
const MAX_SLIPPAGE = 0.5; // example max slippage tolerance for Balance, in %
const DAYS_ELAPSED = 8;
const DAYS_IN_MONTH = 31;
const WALLET = "7xKq\u20269fPa";

const RANGE_CFG: Record<Range, { n: number; ret: number; vol: number; seed: number; stepMs: number; fee: number }> = {
  "1D": { n: 23, ret: 0.0062, vol: 0.008, seed: 11, stepMs: 3600000, fee: 1 / 365 },
  "1W": { n: 28, ret: 0.0187, vol: 0.016, seed: 23, stepMs: 6 * 3600000, fee: 7 / 365 },
  "1M": { n: 30, ret: 0.0324, vol: 0.028, seed: 37, stepMs: 86400000, fee: 1 / 12 },
  "1Y": { n: 52, ret: 0.184, vol: 0.05, seed: 41, stepMs: 7 * 86400000, fee: 1 },
  Max: { n: 78, ret: 0.279, vol: 0.07, seed: 59, stepMs: 7 * 86400000, fee: 1.5 },
};

function makeSeries(cfg: { n: number; ret: number; vol: number; seed: number }, end: number): number[] {
  let s = cfg.seed;
  const rnd = (): number => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const noise: number[] = [0];
  for (let i = 1; i <= cfg.n; i++) noise.push(noise[i - 1] + (rnd() - 0.5));
  const last = noise[cfg.n];
  const start = end / (1 + cfg.ret);
  return noise.map((v, i) => start * (1 + (v - (i / cfg.n) * last) * cfg.vol + cfg.ret * (i / cfg.n)));
}

// Example cash balance history. Yield accrues hourly at the example APY. Example deposits and withdrawals
// (hours before the end date, Dec 8 2026 12:00) are added as steps. Every flow here also appears in Activity.
// The Dec 1 auto-invest moves −$41.65 from Cash to Portfolio: an internal step on both series (reviewer option 1).
// The Dec 1 interest payout is informational only (interest already accrues in the balance), so it is not a step.
type Flow = { h: number; a: number; title: string; sub: string; internal?: boolean };
const DEP = { title: "Deposit to Cash", sub: "From wallet, USD stablecoin" };
const WDR = { title: "Withdrawal from Cash", sub: "To wallet" };
const FLOWS: Flow[] = [
  { h: 6, a: 120, ...DEP },
  { h: 17, a: -60, ...WDR },
  { h: 54, a: 1000, ...DEP },
  { h: 492, a: -300, ...WDR },
  { h: 1300, a: -800, ...WDR },
  { h: 2900, a: 1500, ...DEP },
  { h: 5200, a: -1200, ...WDR },
  { h: 9000, a: 1800, ...DEP },
  { h: 169, a: -41.65, title: "Auto-invest yield", sub: "Moved to Portfolio", internal: true },
];
type FlowStep = { i: number; a: number; h: number; title?: string; internal?: boolean };
// Example portfolio flows (hours before Dec 8 2026 12:00). Both are Activity rows.
// Deposit to Portfolio is external. Auto-invest yield is an internal Cash → Portfolio transfer.
const PFLOWS: FlowStep[] = [
  { i: 0, h: 169, a: 41.65, title: "Auto-invest yield", internal: true },
  { i: 0, h: 336, a: 2500, title: "Deposit to Portfolio", internal: false },
];
function stepIndexOf(range: Range, h: number): number {
  const cfg = RANGE_CFG[range];
  const stepH = cfg.stepMs / 3600000;
  const span = cfg.n * stepH;
  if (!(h < span - 1e-9)) return -1;
  // A flow is placed on the first sample at or after its time, so a flow exactly on a sample (Nov 24, 12:00) sits on that sample.
  return Math.min(cfg.n, Math.max(1, Math.ceil((span - h) / stepH - 1e-9)));
}
function portfolioFlows(range: Range): FlowStep[] {
  return PFLOWS.map((f) => ({ ...f, i: stepIndexOf(range, f.h) })).filter((f) => f.i > 0);
}
// Wraps tooltip content and shifts it horizontally so it stays inside the chart card on narrow screens.
function TipShift({ x, children, style }: { x: number; children: ReactNode; style?: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [dx, setDx] = useState<number>(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.getBoundingClientRect !== "function") return;
    const chart = el.closest(".mkz-vchart") as HTMLElement | null;
    if (!chart) return;
    const card = (chart.closest(".mkz-vc") as HTMLElement | null) || chart;
    const cr = card.getBoundingClientRect();
    const tr = el.getBoundingClientRect();
    let shift = 0;
    if (tr.left < cr.left + 6) shift = cr.left + 6 - tr.left;
    else if (tr.right > cr.right - 6) shift = cr.right - 6 - tr.right;
    if (Math.abs(shift) > 0.5) setDx((d) => d + shift);
  }, [x]);
  return (
    <span ref={ref} style={{ display: "block", position: "relative", left: dx, ...style }}>
      {children}
    </span>
  );
}

type FlowAt = (i: number) => number;
type MarkerGroup = { i: number; kind: "cash" | "port"; net: number; text: string; items: FlowStep[] };
function makeCashSeries(range: Range): { ser: number[]; steps: FlowStep[] } {
  const cfg = RANGE_CFG[range];
  const stepH = cfg.stepMs / 3600000;
  const span = cfg.n * stepH;
  const ev = FLOWS.filter((e) => e.h < span - 1e-9);
  const r = CASH_APY / 100 / 365 / 24;
  const steps: FlowStep[] = [];
  const sim = (s0: number, rec: boolean): number[] => {
    let c = s0;
    const out: number[] = [c];
    let prevH = span;
    for (let i = 1; i <= cfg.n; i++) {
      const h = span - i * stepH;
      c = c * (1 + r * stepH);
      ev.forEach((e) => {
        if (e.h < prevH - 1e-9 && e.h >= h - 1e-9) {
          c += e.a;
          if (rec) steps.push({ i, a: e.a, h: e.h, title: e.title, internal: e.internal });
        }
      });
      prevH = h;
      out.push(c);
    }
    return out;
  };
  let lo = 0;
  let hi = 50000;
  for (let k = 0; k < 60; k++) {
    const m = (lo + hi) / 2;
    if (sim(m, false)[cfg.n] < CASH_BALANCE) lo = m;
    else hi = m;
  }
  const out = sim((lo + hi) / 2, true);
  out[cfg.n] = CASH_BALANCE;
  return { ser: out, steps };
}

const RANGE_PHRASE: Record<Range, string> = { "1D": "last 24 hours", "1W": "last 7 days", "1M": "last 30 days", "1Y": "last year", Max: "all time" };

const END_DATE = new Date(2026, 11, 8, 12, 0, 0).getTime();
function labelFor(range: Range, i: number): string {
  const cfg = RANGE_CFG[range];
  const d = new Date(END_DATE - (cfg.n - i) * cfg.stepMs);
  if (range === "1D") return (d.getDate() === new Date(END_DATE).getDate() ? "Today " : "Yesterday ") + d.getHours().toString().padStart(2, "0") + ":00";
  if (range === "1W") return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " + d.getHours().toString().padStart(2, "0") + ":00";
  if (range === "1M") return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function dateOf(h: number): string {
  const d = new Date(END_DATE - h * 3600000);
  const base = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return d.getFullYear() === 2026 ? base : base + ", " + d.getFullYear();
}
function wrapLabel(s: string, max: number): string[] {
  const words: string[] = [];
  s.split(" ").forEach((w) => {
    if (w.length > max && w.indexOf("-") > 0) {
      const p = w.split("-");
      p.forEach((x, i) => words.push(i < p.length - 1 ? x + "-" : x));
    } else words.push(w);
  });
  const lines: string[] = [];
  let cur = "";
  words.forEach((w) => {
    const j = cur === "" ? "" : cur.slice(-1) === "-" ? "" : " ";
    if ((cur + j + w).length <= max) cur = cur + j + w;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  });
  if (cur) lines.push(cur);
  if (lines.length > 2) lines.splice(1, lines.length - 1, lines.slice(1).join(" "));
  return lines.map((l) => (l.length > max ? l.slice(0, max - 1) + "\u2026" : l));
}

const PAYOUTS = [
  { m: "Nov 2026", paid: "Dec 1", avg: 11900, rate: 4.2 },
  { m: "Oct 2026", paid: "Nov 1", avg: 11200, rate: 3.9 },
  { m: "Sep 2026", paid: "Oct 1", avg: 10400, rate: 4.4 },
  { m: "Aug 2026", paid: "Sep 1", avg: 9600, rate: 4.0 },
  { m: "Jul 2026", paid: "Aug 1", avg: 9100, rate: 3.7 },
  { m: "Jun 2026", paid: "Jul 1", avg: 8500, rate: 3.5 },
].map((p) => ({ ...p, amt: (p.avg * p.rate) / 100 / 12 }));

type Tx = { id: number; h: number; kinds: Filter[]; title: string; sub: string; amount: number | null; tag: string; transfer?: boolean; flow?: boolean; interest?: boolean };
const ACTIVITY: Tx[] = (
  [
    { h: 72, kinds: ["Portfolio"], title: "Rebalanced", sub: "Solana sold, T-bills bought", amount: null, tag: "Portfolio" },
    { h: 120, kinds: ["Portfolio"], title: "Fee yield credited", sub: "Trading fees, example", amount: 38.4, tag: "Portfolio" },
    { h: 168, kinds: ["Cash"], title: "Interest payout", sub: "Nov 2026, accrued daily", amount: PAYOUTS[0].amt, tag: "Cash", interest: true },
    { h: 169, kinds: ["Portfolio", "Cash"], title: "Auto-invest yield", sub: "Payout moved at target weights", amount: PAYOUTS[0].amt, tag: "Cash \u2192 Portfolio", transfer: true },
    { h: 336, kinds: ["Portfolio"], title: "Deposit to Portfolio", sub: "Swapped into target weights", amount: 2500, tag: "Portfolio", flow: true },
    { h: 624, kinds: ["Portfolio"], title: "Fee yield credited", sub: "Trading fees, example", amount: 52.1, tag: "Portfolio" },
    ...FLOWS.filter((f) => !f.internal).map((f) => ({ h: f.h, kinds: ["Cash"] as Filter[], title: f.title, sub: f.sub, amount: f.a, tag: "Cash", flow: true })),
  ] as Omit<Tx, "id">[]
)
  .sort((x, y) => x.h - y.h)
  .map((t, i) => ({ ...t, id: i + 1 }));

const SLICE_COLORS = [C.blue, C.ochre, C.blueTint, C.ochreText, C.blueDeep, C.ochreLight, C.grey, "#7d8f6a", "#b5654a", "#4f7f8f"];
const OTHER_COLOR = C.stone;

const NAV = ["Portfolio", "Assets", "Leaderboard", "Delegates", "Research", "About", "Pro"];

const cardStyle: CSSProperties = { background: C.white, border: "1px solid " + C.linen, borderRadius: 16, padding: 16 };
const labelStyle: CSSProperties = { fontFamily: F.mono, fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: C.grey };

function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ ...cardStyle, ...style }}>{children}</div>;
}

function Seg({ options, value, onChange, dark, fit, label, pv, wrap, tall }: { options: string[]; value: string; onChange: (v: string) => void; dark?: boolean; fit?: boolean; label?: string; pv?: boolean; wrap?: boolean; tall?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent, idx: number) => {
    const len = options.length;
    let n = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (idx + 1) % len;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (idx - 1 + len) % len;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = len - 1;
    else return;
    e.preventDefault();
    onChange(options[n]);
    window.setTimeout(() => {
      const el = ref.current ? (ref.current.querySelectorAll("button")[n] as HTMLElement | undefined) : undefined;
      if (el) el.focus();
    }, 0);
  };
  return (
    <div ref={ref} className={"mkz-seg" + (fit ? " mkz-fit" : "") + (pv ? " mkz-pv" : "") + (wrap ? " mkz-wrap" : "") + (tall ? " mkz-seg44" : "")} role="radiogroup" aria-label={label} style={{ background: dark ? "rgba(255,255,255,0.12)" : pv ? C.track : C.linen }}>
      {options.map((o, idx) => {
        const on = o === value;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            className={"mkz-segbtn" + (pv && on ? " mkz-pvon" : "")}
            onClick={() => onChange(o)}
            onKeyDown={(e) => onKey(e, idx)}
            style={{
              fontFamily: F.mono,
              border: "1px solid " + (on && !dark ? "var(--mkz-pborder)" : "transparent"),
              background: on ? (dark ? C.white : C.blue) : "transparent",
              color: on ? (dark ? C.blue : C.onBlue) : dark ? "rgba(255,255,255,0.9)" : C.grey,
            }}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

function Pill({ children, kind }: { children: ReactNode; kind?: "ochre" | "outline" | "linen" }) {
  const base: CSSProperties = { fontFamily: F.mono, fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", borderRadius: 999, padding: "3px 8px", whiteSpace: "nowrap" };
  if (kind === "ochre") return <span style={{ ...base, background: C.ochre, color: C.onOchre, fontWeight: 600 }}>{children}</span>;
  if (kind === "linen") return <span style={{ ...base, background: C.linen, color: C.grey }}>{children}</span>;
  return <span style={{ ...base, border: "1px solid " + C.ochre, color: C.ochreText, fontWeight: 600 }}>{children}</span>;
}

function Btn({ label, onClick, primary, dark, disabled, describedBy }: { label: string; onClick: () => void; primary?: boolean; dark?: boolean; disabled?: boolean; describedBy?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-describedby={describedBy}
      style={{
        flex: "1 1 120px",
        minHeight: 44,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1,
        borderRadius: 12,
        padding: "12px 18px",
        fontFamily: F.body,
        fontSize: 14,
        fontWeight: 600,
        border: primary ? "1px solid var(--mkz-pborder)" : "1px solid var(--mkz-outline)",
        background: primary ? (dark ? C.white : C.blue) : "transparent",
        color: primary ? (dark ? C.blue : C.onBlue) : dark ? C.white : C.ink,
      }}
    >
      {label}
    </button>
  );
}

function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} aria-disabled={disabled ? true : undefined} onClick={() => { if (!disabled) onChange(!on); }} style={{ width: 56, height: 44, border: "none", background: "transparent", cursor: disabled ? "default" : "pointer", position: "relative", flex: "0 0 auto", padding: 0 }}>
      <span style={{ position: "absolute", left: 6, top: 9, width: 44, height: 26, borderRadius: 999, background: on ? C.blue : C.offSwitch }} />
      <span style={{ position: "absolute", top: 12, left: on ? 27 : 9, width: 20, height: 20, borderRadius: 999, background: C.white }} />
    </button>
  );
}

function Note({ n, children }: { n: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start", border: "1px dashed " + C.ochre, borderRadius: 10, padding: "7px 10px", fontFamily: F.mono, fontSize: 12, lineHeight: 1.5, color: C.ochreText, background: "rgba(212,162,26,0.08)" }}>
      <span style={{ fontWeight: 600 }}>{n}</span>
      <span>{children}</span>
    </div>
  );
}

function Logo() {
  return <div style={{ width: 30, height: 30, borderRadius: 8, background: C.blue, color: C.onBlue, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.head, fontSize: 20, fontWeight: 500, lineHeight: 1 }}>M</div>;
}


export default function App() {
  const [tab, setTab] = useState<Tab>("Portfolio");
  const [range, setRange] = useState<Range>("1M");
  const [notes, setNotes] = useState<boolean>(true);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [modal, setModal] = useState<null | "Deposit" | "Withdraw" | "Balance">(null);
  const [target, setTarget] = useState<string>("Portfolio");
  const [amountText, setAmountText] = useState<string>("");
  const [sent, setSent] = useState<boolean>(false);
  const [fullBal, setFullBal] = useState<boolean>(false);
  const [dim, setDim] = useState<Dim>("Asset");

  const [hover, setHover] = useState<string | null>(null);
  const [pin, setPin] = useState<string | null>(null);
  const [otherOpen, setOtherOpen] = useState<boolean>(false);
  const [heroScrub, setHeroScrub] = useState<number | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const markerDown = useRef<{ x: number; y: number } | null>(null);
  const markerDragged = useRef<boolean>(false);
  useEffect(() => {
    const onMove = (e: globalThis.PointerEvent) => {
      const d = markerDown.current;
      if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) markerDragged.current = true;
    };
    window.addEventListener("pointermove", onMove, true);
    return () => window.removeEventListener("pointermove", onMove, true);
  }, []);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  const [autoInvest, setAutoInvest] = useState<boolean>(true);
  const [projAmt, setProjAmt] = useState<number>(CASH_BALANCE);
  const [horizon, setHorizon] = useState<string>("1Y");
  const [scenario, setScenario] = useState<string>("Base");
  const [filter, setFilter] = useState<Filter>("All");
  const [inlineVisible, setInlineVisible] = useState<boolean>(true);
  const actRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const balStatusRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [tallFrame, setTallFrame] = useState<boolean>(false);
  const [modalTop, setModalTop] = useState<number>(16);
  const [modalMaxH, setModalMaxH] = useState<number | null>(null);
  const [modalReady, setModalReady] = useState<boolean>(false);
  const visTopRef = useRef<number>(0);
  const hostScrollRef = useRef<{ w: Window; x: number; y: number } | null>(null);
  const visBottomRef = useRef<number>(0);
  const theme = useGrokTheme();
  const hostDark = theme.kind === "dark";

  useEffect(() => {
    const el = actRef.current;
    const byScroll = () => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      setInlineVisible(r.bottom > 0 && r.top < window.innerHeight);
    };
    if (!el || typeof IntersectionObserver === "undefined") {
      byScroll();
      window.addEventListener("scroll", byScroll, { passive: true, capture: true });
      return () => window.removeEventListener("scroll", byScroll, { capture: true });
    }
    let fired = false;
    const io = new IntersectionObserver((entries) => {
      fired = true;
      setInlineVisible(entries[0].isIntersecting);
    });
    io.observe(el);
    const timer = window.setTimeout(() => {
      if (!fired) {
        byScroll();
        window.addEventListener("scroll", byScroll, { passive: true, capture: true });
      }
    }, 1200);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("scroll", byScroll, { capture: true });
    };
  }, []);

  useEffect(() => {
    const check = () => {
      const doc = document.documentElement;
      setTallFrame(window.innerHeight >= doc.scrollHeight - 4 && doc.scrollHeight > 0);
    };
    check();
    window.addEventListener("resize", check);
    const t1 = window.setTimeout(check, 600);
    const t2 = window.setTimeout(check, 2000);
    return () => {
      window.removeEventListener("resize", check);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [tab, range, notes]);

  useEffect(() => {
    if (!modal) {
      setModalReady(false);
      return;
    }
    const root = rootRef.current;
    const o = openerRef.current;
    let placedTop: number | null = null;
    if (root && o && typeof o.getBoundingClientRect === "function") {
      const rr = root.getBoundingClientRect();
      const or = o.getBoundingClientRect();
      const mh = modalRef.current ? modalRef.current.offsetHeight : 480;
      const rootH = root.offsetHeight;
      // Visible viewport in root coordinates. In a tall frame the frame is as tall as the page, so the
      // visible area is the page itself; otherwise it is the window (or the visual viewport).
      const openerBottom = or.bottom - rr.top;
      // Visible slice of the page, in root coordinates. screen.height is the device screen even when the
      // page sits in a content-height iframe; the iframe offset in its parent gives the scrolled slice.
      // Tall frame: the visible height is the host viewport (the iframe itself is as tall as the page).
      let screenH = typeof screen !== "undefined" && screen.height > 0 ? screen.height : window.innerHeight;
      try {
        if (window.frameElement && window.parent && window.parent.innerHeight > 0) screenH = Math.min(screenH, window.parent.innerHeight);
      } catch {
        /* cross-origin host: keep screen height */
      }
      let visTop = 0;
      try {
        const fe = window.frameElement as HTMLElement | null;
        if (fe && fe.getBoundingClientRect) visTop = Math.max(0, -fe.getBoundingClientRect().top);
      } catch {
        visTop = 0;
      }
      // Dialog height is capped at 75% of the screen height.
      const visBottom0 = Math.min(rootH, visTop + screenH);
      // Cap so the dialog fits inside the visible slice with 8px margin top and bottom.
      const capH = Math.min(Math.round(screenH * 0.75), Math.max(160, Math.floor(visBottom0 - visTop - 16)));
      const h = Math.min(mh, capH);
      // Anchor the dialog bottom to the opener: top = openerBottom − h + 16, floored at the root top.
      let top = Math.max(0, openerBottom - h + 16);
      // Keep the dialog inside the visible slice when the anchor would push it past the bottom.
      const visBottom = Math.min(rootH, visTop + screenH);
      visTopRef.current = visTop;
      visBottomRef.current = visBottom;
      if (top + h > visBottom - 8) top = Math.max(visTop, visBottom - 8 - h);
      // Never place the dialog above the visible slice, otherwise scrollIntoView would scroll the host up.
      if (top < visTop + 8) top = visTop + 8;
      placedTop = top;
      setModalTop(top);
      setModalMaxH(capH);
    }
    // Position is known now: reveal the dialog, focus it without scrolling, then bring it into view if needed.
    setModalReady(true);
    const m = modalRef.current;
    if (m) {
      // Apply the computed top synchronously so the dialog is in place before focus/scrollIntoView.
      const wrap = m.parentElement;
      if (tallFrame && wrap && placedTop !== null) wrap.style.top = placedTop + "px";
      // Skip scrolling when the dialog is already fully inside the visible slice (no host scroll).
      if (typeof m.scrollIntoView === "function") {
        const mr = m.getBoundingClientRect();
        const rr2 = root ? root.getBoundingClientRect() : { top: 0 };
        const dTop = mr.top - rr2.top;
        // Tall frame: visible slice of the page comes from the iframe offset. Normal: the dialog is fixed, use the window.
        const vTop = tallFrame ? visTopRef.current : -rr2.top;
        const vBot = tallFrame ? visBottomRef.current : -rr2.top + window.innerHeight;
        const topInRoot = dTop;
        const inside = topInRoot >= vTop - 1 && topInRoot + mr.height <= vBot + 1;
        if (!inside && !tallFrame) m.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
    restoreHostScroll();
    const r1 = window.requestAnimationFrame(() => restoreHostScroll());
    const r2 = window.setTimeout(() => restoreHostScroll(), 60);
    const r3 = window.setTimeout(() => restoreHostScroll(), 250);
    return () => {
      window.cancelAnimationFrame(r1);
      window.clearTimeout(r2);
      window.clearTimeout(r3);
    };
  }, [modal, tallFrame]);

  // After confirming Balance, move focus to the status line.
  useEffect(() => {
    if (modal !== "Balance" || !sent) return;
    const el = balStatusRef.current;
    if (el) el.focus({ preventScroll: true });
  }, [modal, sent]);

  // Focus the dialog only after it is visible (modalReady), otherwise the browser refuses focus on a hidden element.
  useEffect(() => {
    if (!modal || !modalReady) return;
    const m = modalRef.current;
    if (m) m.focus({ preventScroll: true });
    restoreHostScroll();
    const t = window.setTimeout(() => restoreHostScroll(), 80);
    return () => window.clearTimeout(t);
  }, [modal, modalReady]);

  useEffect(() => {
    if (!modal) return;
    const body = document.body;
    const prev = body.style.overflow;
    body.style.overflow = "hidden";
    return () => {
      body.style.overflow = prev;
    };
  }, [modal]);

  useEffect(() => {
    if (!modal) return;
    const onKey = (ev: { key: string }) => {
      if (ev.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  const cfg = RANGE_CFG[range];
  const perf = useMemo(() => makeSeries(cfg, PORTFOLIO_TOTAL), [range]);
  const pFlows = useMemo(() => portfolioFlows(range), [range]);
  // Portfolio balance = performance curve shifted so that opening = closing − return − portfolio flows,
  // with each portfolio flow added as a step. The closing value is unchanged.
  const ser = useMemo(() => {
    const total = pFlows.reduce((a, f) => a + f.a, 0);
    return perf.map((v, i) => v - total + pFlows.filter((f) => f.i <= i).reduce((a, f) => a + f.a, 0));
  }, [perf, pFlows]);



  // ---------- exposure

  const groups = useMemo(() => {
    const m: Record<string, { v: number; t: number }> = {};
    HOLDINGS.forEach((h) => {
      const k = dim === "Asset" ? h.name : dim === "Asset class" ? h.cls : dim === "Region" ? h.region : h.sector;
      if (!m[k]) m[k] = { v: 0, t: 0 };
      m[k].v += h.actual;
      m[k].t += h.target;
    });
    return Object.keys(m)
      .map((k) => ({ k, v: m[k].v, t: m[k].t }))
      .sort((a, b) => (dim === "Asset" ? HOLDINGS.findIndex((h) => h.name === a.k) - HOLDINGS.findIndex((h) => h.name === b.k) : b.v - a.v));
  }, [dim]);
  const folded = groups.length > 8;
  const topGroups = folded && !otherOpen ? groups.slice(0, 7) : groups;
  const restGroups = folded ? groups.slice(7) : [];
  const sliceList = [
    ...topGroups.map((g, i) => ({ k: g.k, v: g.v, color: SLICE_COLORS[i % SLICE_COLORS.length], members: [g.k] })),
    ...(folded && !otherOpen ? [{ k: "Other", v: restGroups.reduce((a, g) => a + g.v, 0), color: OTHER_COLOR, members: restGroups.map((g) => g.k) }] : []),
  ];

  const onSliceClick = (k: string) => {
    if (k === "Other") {
      setOtherOpen(true);
      setHover(null);
      setPin(null);
      return;
    }
    toggle(k);
  };
  const hot = hover !== null ? hover : pin;
  const sliceIsHot = (s: { k: string; members: string[] }): boolean => hot !== null && (s.k === hot || s.members.indexOf(hot) >= 0);


  // ---------- hero stacked chart (portfolio + cash), coordinates in percent of the plot
  const cashModel = useMemo(() => makeCashSeries(range), [range]);
  const cashSer = cashModel.ser;
  const flowSteps = cashModel.steps;
  const sumUpTo = (list: FlowStep[], i: number, pred: (f: FlowStep) => boolean = () => true): number => list.filter((f) => f.i <= i && pred(f)).reduce((acc, f) => acc + f.a, 0);
  // Cash: cash net deposits (external only) and interest earned = Δbalance − all cash steps (external and the internal auto-invest −T).
  const netCum = cashSer.map((_, i) => sumUpTo(flowSteps, i, (f) => !f.internal));
  const cashAllCum = cashSer.map((_, i) => sumUpTo(flowSteps, i));
  const intCum = cashSer.map((v, i) => v - cashSer[0] - cashAllCum[i]);
  // Portfolio: flows (external deposit + internal auto-invest) and return = Δbalance − flows.
  const pFlowCum = ser.map((_, i) => sumUpTo(pFlows, i));
  const pRetCum = ser.map((v, i) => v - ser[0] - pFlowCum[i]);
  // Hero: external net deposits only; the internal Cash → Portfolio transfer nets to zero at total level.
  const extNetCum = cashSer.map((_, i) => netCum[i] + sumUpTo(pFlows, i, (f) => !f.internal));
  const byOldest = (a: FlowStep, b: FlowStep): number => b.h - a.h;
  const flowText = (f: FlowStep): string => (f.title ? f.title + " " : f.a > 0 ? "Deposit " : "Withdrawal ") + signed(f.a) + ", " + dateOf(f.h);
  const groupFlows = (list: FlowStep[], kind: "cash" | "port"): MarkerGroup[] =>
    Array.from(new Set(list.map((f) => f.i)))
      .sort((a, b) => a - b)
      .map((i) => {
        const items = list.filter((f) => f.i === i).sort(byOldest);
        return { i, kind, net: items.reduce((acc, f) => acc + f.a, 0), text: items.map(flowText).join("; "), items };
      });
  const cashGroups = groupFlows(flowSteps, "cash");
  const portGroups = groupFlows(pFlows, "port");
  const flowGroups = [...cashGroups, ...portGroups].sort((a, b) => a.i - b.i);
  const flowNow = (idx: number | null): string | undefined => {
    const gs = idx === null ? [] : flowGroups.filter((x) => x.i === idx);
    return gs.length ? gs.map((g) => g.text).join("; ") : undefined;
  };
  const allFlowsSorted = [...flowSteps, ...pFlows].sort(byOldest);
  const flowSummary = allFlowsSorted.length === 0 ? "No deposits or withdrawals in this range." : "Flows: " + allFlowsSorted.map(flowText).join("; ") + ".";
  const totSer = ser.map((v, i) => v + cashSer[i]);
  const hMin = Math.min(...totSer);
  const hMax = Math.max(...totSer);
  const hRange = hMax - hMin;
  const CASH_HI = 66; // top of the cash area (highest cash value)
  const CASH_LO = 88; // lowest cash value
  const Y_TOP = 8;
  const Y_LOW = 56;
  const hx = (i: number): number => (i / cfg.n) * 100;
  const hy = (v: number): number => Y_TOP + (1 - (v - hMin) / hRange) * (Y_LOW - Y_TOP);
  const tLine = totSer.map((v, i) => (i === 0 ? "M" : "L") + hx(i).toFixed(2) + " " + hy(v).toFixed(2)).join(" ");
  const cMin = Math.min(...cashSer);
  const cMax = Math.max(...cashSer);
  const cRange = Math.max(cMax - cMin, 0.0001);
  const bandY = (v: number): number => CASH_HI + (1 - (v - cMin) / cRange) * (CASH_LO - CASH_HI);
  const bandPts = cashSer.map((v, i) => hx(i).toFixed(2) + " " + bandY(v).toFixed(2));
  const bandLine = "M" + bandPts.join(" L");
  const bandArea = bandLine + " L100 100 L0 100 Z";
  const hArea = tLine + " L" + bandPts.slice().reverse().join(" L") + " Z";
  const cashLine = cashSer.map((v, i) => (i === 0 ? "M" : "L") + hx(i).toFixed(2) + " " + (8 + (1 - (v - cMin) / cRange) * 78).toFixed(2)).join(" ");
  const cashArea = cashLine + " L100 100 L0 100 Z";
  const cashY = (v: number): number => 8 + (1 - (v - cMin) / cRange) * 78;
  const hIdx = heroScrub === null ? cfg.n : heroScrub;
  const hChange = pRetCum[hIdx] + intCum[hIdx];
  // Percentages use one basis: time-weighted return. Each step's growth excludes the flows booked at that step;
  // internal Cash → Portfolio transfers are flows for each pill but cancel at total level.
  const twrCum = (vals: number[], flowsAt: FlowAt): number[] => {
    const out: number[] = [0];
    let g = 1;
    for (let i = 1; i < vals.length; i++) {
      if (vals[i - 1] > 0) g *= (vals[i] - flowsAt(i)) / vals[i - 1];
      out.push((g - 1) * 100);
    }
    return out;
  };
  const pTwr = twrCum(ser, (i) => sumUpTo(pFlows, i) - sumUpTo(pFlows, i - 1));
  const totTwr = twrCum(totSer, (i) => sumUpTo(flowSteps, i, (f) => !f.internal) - sumUpTo(flowSteps, i - 1, (f) => !f.internal) + sumUpTo(pFlows, i, (f) => !f.internal) - sumUpTo(pFlows, i - 1, (f) => !f.internal));
  const hChangePct = totTwr[hIdx];

  const tipId = (g: MarkerGroup, chart: string): string => chart + "-" + g.kind + "-" + g.i;
  const flowMarkers = (groups: MarkerGroup[], yOf: (i: number) => number, chart: string) =>
    groups.map((g) => {
      const id = tipId(g, chart);
      const open = tip === id;
      const col = g.kind === "cash" ? C.cashLine : C.blueLine;
      const x = hx(g.i);
      const y = yOf(g.i);
      const below = y < 30;
      const internal = g.items.length > 0 && g.items.every((f) => f.internal);
      return (
        <span key={id} style={{ position: "absolute", left: x + "%", top: y + "%", width: 0, height: 0, zIndex: open ? 6 : 3 }}>
          <span
            role="button"
            tabIndex={0}
            aria-label={g.text}
            aria-expanded={open}
            className="mkz-marker"
            onClick={(e) => {
              e.stopPropagation();
              if (markerDragged.current) {
                markerDragged.current = false;
                return;
              }
              setTip(id);
            }}
            onPointerDown={(e) => {
              markerDown.current = { x: e.clientX, y: e.clientY };
              markerDragged.current = false;
            }}

            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                setTip(id);
              } else if (e.key === "Escape") setTip(null);
            }}
            onFocus={(e) => {
              const el = e.currentTarget as unknown as { matches?: (s: string) => boolean };
              let keyboard = true;
              try {
                if (el.matches) keyboard = el.matches(":focus-visible");
              } catch {
                keyboard = true;
              }
              if (keyboard) setTip(id);
            }}
            onBlur={() => setTip(null)}
            style={{ position: "absolute", left: -22, top: -22, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", borderRadius: 999 }}
          >
            {internal ? (
              <span style={{ width: 11, height: 11, background: C.white, border: "2px solid " + col, boxSizing: "border-box", display: "block", transform: "rotate(45deg)" }} />
            ) : (
              <span style={{ width: 10, height: 10, borderRadius: 999, background: g.net > 0 ? col : C.white, border: "2px solid " + col, boxSizing: "border-box", display: "block" }} />
            )}
          </span>
          {open ? (
            <span
              role="tooltip"
              className="mkz-tip"
              style={{ position: "absolute", left: 0, top: below ? 16 : -16, pointerEvents: "none" }}
            >
              <TipShift
                x={x}
                style={{
                  transform: "translate(" + (x > 70 ? "-100%" : x < 30 ? "0%" : "-50%") + ", " + (below ? "0%" : "-100%") + ")",
                  background: C.ink,
                  color: C.white,
                  fontFamily: F.mono,
                  fontSize: 12,
                  lineHeight: 1.4,
                  padding: "6px 8px",
                  borderRadius: 8,
                  whiteSpace: "nowrap",
                  boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
                }}
              >
                {g.items.map((f) => (
                  <span key={f.h} style={{ display: "block" }}>{flowText(f)}</span>
                ))}
              </TipShift>
            </span>
          ) : null}
        </span>
      );
    });
  const onHeroMove = (e: PointerEvent) => {
    const r = (e.currentTarget as unknown as { getBoundingClientRect: () => { left: number; width: number } }).getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setHeroScrub(Math.round(f * cfg.n));
  };
  const onHeroKey = (e: KeyboardEvent) => {
    const cur = heroScrub === null ? cfg.n : heroScrub;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setHeroScrub(Math.max(0, cur - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setHeroScrub(Math.min(cfg.n, cur + 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setHeroScrub(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setHeroScrub(cfg.n);
    } else if (e.key === "Escape") {
      setHeroScrub(null);
    }
  };

  const hotSlice = sliceList.find((s) => sliceIsHot(s));
  const toggle = (k: string) => setPin(pin === k ? null : k);

  const R = 52;
  const CIRC = 2 * Math.PI * R;
  let acc = 0;
  const arcs = sliceList.map((s) => {
    const len = (s.v / 100) * CIRC;
    const a = { ...s, len, off: acc };
    acc += len;
    return a;
  });


  const rows = HOLDINGS.map((h) => ({ ...h, value: (PORTFOLIO_TOTAL * h.actual) / 100 })).sort((a, b) => b.value - a.value);
  const isOut = (h: { actual: number; target: number }): boolean => Math.abs(h.actual - h.target) >= BAND - 1e-9;
  const anyOut = HOLDINGS.some(isOut);
  // Balance, full rebalance: every holding goes back to its target.
  // Default: out-of-band holdings are traded back to target. Proceeds of out-of-band sells buy underweight holdings,
  // pro rata to their underweight; if out-of-band holdings are underweight, they are funded by selling overweight holdings pro rata.
  const balTradeMap: Record<string, number> = {};
  if (fullBal) {
    rows.forEach((h) => {
      if (Math.abs(h.target - h.actual) >= 0.05) balTradeMap[h.id] = (PORTFOLIO_TOTAL * (h.target - h.actual)) / 100;
    });
  } else {
    const toUsd = (pp: number): number => (PORTFOLIO_TOTAL * pp) / 100;
    const outOver = rows.filter((h) => isOut(h) && h.actual > h.target);
    const outUnder = rows.filter((h) => isOut(h) && h.actual < h.target);
    outOver.forEach((h) => { balTradeMap[h.id] = -toUsd(h.actual - h.target); });
    outUnder.forEach((h) => { balTradeMap[h.id] = toUsd(h.target - h.actual); });
    const proceeds = outOver.reduce((a, h) => a + (h.actual - h.target), 0);
    const need = outUnder.reduce((a, h) => a + (h.target - h.actual), 0);
    if (proceeds > 0) {
      const under = rows.filter((h) => h.actual < h.target && !isOut(h));
      const gap = under.reduce((a, h) => a + (h.target - h.actual), 0);
      const spend = Math.min(proceeds, gap);
      if (gap > 0) under.forEach((h) => { balTradeMap[h.id] = toUsd(((h.target - h.actual) * spend) / gap); });
    }
    if (need > proceeds) {
      const over = rows.filter((h) => h.actual > h.target && !isOut(h));
      const excess = over.reduce((a, h) => a + (h.actual - h.target), 0);
      const raise = Math.min(need - proceeds, excess);
      if (excess > 0) over.forEach((h) => { balTradeMap[h.id] = -toUsd(((h.actual - h.target) * raise) / excess); });
    }
  }
  // Round trades to cents; put the rounding difference on the largest buy (or largest sell) so total buys equal total sells.
  const cents = (x: number): number => Math.round(x * 100) / 100;
  if (!fullBal) Object.keys(balTradeMap).forEach((id) => { balTradeMap[id] = cents(balTradeMap[id]); });
  if (!fullBal) {
    const ids = Object.keys(balTradeMap).filter((id) => Math.abs(balTradeMap[id]) >= 0.005);
    const diff = cents(ids.reduce((acc, id) => acc + balTradeMap[id], 0));
    if (diff !== 0 && ids.length > 0) {
      const buys = ids.filter((id) => balTradeMap[id] > 0);
      const pool = buys.length > 0 ? buys : ids;
      const pick = pool.reduce((best, id) => (Math.abs(balTradeMap[id]) > Math.abs(balTradeMap[best]) ? id : best), pool[0]);
      balTradeMap[pick] = cents(balTradeMap[pick] - diff);
    }
  }
  const balTrades = rows
    .filter((h) => balTradeMap[h.id] !== undefined && Math.abs(balTradeMap[h.id]) >= 0.005)
    .map((h) => {
      const trade = balTradeMap[h.id];
      const afterVal = (PORTFOLIO_TOTAL * h.actual) / 100 + trade;
      return { ...h, trade, after: (afterVal / PORTFOLIO_TOTAL) * 100 };
    });
  const balSells = -balTrades.filter((t) => t.trade < 0).reduce((a, t) => a + t.trade, 0);
  const balBuys = balTrades.filter((t) => t.trade > 0).reduce((a, t) => a + t.trade, 0);
  const balAfter = rows.map((h) => {
    const t = balTrades.find((x) => x.id === h.id);
    return { ...h, after: t ? t.after : h.actual };
  });
  const balAfterOut = balAfter.filter((h) => Math.abs(h.after - h.target) >= BAND - 1e-9);

  // ---------- cash
  const accrued = (CASH_BALANCE * CASH_APY * DAYS_ELAPSED) / 100 / 365;
  const paidTotal = PAYOUTS.reduce((a, p) => a + p.amt, 0);
  const maxPayout = Math.max(...PAYOUTS.map((p) => p.amt));
  const scenarioRate = scenario === "Low" ? 2.5 : scenario === "High" ? 6.0 : 4.1;
  const months = horizon === "1M" ? 1 : horizon === "6M" ? 6 : horizon === "1Y" ? 12 : 60;
  const projEnd = projAmt * Math.pow(1 + scenarioRate / 100 / 12, months);
  const projYield = projEnd - projAmt;
  const projSteps = Math.max(months, 1);
  const projPts = Array.from({ length: projSteps + 1 }, (_, m) => projAmt * Math.pow(1 + scenarioRate / 100 / 12, m));
  const projLo = projPts[0];
  const projHi = projPts[projPts.length - 1];
  const projSpan = Math.max(projHi - projLo, 0.0001);
  const projY = (v: number): number => 8 + (1 - (v - projLo) / projSpan) * 80;
  const projLine = projPts.map((v, i) => (i === 0 ? "M" : "L") + ((i / projSteps) * 100).toFixed(2) + " " + projY(v).toFixed(2)).join(" ");
  const projArea = projLine + " L100 100 L0 100 Z";

  // Tall frame: remember the host page scroll so opening/closing a dialog never moves it.
  const captureHostScroll = () => {
    try {
      const w = window.frameElement ? window.parent : null;
      hostScrollRef.current = w ? { w, x: w.scrollX, y: w.scrollY } : null;
    } catch {
      hostScrollRef.current = null;
    }
  };
  const restoreHostScroll = () => {
    const hs = hostScrollRef.current;
    if (!hs || !tallFrame) return;
    try {
      if (hs.w.scrollX !== hs.x || hs.w.scrollY !== hs.y) hs.w.scrollTo({ left: hs.x, top: hs.y, behavior: "instant" as ScrollBehavior });
    } catch {
      /* cross-origin host: nothing to restore */
    }
  };
  const openModal = (m: "Deposit" | "Withdraw" | "Balance") => {
    captureHostScroll();
    openerRef.current = (typeof document !== "undefined" ? document.activeElement : null) as HTMLElement | null;
    setAmountText("");
    setSent(false);
    setFullBal(false);
    setTarget(tab);
    setModal(m);
  };
  const closeModal = () => {
    setModal(null);
    const o = openerRef.current;
    if (o && typeof o.focus === "function") o.focus({ preventScroll: true });
    restoreHostScroll();
    window.setTimeout(() => restoreHostScroll(), 60);
  };
  const available = modal === "Deposit" ? WALLET_BALANCE : target === "Cash" ? CASH_BALANCE : PORTFOLIO_TOTAL;
  const amtClean = amountText.replace(/,/g, "").trim();
  const amtNum = amtClean === "" ? NaN : Number(amtClean);
  const amtBad = amtClean !== "" && (!isFinite(amtNum) || amtNum <= NET_FEE);
  const amtOver = amtClean !== "" && isFinite(amtNum) && amtNum > available + 0.000001;
  const amtOk = amtClean !== "" && !amtBad && !amtOver;
  const amtError = amtBad ? "Enter an amount above " + usd(NET_FEE) + "." : amtOver ? "That is more than your available " + usd(available) + "." : "";
  const resultText = !amtOk
    ? ""
    : modal === "Deposit"
      ? "You\u2019ll get " + usd(amtNum - NET_FEE) + (target === "Cash" ? " in Cash" : " in Portfolio, split across your target weights")
      : "You\u2019ll get " + usd(amtNum - NET_FEE) + " in your wallet";
  const onModalKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeModal();
      return;
    }
    if (e.key !== "Tab" || !modalRef.current) return;
    const nodes = Array.from(modalRef.current.querySelectorAll("button:not([disabled]), input")) as HTMLElement[];
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const act = document.activeElement;
    if (e.shiftKey && (act === first || act === modalRef.current)) {
      e.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!e.shiftKey && act === last) {
      e.preventDefault();
      first.focus({ preventScroll: true });
    }
  };
  const activityRows = ACTIVITY.filter((t) => filter === "All" || t.kinds.indexOf(filter) >= 0);

  return (
    <div ref={rootRef} className={"mkz-root mkz-outer" + (hostDark ? " mkz-dark" : "") + (tallFrame ? " mkz-tall" : "")} style={{ position: "relative", background: C.linen, padding: "20px 12px", fontFamily: F.body, color: C.ink }}>
      <style>{
        "@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500;6..96,600&family=Schibsted+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');" +
        ".mkz-root{max-width:100%;overflow-x:clip;" +
        "--mkz-outer:#e6e1d6;--mkz-shell:#f3f0e9;--mkz-card:#ffffff;--mkz-paper:#f3f0e9;--mkz-linen:#e6e1d6;--mkz-stone:#cfcac0;--mkz-ink:#141414;--mkz-grey:#625e56;--mkz-off:#857f73;--mkz-pos:#2f6b4f;--mkz-neg:#9b3b2a;" +
        "--mkz-field:#ffffff;--mkz-tile:#f3f0e9;--mkz-track:#e6e1d6;--mkz-blueval:#2b4c8c;--mkz-cashline:#8a6100;--mkz-soft:#e6e1d6;--mkz-sticky:#f3f0e9;--mkz-drawer:#f3f0e9;--mkz-note:#f1e8d3;--mkz-onblue:#ffffff;--mkz-blueline:#2b4c8c;--mkz-bluedeep:#16305f;--mkz-ochretext:#8a6100;--mkz-pborder:#2b4c8c;--mkz-outline:#857f73}" +
        ".mkz-root.mkz-dark{" +
        "--mkz-outer:#141414;--mkz-shell:#141414;--mkz-card:#060606;--mkz-paper:#141414;--mkz-linen:#262626;--mkz-stone:#3a3a3a;--mkz-ink:#f5f3ee;--mkz-grey:#9a958c;--mkz-off:#8a857b;--mkz-pos:#6fbf8f;--mkz-neg:#e08a78;" +
        "--mkz-field:#141414;--mkz-tile:#141414;--mkz-track:#1a1a1a;--mkz-blueval:#9db4dc;--mkz-cashline:#e8c766;--mkz-soft:#2a2a2a;--mkz-sticky:#141414;--mkz-drawer:#141414;--mkz-note:#1d1a12;--mkz-onblue:#ffffff;--mkz-blueline:#9db4dc;--mkz-bluedeep:#5f7fb8;--mkz-ochretext:#e8c766;--mkz-pborder:#9db4dc;--mkz-outline:#6e6e6e}" +
        ".mkz-vc{background:var(--mkz-card);border:1px solid var(--mkz-stone);border-radius:20px;padding:24px 20px;color:var(--mkz-ink)}" +
        "@media (min-width:721px){.mkz-vc{padding:28px 28px}}" +
        ".mkz-vc-num{font-family:'Bodoni Moda','Bodoni 72',Didot,Georgia,serif;font-size:52px;font-weight:500;line-height:1.05;margin:8px 0 6px;white-space:nowrap}" +
        "@media (max-width:380px){.mkz-vc-num{font-size:44px !important}.mkz-viewtile{padding:12px 12px !important}}" +
        ".mkz-vchart{height:240px}" +
        "@media (min-width:721px){.mkz-vchart{height:300px}}" +
        ".mkz-pv{background:var(--mkz-track);padding:5px;border-radius:999px}" +
        ".mkz-seg44 .mkz-segbtn{min-height:44px}" +
        ".mkz-pv .mkz-segbtn{min-height:44px;font-size:13px;letter-spacing:0.04em}" +
        ".mkz-pv .mkz-pvon:focus-visible{outline:2px solid #9db4dc;outline-offset:1px}" +
        ".mkz-tile{background:var(--mkz-tile);border-radius:14px;padding:12px 14px;min-width:0}" +
        ".mkz-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}" +
        ".mkz-root *,.mkz-root *::before,.mkz-root *::after{box-sizing:border-box}" +
        ".mkz-root :focus-visible{outline:2px solid #2b4c8c;outline-offset:2px}" +
        ".mkz-onblue :focus-visible,.mkz-onblue:focus-visible{outline-color:#ffffff}" +
        ".mkz-links{display:flex;gap:22px;align-items:center}.mkz-menu{display:none}" +
        ".mkz-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:12px;align-items:start}" +
        ".mkz-seg{display:flex;gap:4px;padding:3px;border-radius:999px;flex-wrap:wrap;min-width:0}" +
        ".mkz-segbtn{flex:1 1 auto;min-width:0;min-height:40px;border:none;cursor:pointer;border-radius:999px;padding:6px 10px;font-size:12px;font-weight:500;white-space:nowrap}" +
        ".mkz-segbtn{position:relative}" +
        ".mkz-segbtn::after{content:'';position:absolute;left:-2px;right:-2px;top:-2px;bottom:-2px}" +
        ".mkz-fit{flex-wrap:nowrap}" +
        ".mkz-fit .mkz-segbtn{flex:1 1 0;padding:6px 8px;min-width:44px}" +
        ".mkz-tap{min-height:44px;min-width:44px;align-items:center;justify-content:center}" +
        ".mkz-btn{min-height:44px}" +
        ".mkz-sticky{display:none}" +
        ".mkz-modalwrap{position:fixed;left:0;top:0;right:0;bottom:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,20,20,0.5)}" +
        ".mkz-modalwrap.mkz-modalwrap-tall{position:absolute;bottom:auto;align-items:flex-start;background:rgba(20,20,20,0.35)}" +
        ".mkz-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}" +
        ".mkz-modal.mkz-modal-bal,.mkz-modal.mkz-modal-dw{display:flex;flex-direction:column;overflow:hidden}" +
        ".mkz-slice:focus{outline:none}.mkz-slice:focus-visible{stroke-width:26;filter:drop-shadow(0 0 2px var(--mkz-blueline))}" +
        ".mkz-modal{overscroll-behavior:contain;position:relative;width:100%;max-width:440px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow-y:auto;-webkit-overflow-scrolling:touch;outline:none}" +
        "@media (max-width:720px){" +
        ".mkz-links,.mkz-wallet{display:none}" +
        ".mkz-menu{display:inline-flex}" +
        ".mkz-outer{padding:6px 6px 96px !important}" +
        ".mkz-stack{gap:6px !important}" +
        ".mkz-heroactions{margin-top:12px !important}" +
        ".mkz-nav{padding:10px 12px !important}" +
        ".mkz-body{padding:8px 12px 12px !important;gap:8px !important}" +
        ".mkz-hero{padding:14px 16px !important}" +
        ".mkz-seg{flex-wrap:nowrap;overflow-x:auto;max-width:100%;scrollbar-width:none;-webkit-overflow-scrolling:touch}" +
        ".mkz-seg.mkz-wrap{flex-wrap:wrap;overflow-x:visible}" +
        ".mkz-seg.mkz-wrap .mkz-segbtn{flex:1 1 auto}" +
        ".mkz-fit{overflow-x:visible}" +
        ".mkz-segbtn{flex:0 0 auto}" +
        ".mkz-fit .mkz-segbtn{flex:1 1 0;min-width:44px}" +
        ".mkz-segwrap{min-width:0 !important;max-width:100%}" +
        ".mkz-modalwrap{align-items:flex-end;padding:0}" +
        ".mkz-modal{max-width:none !important;border-radius:22px 22px 0 0 !important;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px)}" +
        ".mkz-sticky{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:40;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--mkz-sticky);border-top:1px solid var(--mkz-stone);box-shadow:0 -6px 18px rgba(20,20,20,0.08)}" +
        ".mkz-sticky>button{flex:1 1 0}" +
        "}" +
        "@media (max-width:380px){.mkz-pill{display:none}}" +
        ".mkz-drawer{position:absolute;right:12px;top:calc(100% + 6px);width:min(280px,calc(100% - 24px));background:var(--mkz-drawer);border:1px solid var(--mkz-stone);border-radius:14px;padding:6px 8px 8px;z-index:60;box-shadow:0 12px 30px rgba(20,20,20,0.14)}" +
        ".mkz-backdrop{position:absolute;left:0;top:0;right:0;bottom:0;z-index:50;background:rgba(20,20,20,0.18)}" +
        ".mkz-navitem{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:44px;padding:0 10px;border:none;background:transparent;text-align:left;font-size:15px;cursor:pointer;border-radius:10px}"
      }</style>

      <div className="mkz-stack" style={{ maxWidth: 1040, margin: "0 auto", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontFamily: F.head, fontSize: 24, fontWeight: 500 }}>Account hub: integration preview</div>
            <div style={{ fontSize: 13, color: C.grey }}>How the savings and exposure draft could sit inside the current Markowitz app.</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>Show notes</span>
            <Switch on={notes} onChange={setNotes} label="Show notes" />
          </div>
        </div>

        {/* ---------------- app shell ---------------- */}
        <div style={{ position: "relative", overflow: "hidden", background: C.paper, border: "1px solid " + C.stone, borderRadius: 20 }}>
          {/* nav */}
          <div className="mkz-nav" style={{ position: "relative", zIndex: 55, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 18px", borderBottom: "1px solid " + C.stone, background: C.paper }}>
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Logo />
                <span style={{ fontFamily: F.head, fontSize: 20, fontWeight: 500 }}>Markowitz</span>
              </div>
              <div className="mkz-links">
                {NAV.map((n) => (
                  <span key={n} style={{ fontSize: 14, fontWeight: n === "Portfolio" ? 600 : 400, color: n === "Portfolio" ? C.ink : C.grey, borderBottom: n === "Portfolio" ? "2px solid " + C.ochre : "2px solid transparent", paddingBottom: 3 }}>
                    {n}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="mkz-pill" style={{ display: "inline-flex" }}><Pill>Example data</Pill></span>
              <span className="mkz-wallet" style={{ fontFamily: F.mono, fontSize: 12, background: C.linen, borderRadius: 999, padding: "5px 10px" }}>{WALLET}</span>
              <button
                className="mkz-menu mkz-tap"
                type="button"
                aria-expanded={menuOpen}
                aria-controls="mkz-mobile-nav"
                aria-label="Menu"
                onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
                style={{ alignItems: "center", justifyContent: "center", gap: 6, minHeight: 44, minWidth: 44, border: "1px solid var(--mkz-outline)", background: menuOpen ? C.linen : "transparent", borderRadius: 999, padding: "5px 14px", fontFamily: F.mono, fontSize: 12, cursor: "pointer", color: C.ink, position: "relative", zIndex: 61, touchAction: "manipulation" }}
              >
                {menuOpen ? "\u2715" : "Menu"}
              </button>
            </div>
            {menuOpen ? (
              <div id="mkz-mobile-nav" className="mkz-drawer" role="menu" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", padding: "0 0 2px" }}>
                  <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} style={{ border: "none", background: "transparent", minWidth: 44, minHeight: 44, fontSize: 16, color: C.grey, cursor: "pointer" }}>
                    {"\u2715"}
                  </button>
                </div>
                {NAV.map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", minHeight: 44, padding: "0 10px", border: "none", background: n === "Portfolio" ? C.linen : "transparent", textAlign: "left", fontFamily: F.body, fontSize: 15, fontWeight: n === "Portfolio" ? 600 : 400, color: n === "Portfolio" ? C.ink : C.grey, cursor: "pointer", borderRadius: 10 }}
                  >
                    <span>{n}</span>
                    {n === "Portfolio" ? <span style={{ width: 18, height: 2, background: C.ochre, borderRadius: 1 }} /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          {menuOpen ? <div className="mkz-backdrop" onClick={() => setMenuOpen(false)} /> : null}

          <div className="mkz-body" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
            {notes ? (
              <Note n="1">
                Nav is unchanged and "Portfolio" stays highlighted. The hub is the "Account" view of /user/$wallet. Today the Portfolio item opens /live, and Activity and Settings sit under it.
              </Note>
            ) : null}

            {notes ? (
              <Note n="2">
                Deposit and Withdraw are the primary actions of the hub. They would extend today's /live/deposit and /live/withdraw flows with a Cash or Portfolio chooser (proposal).
              </Note>
            ) : null}

            {/* hub header */}
            <div className="mkz-hero mkz-vc">
              <div style={labelStyle}>Account, total balance</div>
              <div className="mkz-vc-num">{usd(totSer[hIdx])}</div>
              <div style={{ fontFamily: F.mono, fontSize: 13, whiteSpace: "nowrap" }}>
                <div style={{ color: tone(hChange), minHeight: 20 }}>{signed(hChange)} return ({pct(hChangePct)})</div>
                <div style={{ color: C.grey, minHeight: 20, display: "flex", gap: 12 }}>
                  <span>{signed(extNetCum[hIdx])} net deposits</span>
                  {heroScrub !== null ? <span>{labelFor(range, heroScrub)}</span> : null}
                </div>
              </div>
              <div ref={actRef} className="mkz-actions mkz-heroactions" style={{ display: "flex", gap: 10, marginTop: 16, maxWidth: 360 }}>
                <Btn label="Deposit" primary onClick={() => openModal("Deposit")} />
                <Btn label="Withdraw" onClick={() => openModal("Withdraw")} />
              </div>
              <div
                className="mkz-vchart"
                role="img"
                tabIndex={0}
                aria-label={
                  heroScrub === null
                    ? "Total balance chart for " + range + ", from " + usd(totSer[0]) + " to " + usd(totSer[cfg.n]) + ". Cash band not to scale. " + flowSummary + " Use the left and right arrow keys to inspect values."
                    : labelFor(range, heroScrub) + ": total " + usd(totSer[heroScrub]) + ", portfolio " + usd(ser[heroScrub]) + ", cash " + usd(cashSer[heroScrub]) + (flowNow(heroScrub) ? ". " + flowNow(heroScrub) : "")
                }
                onPointerMove={onHeroMove}
                onPointerDown={onHeroMove}
                onPointerLeave={() => setHeroScrub(null)}
                onKeyDown={onHeroKey}
                onBlur={() => setHeroScrub(null)}
                style={{ position: "relative", marginTop: 22, touchAction: "pan-y", cursor: "crosshair", borderRadius: 6 }}
              >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
                  <defs>
                    <linearGradient id="mkzcashH" gradientUnits="userSpaceOnUse" x1="0" y1={CASH_HI} x2="0" y2="100">
                      <stop offset="0%" stopColor={C.ochre} stopOpacity="0.18" />
                      <stop offset="100%" stopColor={C.ochre} stopOpacity="0.03" />
                    </linearGradient>
                    <linearGradient id="mkzfillH" gradientUnits="userSpaceOnUse" x1="0" y1={Y_TOP} x2="0" y2="100">
                      <stop offset="0%" stopColor={C.blueLine} stopOpacity="0.32" />
                      <stop offset="55%" stopColor={C.blueLine} stopOpacity="0.08" />
                      <stop offset="100%" stopColor={C.blueLine} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={bandArea} fill="url(#mkzcashH)" />
                  <path d={hArea} fill="url(#mkzfillH)" />
                  <path d={tLine} fill="none" stroke={C.blueLine} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  {heroScrub !== null ? <line x1={hx(heroScrub)} x2={hx(heroScrub)} y1="0" y2="100" stroke={C.grey} strokeWidth="1" vectorEffect="non-scaling-stroke" /> : null}
                </svg>
                <span style={{ position: "absolute", left: hx(hIdx) + "%", top: hy(totSer[hIdx]) + "%", width: heroScrub !== null ? 14 : 12, height: heroScrub !== null ? 14 : 12, transform: "translate(-50%,-50%)", borderRadius: 999, background: C.ochre, border: "3px solid " + C.white, boxSizing: "border-box", pointerEvents: "none" }} />
                {flowMarkers(cashGroups, (i) => bandY(cashSer[i]), "hero")}
                {flowMarkers(portGroups, (i) => hy(totSer[i]), "hero")}
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey, marginTop: 8, lineHeight: 1.4 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ minHeight: 17, color: flowNow(heroScrub) ? C.cashLine : C.grey }}>{flowNow(heroScrub) ? flowNow(heroScrub) : "Time-weighted return, excl. deposits and withdrawals"}</span>
                  <button type="button" aria-expanded={aboutOpen} aria-controls="mkz-about-numbers" onClick={() => setAboutOpen(!aboutOpen)} style={{ border: "none", background: "transparent", padding: "0 2px", minHeight: 44, fontFamily: F.mono, fontSize: 12, color: C.blueLine, textDecoration: "underline", cursor: "pointer" }}>
                    About these numbers
                  </button>
                </div>
                {aboutOpen ? (
                  <div id="mkz-about-numbers" style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 2 }}>
                    <div>Cash band scaled for visibility, not to scale.</div>
                    <div>Dots mark flows: filled = money in, hollow = money out. Tap a dot for details.</div>
                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 999, background: C.blueLine, display: "inline-block" }} />Blue dots: Portfolio flows</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 999, background: C.cashLine, display: "inline-block" }} />Ochre dots: Cash flows</span>
                    </div>
                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 11, height: 11, background: C.white, border: "2px solid " + C.cashLine, boxSizing: "border-box", display: "inline-block", transform: "rotate(45deg)" }} />Diamond: internal transfer (Cash → Portfolio)</span>
                    </div>
                    <div>% is a time-weighted return, excl. deposits and withdrawals, so it won't equal $ ÷ opening balance.</div>
                  </div>
                ) : null}
              </div>
              <div style={{ marginTop: 14 }}>
                <Seg pv fit label="Period" options={["1D", "1W", "1M", "1Y", "Max"]} value={range} onChange={(v) => { setRange(v as Range); setHeroScrub(null); }} />
              </div>
              <div className="mkz-tiles" role="tablist" aria-label="Portfolio or Cash view">
                {(["Portfolio", "Cash"] as Tab[]).map((t) => {
                  const on = tab === t;
                  const isCash = t === "Cash";
                  const v = isCash ? cashSer[hIdx] : ser[hIdx];
                  const base = isCash ? cashSer[0] : ser[0];
                  const chgPct = isCash ? ((v - base) / base) * 100 : pTwr[hIdx];
                  const accent = isCash ? C.ochre : C.blueLine;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="tab"
                      id={"mkz-viewtab-" + t}
                      aria-selected={on}
                      aria-controls="mkz-view-panel"
                      tabIndex={on ? 0 : -1}
                      onClick={() => setTab(t)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
                          e.preventDefault();
                          const next: Tab = e.key === "Home" ? "Portfolio" : e.key === "End" ? "Cash" : t === "Portfolio" ? "Cash" : "Portfolio";
                          setTab(next);
                          const el = typeof document !== "undefined" ? document.getElementById("mkz-viewtab-" + next) : null;
                          if (el) el.focus();
                        }
                      }}
                      className="mkz-tile mkz-viewtile"
                      style={{ textAlign: "left", cursor: "pointer", minHeight: 44, border: "1px solid " + (on ? accent : "transparent"), boxShadow: on ? "inset 0 0 0 1px " + accent : "none", color: C.ink, fontFamily: F.body }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 2, background: accent, flex: "0 0 auto" }} />
                        <span style={labelStyle}>{t}</span>
                      </div>
                      <div style={{ fontFamily: F.mono, fontSize: 15, color: isCash ? C.cashLine : C.blueVal, marginTop: 4 }}>{usd(v)}</div>
                      <div style={{ fontFamily: F.mono, fontSize: 12, letterSpacing: "-0.03em", whiteSpace: "nowrap", color: isCash ? C.grey : tone(v - base), marginTop: 3 }}>{isCash ? signed(intCum[hIdx]) + " interest" : pct(chgPct, 2)}</div>
                    </button>
                  );
                })}
              </div>
            </div>


            <div id="mkz-view-panel" role="tabpanel" aria-labelledby={"mkz-viewtab-" + tab} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {tab === "Portfolio" ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {notes ? (
                  <Note n="3">
                    The Portfolio and Cash pills above are the view switch. The panel directly under the card swaps with it. Portfolio shows Exposure as a donut, with Weights: target vs actual directly beneath it. Group the donut by asset, asset class, region or sector; hover or tap a slice to see its share.
                  </Note>
                ) : null}
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {/* exposure */}
                  <Card>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={labelStyle}>Exposure</span>

                    </div>
                    <div style={{ marginTop: 10 }}>
                      <Seg tall wrap label="Group exposure by" options={["Asset", "Asset class", "Region", "Sector"]} value={dim} onChange={(v) => { setDim(v as Dim); setHover(null); setPin(null); setOtherOpen(false); }} />
                    </div>

                    <div>
                      <div style={{ display: "flex", justifyContent: "center", margin: "16px 0 8px" }}>
                          <svg viewBox="0 0 140 140" width="100%" role="group" aria-label="Exposure donut chart" style={{ maxWidth: 190, height: "auto", display: "block" }}>
                            <g transform="rotate(-90 70 70)">
                              <circle cx="70" cy="70" r={R} fill="none" stroke={C.linen} strokeWidth="18" />
                              {arcs.map((s) => (
                                <circle
                                  key={s.k}
                                  cx="70"
                                  cy="70"
                                  r={R}
                                  fill="none"
                                  stroke={s.color}
                                  strokeWidth={sliceIsHot(s) ? 22 : 18}
                                  strokeOpacity={hot !== null && !sliceIsHot(s) ? 0.35 : 1}
                                  strokeDasharray={Math.max(0, s.len - 1.5) + " " + CIRC}
                                  strokeDashoffset={-s.off}
                                  className="mkz-slice"
                                  role="button"
                                  tabIndex={0}
                                  aria-label={s.k + ", " + s.v.toFixed(1) + "%"}
                                  onPointerEnter={() => setHover(s.k)}
                                  onPointerLeave={() => setHover(null)}
                                  onFocus={() => setHover(s.k)}
                                  onBlur={() => setHover(null)}
                                  onKeyDown={keyAct(() => onSliceClick(s.k))}
                                  onClick={() => onSliceClick(s.k)}
                                  style={{ cursor: "pointer" }}
                                />
                              ))}
                            </g>
                            {hotSlice ? (
                              (() => {
                                const ls = wrapLabel(hotSlice.k.toUpperCase(), 12);
                                const two = ls.length > 1;
                                return (
                                  <g>
                                    <text x="70" y={two ? 60 : 68} textAnchor="middle" style={{ fontFamily: F.head, fontSize: 24, fill: C.ink }}>{hotSlice.v.toFixed(1)}%</text>
                                    {ls.map((l, li) => (
                                      <text key={li} x="70" y={(two ? 75 : 85) + li * 12} textAnchor="middle" style={{ fontFamily: F.mono, fontSize: 11, fill: C.grey }}>{l}</text>
                                    ))}
                                  </g>
                                );
                              })()
                            ) : (
                              <g>
                                <text x="70" y="62" textAnchor="middle" style={{ fontFamily: F.mono, fontSize: 12, fill: C.grey }}>TOTAL</text>
                                <text x="70" y="80" textAnchor="middle" style={{ fontFamily: F.head, fontSize: 13.5, fill: C.ink }}>{usd(PORTFOLIO_TOTAL)}</text>
                              </g>
                            )}
                          </svg>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14, paddingTop: 14, borderTop: "1px solid " + C.linen }}>
                          <span style={{ display: "inline-flex", alignItems: "baseline", gap: 8 }}>
                            <span style={{ ...labelStyle, fontSize: 10.5 }}>Weights: target vs actual</span>
                            {dim !== "Asset" ? <span style={{ fontFamily: F.mono, fontSize: 11, color: C.grey }}>By asset</span> : null}
                          </span>
                          <span style={{ fontFamily: F.mono, fontSize: 11, color: C.grey }}>Band ±{BAND.toFixed(1)} pp</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
                          {HOLDINGS.map((h) => {
                            const drift = h.actual - h.target;
                            const out = Math.abs(drift) >= BAND;
                            const gk = dim === "Asset" ? h.name : dim === "Asset class" ? h.cls : dim === "Region" ? h.region : h.sector;
                            const gs = sliceList.find((s) => s.k === gk || s.members.indexOf(gk) >= 0);
                            const rowHot = gs !== undefined && sliceIsHot(gs);
                            return (
                              <div
                                key={h.id}
                                onPointerEnter={() => setHover(gs ? gs.k : gk)}
                                onPointerLeave={() => setHover(null)}
                                onClick={() => toggle(gs ? gs.k : gk)}
                                style={{ borderRadius: 8, background: rowHot ? C.paper : "transparent", opacity: hot !== null && !rowHot ? 0.55 : 1 }}
                              >
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 }}>
                                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 500 }}>
                                    {dim === "Asset" ? <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 3, background: gs ? gs.color : C.stone, flex: "0 0 auto" }} /> : null}
                                    {h.name}
                                  </span>
                                  <span style={{ fontFamily: F.mono, fontSize: 12 }}>
                                    {h.actual.toFixed(1)}% <span style={{ color: C.grey }}>/ {h.target.toFixed(1)}%</span>{" "}
                                    <span style={{ color: out ? C.ochreText : C.grey, fontWeight: out ? 600 : 400 }}>{(drift >= 0 ? "+" : "\u2212") + Math.abs(drift).toFixed(1)}</span>
                                    {out ? <span className="mkz-sr"> outside band</span> : null}
                                  </span>
                                </div>
                                <div style={{ position: "relative", height: 8, background: C.linen, borderRadius: 999 }}>
                                  <div style={{ width: Math.min(100, h.actual * 3.2) + "%", height: "100%", background: out ? C.ochre : C.blue, borderRadius: 999 }} />
                                  <div style={{ position: "absolute", top: -3, left: Math.min(100, h.target * 3.2) + "%", width: 2, height: 14, background: C.ink, borderRadius: 1 }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div style={{ display: "flex", gap: 14, marginTop: 14, fontFamily: F.mono, fontSize: 10.5, color: C.grey, flexWrap: "wrap" }}>
                          <span>Bar: actual</span>
                          <span>Tick: target</span>
                          <span style={{ color: C.ochreText }}>Ochre: outside band</span>
                        </div>
                        <div style={{ fontSize: 12.5, color: C.grey, marginTop: 10, lineHeight: 1.45 }}>
                          Traders swap against your pools and bring the portfolio back to its targets.
                        </div>
                        <div style={{ display: "flex", marginTop: 14 }}>
                          <button
                            type="button"
                            onClick={() => openModal("Balance")}
                            disabled={!anyOut}
                            aria-describedby={!anyOut ? "mkz-bal-reason" : undefined}
                            style={{ flex: 1, minHeight: 44, padding: "10px 18px", borderRadius: 12, border: "1px solid " + C.stone, background: "transparent", color: C.ink, fontFamily: F.body, fontSize: 14, fontWeight: 600, cursor: anyOut ? "pointer" : "not-allowed", opacity: anyOut ? 1 : 0.45 }}
                          >
                            Balance
                          </button>
                        </div>
                        {!anyOut ? <div id="mkz-bal-reason" style={{ fontFamily: F.mono, fontSize: 12, color: C.grey, textAlign: "center", marginTop: 6 }}>All holdings within ±{BAND.toFixed(1)} pp.</div> : null}
                      </div>
                  </Card>
                </div>
                {tallFrame ? (
                  <div className="mkz-actions" style={{ display: "flex", gap: 10, maxWidth: 360 }}>
                    <Btn label="Deposit" primary onClick={() => openModal("Deposit")} />
                    <Btn label="Withdraw" onClick={() => openModal("Withdraw")} />
                  </div>
                ) : null}


              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="mkz-grid">
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="mkz-vc">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={labelStyle}>Cash account</span>
                      <Pill kind="ochre">{CASH_APY.toFixed(2)}% APY, example</Pill>
                    </div>
                    <div className="mkz-vc-num">{usd(cashSer[hIdx])}</div>
                    <div style={{ fontFamily: F.mono, fontSize: 13, whiteSpace: "nowrap" }}>
                      <div style={{ color: C.cashLine, minHeight: 20 }}>{signed(intCum[hIdx])} interest, {RANGE_PHRASE[range]}</div>
                      <div style={{ color: C.grey, minHeight: 20, display: "flex", gap: 12 }}>
                        <span>{signed(netCum[hIdx])} cash net deposits</span>
                        {heroScrub !== null ? <span>{labelFor(range, heroScrub)}</span> : null}
                      </div>
                    </div>
                    <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey, marginTop: 4 }}>Stablecoin cash, withdraw anytime</div>
                    <div
                      className="mkz-vchart"
                      role="img"
                      tabIndex={0}
                      aria-label={"Cash balance chart for " + range + ", from " + usd(cashSer[0]) + " to " + usd(cashSer[cfg.n]) + ". " + flowSummary + " Use the left and right arrow keys to inspect values."}
                      onPointerMove={onHeroMove}
                      onPointerDown={onHeroMove}
                      onPointerLeave={() => setHeroScrub(null)}
                      onKeyDown={onHeroKey}
                      onBlur={() => setHeroScrub(null)}
                      style={{ position: "relative", marginTop: 22, touchAction: "pan-y", cursor: "crosshair", borderRadius: 6 }}
                    >
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
                        <defs>
                          <linearGradient id="mkzfillC" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={C.ochre} stopOpacity="0.32" />
                            <stop offset="100%" stopColor={C.ochre} stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d={cashArea} fill="url(#mkzfillC)" />
                        <path d={cashLine} fill="none" stroke={C.ochre} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                        {heroScrub !== null ? <line x1={hx(heroScrub)} x2={hx(heroScrub)} y1="0" y2="100" stroke={C.grey} strokeWidth="1" vectorEffect="non-scaling-stroke" /> : null}
                      </svg>
                      <span style={{ position: "absolute", left: hx(hIdx) + "%", top: cashY(cashSer[hIdx]) + "%", width: heroScrub !== null ? 14 : 12, height: heroScrub !== null ? 14 : 12, transform: "translate(-50%,-50%)", borderRadius: 999, background: C.ochre, border: "3px solid " + C.white, boxSizing: "border-box", pointerEvents: "none" }} />
                      {flowMarkers(cashGroups, (i) => cashY(cashSer[i]), "cash")}
                    </div>
                    <div style={{ fontFamily: F.mono, fontSize: 12, marginTop: 8, lineHeight: 1.4, minHeight: 17, color: flowNow(heroScrub) ? C.cashLine : C.grey }}>{flowNow(heroScrub) ? flowNow(heroScrub) : "Dots mark flows: filled = money in, hollow = money out. Tap a dot for details."}</div>
                    <div style={{ marginTop: 14 }}>
                      <Seg pv fit label="Period" options={["1D", "1W", "1M", "1Y", "Max"]} value={range} onChange={(v) => { setRange(v as Range); setHeroScrub(null); }} />
                    </div>
                  </div>
                  <Card style={{ background: C.linen, border: "none" }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 4 }}>Where the yield comes from</div>
                    <div style={{ fontSize: 12.5, color: C.grey, lineHeight: 1.5 }}>
                      Your cash sits in a stablecoin pool. Traders pay a swap fee on every trade, and your share is shown as APY. The rate is variable and not guaranteed. Stablecoins carry risk.
                    </div>
                  </Card>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="mkz-vc">
                    <div style={labelStyle}>Projected yield</div>
                    <div className="mkz-vc-num" style={{ color: C.cashLine }}>{signed(projYield)}</div>
                    <div style={{ fontFamily: F.mono, fontSize: 13, color: C.grey }}>Yield after {horizon} at {scenarioRate.toFixed(2)}%</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14 }}>
                      <span style={{ fontFamily: F.mono, fontSize: 13, color: C.grey }}>Balance</span>
                      <span style={{ fontFamily: F.mono, fontSize: 16, fontWeight: 500 }}>{usd(projAmt)}</span>
                    </div>
                    <input type="range" aria-label="Balance for the projection" min={1000} max={100000} step={10} value={projAmt} onChange={(e: ChangeEvent<HTMLInputElement>) => setProjAmt(Number(e.target.value))} style={{ width: "100%", accentColor: C.ochre, margin: "10px 0 12px" }} />
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <Seg pv fit label="Scenario" options={["Low", "Base", "High"]} value={scenario} onChange={setScenario} />
                    </div>
                    <div
                      className="mkz-vchart"
                      role="img"
                      aria-label={"Projected balance over " + horizon + ", from " + usd(projAmt) + " to " + usd(projEnd) + ", example"}
                      style={{ position: "relative", marginTop: 22 }}
                    >
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
                        <defs>
                          <linearGradient id="mkzfillP" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={C.ochre} stopOpacity="0.32" />
                            <stop offset="100%" stopColor={C.ochre} stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d={projArea} fill="url(#mkzfillP)" />
                        <path d={projLine} fill="none" stroke={C.ochre} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                      </svg>
                      <span style={{ position: "absolute", left: "100%", top: projY(projEnd) + "%", width: 12, height: 12, transform: "translate(-50%,-50%)", borderRadius: 999, background: C.ochre, border: "3px solid " + C.white, boxSizing: "border-box", pointerEvents: "none" }} />
                    </div>
                    <div style={{ marginTop: 18 }}>
                      <Seg pv fit label="Horizon" options={["1M", "6M", "1Y", "5Y"]} value={horizon} onChange={setHorizon} />
                    </div>
                    <div className="mkz-tiles">
                      <div className="mkz-tile">
                        <div style={labelStyle}>Balance</div>
                        <div style={{ fontFamily: F.mono, fontSize: 15, marginTop: 4 }}>{usd(projAmt)}</div>
                      </div>
                      <div className="mkz-tile">
                        <div style={labelStyle}>End balance</div>
                        <div style={{ fontFamily: F.mono, fontSize: 15, marginTop: 4 }}>{usd(projEnd)}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: C.grey, marginTop: 12, lineHeight: 1.4 }}>Illustration with invented rates, compounded monthly. Not a forecast or a promise.</div>
                  </div>
                  <div style={{ background: C.blue, color: C.onBlue, borderRadius: 16, padding: 18 }}>
                    <div style={{ fontFamily: F.head, fontSize: 24, fontWeight: 500, lineHeight: 1.15 }}>Put your stables to work</div>
                    <div style={{ fontSize: 13.5, color: "rgba(255,255,255,0.82)", marginTop: 6, lineHeight: 1.45 }}>Earn extra yield on your stablecoins by providing them as liquidity.</div>
                    <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.82)", marginTop: 10, lineHeight: 1.45 }}>By default we place your stables in the pool with the highest current APY.</div>
                    <div style={{ marginTop: 8 }}><Pill kind="ochre">USDC–USDT · 7.80% APY, example</Pill></div>
                    <a
                      href="https://markowitz.finance/pools"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 46, marginTop: 14, borderRadius: 12, background: C.ochre, color: C.onOchre, fontFamily: F.body, fontSize: 14.5, fontWeight: 600, textDecoration: "none" }}
                    >
                      Provide liquidity →
                    </a>
                    <div style={{ fontFamily: F.mono, fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 10, lineHeight: 1.5 }}>Yields vary; providing liquidity carries risk.</div>
                  </div>
                  <Card>
                    <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14.5 }}>Auto-invest my yield</div>
                        <div style={{ fontSize: 12.5, color: C.grey, marginTop: 3, lineHeight: 1.4 }}>Each monthly payout moves into your portfolio at its target weights.</div>
                      </div>
                      <Switch on={autoInvest} onChange={setAutoInvest} label="Auto-invest my yield" />
                    </div>
                    {autoInvest ? (
                      <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 12, color: C.ochreText }}>Next: about {usd(accrued * (DAYS_IN_MONTH / DAYS_ELAPSED))} on Jan 1</div>
                    ) : null}
                  </Card>
                  <Card>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <span style={labelStyle}>Payout history</span>
                      <span style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>Total {usd(paidTotal)}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 64, margin: "12px 0 6px" }}>
                      {[...PAYOUTS].reverse().map((p) => (
                        <div key={p.m} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, justifyContent: "flex-end", height: "100%" }}>
                          <div style={{ width: "100%", height: (p.amt / maxPayout) * 48, background: C.blue, borderRadius: 4 }} />
                          <span style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>{p.m.slice(0, 3)}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid " + C.linen }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>Dec 2026</div>
                        <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>Accruing, {CASH_APY.toFixed(2)}%</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontFamily: F.mono, fontSize: 14, color: C.grey }}>{signed(accrued)}</div>
                        <Pill kind="linen">Pending</Pill>
                      </div>
                    </div>
                    {PAYOUTS.map((p) => (
                      <div key={p.m} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid " + C.linen }}>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{p.m}</div>
                          <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>Paid {p.paid}, {p.rate.toFixed(2)}%</div>
                        </div>
                        <div style={{ fontFamily: F.mono, fontSize: 14, color: C.cashLine }}>{signed(p.amt)}</div>
                      </div>
                    ))}
                  </Card>
                </div>
              </div>
              {tallFrame ? (
                  <div className="mkz-actions" style={{ display: "flex", gap: 10, maxWidth: 360 }}>
                    <Btn label="Deposit" primary onClick={() => openModal("Deposit")} />
                    <Btn label="Withdraw" onClick={() => openModal("Withdraw")} />
                  </div>
                ) : null}
              </div>
            )}
            </div>

            {/* activity */}
            {notes ? (
              <Note n="4">
                One shared Activity list for portfolio and cash. "View all" would open the existing /activity page.
              </Note>
            ) : null}
            <Card>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
                <span style={labelStyle}>Activity</span>
                <div className="mkz-segwrap" style={{ minWidth: 220, maxWidth: "100%" }}>
                  <Seg tall fit label="Activity filter" options={["All", "Portfolio", "Cash"]} value={filter} onChange={(v) => setFilter(v as Filter)} />
                </div>
              </div>
              {activityRows.length === 0 ? (
                <div style={{ padding: "18px 0", borderTop: "1px solid " + C.linen, textAlign: "center", fontSize: 13.5, color: C.grey }}>{filter === "All" ? "No activity yet." : "No " + filter.toLowerCase() + " activity yet."}</div>
              ) : null}
              {activityRows.map((t) => (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderTop: "1px solid " + C.linen }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: t.kinds.length > 1 ? C.linen : t.kinds[0] === "Cash" ? "rgba(212,162,26,0.2)" : "rgba(43,76,140,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 12, fontWeight: 600, color: t.kinds.length > 1 ? C.grey : t.kinds[0] === "Cash" ? C.ochreText : C.blueLine, flex: "0 0 auto" }}>
                    {t.kinds.length > 1 ? "C\u2192P" : t.kinds[0] === "Cash" ? "C" : "P"}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{t.title}</div>
                    <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>{t.tag}, {t.sub}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: F.mono, fontSize: 13.5, color: t.amount === null || t.transfer ? C.grey : t.interest ? C.cashLine : t.flow ? C.ink : tone(t.amount) }}>{t.amount === null ? "No cash flow" : t.transfer ? "\u2212" + usd(t.amount) + " moved to Portfolio" : signed(t.amount)}</div>
                    <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>{dateOf(t.h)}</div>
                  </div>
                </div>
              ))}
              <button type="button" style={{ display: "flex", alignItems: "center", width: "100%", minHeight: 44, border: "none", borderTop: "1px solid var(--mkz-outline)", background: "transparent", padding: 0, fontFamily: F.mono, fontSize: 12, color: C.blueLine, cursor: "pointer", textAlign: "left" }}>View all activity</button>
            </Card>

            <div style={{ textAlign: "center", fontFamily: F.mono, fontSize: 12, color: C.grey, lineHeight: 1.6, paddingTop: 4 }}>
              Example data only. No real balances, rates or APY.
              <br />
              This is not financial advice.
            </div>
          </div>

          {/* sticky mobile bar and modal are rendered below the shell */}
        </div>
      </div>

      {!modal && !inlineVisible && !tallFrame ? (
        <div className="mkz-sticky">
          <Btn label="Deposit" primary onClick={() => openModal("Deposit")} />
          <Btn label="Withdraw" onClick={() => openModal("Withdraw")} />
        </div>
      ) : null}

      {modal ? (
        <div className={"mkz-modalwrap" + (tallFrame ? " mkz-modalwrap-tall" : "")} onClick={closeModal} style={{ ...(tallFrame ? { top: modalTop } : {}), visibility: modalReady ? "visible" : "hidden" }}>
          <div ref={modalRef} className={"mkz-modal" + (modal === "Balance" ? " mkz-modal-bal" : " mkz-modal-dw")} role="dialog" aria-modal="true" aria-labelledby="mkz-modal-title" tabIndex={-1} onClick={(e) => e.stopPropagation()} onKeyDown={onModalKey} style={{ background: C.paper, borderRadius: 22, padding: 20, ...(tallFrame && modalMaxH ? { maxHeight: modalMaxH } : {}) }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span id="mkz-modal-title" style={{ fontFamily: F.head, fontSize: 24, fontWeight: 500 }}>{modal}</span>
              <button type="button" onClick={closeModal} aria-label={"Close " + modal.toLowerCase() + " dialog"} style={{ minWidth: 44, minHeight: 44, border: "none", background: "transparent", fontFamily: F.mono, fontSize: 12, color: C.grey, cursor: "pointer" }}>Close</button>
            </div>
            {modal === "Balance" ? (
              <div style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: "1 1 auto" }}>
                <div className="mkz-balscroll" style={{ overflowY: "auto", minHeight: 0, flex: "1 1 auto", overscrollBehavior: "contain" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                    <Pill kind="outline">Example data</Pill>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 2, opacity: sent ? 0.6 : 1 }}>
                      <Switch on={fullBal} disabled={sent} onChange={(v) => { if (!sent) setFullBal(v); }} label="Full rebalance to target" />
                      <span aria-hidden="true" onClick={() => { if (!sent) setFullBal(!fullBal); }} style={{ fontFamily: F.mono, fontSize: 12, color: C.ink, cursor: sent ? "default" : "pointer" }}>Full rebalance to target</span>
                    </span>
                  </div>
                  <div style={{ ...labelStyle, margin: "6px 0 2px", display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <span>Trades to target</span>
                    <span>actual / target</span>
                  </div>
                  {balTrades.map((h) => (
                    <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 0", borderTop: "1px solid " + C.linen, minHeight: 40 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{h.name}</div>
                        <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>{h.actual.toFixed(1)}% / {h.target.toFixed(1)}%</div>
                      </div>
                      <div style={{ textAlign: "right", fontFamily: F.mono, fontSize: 13 }}>
                        <div>{h.trade > 0 ? "Buy" : "Sell"} {usd(Math.abs(h.trade))}</div>
                        <div style={{ fontSize: 12, color: C.grey }}>After {h.after.toFixed(1)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mkz-balfoot" style={{ flex: "0 0 auto", borderTop: "1px solid " + C.stone, paddingTop: 10, marginTop: 4 }}>
                  {sent ? null : (
                  <>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3px 12px", fontFamily: F.mono, fontSize: 12 }}>
                    <span style={{ color: C.grey }}>Total sells</span>
                    <span style={{ textAlign: "right" }}>{usd(balSells)}</span>
                    <span style={{ color: C.grey }}>Total buys</span>
                    <span style={{ textAlign: "right" }}>{usd(balBuys)}</span>
                    <span style={{ color: C.grey }}>Est. network fee</span>
                    <span style={{ textAlign: "right" }}>~{usd(NET_FEE)}, example</span>
                    <span style={{ color: C.grey }}>Max slippage</span>
                    <span style={{ textAlign: "right" }}>{MAX_SLIPPAGE.toFixed(2)}%, example</span>
                  </div>
                  <div style={{ fontSize: 12, color: C.grey, marginTop: 6, lineHeight: 1.4 }}>
                    {!fullBal && balSells > 0 && balBuys > 0 ? "Proceeds buy underweight assets. " : ""}
                    {balAfterOut.length === 0 ? "After: all within ±" + BAND.toFixed(1) + " pp. " : "After: " + balAfterOut.length + " outside ±" + BAND.toFixed(1) + " pp. "}
                    Estimates, example data; prices move before trades execute.
                  </div>
                  </>
                  )}
                  {sent ? <div ref={balStatusRef} role="status" tabIndex={-1} style={{ fontFamily: F.mono, fontSize: 12, color: C.ochreText, outline: "none" }}>Prototype only. No trades were made.</div> : null}
                  <div className="mkz-modalactions" style={{ display: "flex", gap: 10, marginTop: 10 }}>
                    <Btn label="Cancel" onClick={closeModal} />
                    {sent ? <Btn label="Done" primary onClick={closeModal} /> : <Btn label="Confirm balance" primary disabled={balTrades.length === 0} onClick={() => setSent(true)} />}
                  </div>
                </div>
              </div>
            ) : (
            <div style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: "1 1 auto" }}>
            <div style={{ overflowY: "auto", minHeight: 0, flex: "1 1 auto", overscrollBehavior: "contain" }}>
            <div style={{ ...labelStyle, margin: "12px 0 6px" }}>{modal === "Deposit" ? "Deposit to" : "Withdraw from"}</div>
            <Seg fit label={modal === "Deposit" ? "Deposit to" : "Withdraw from"} options={["Portfolio", "Cash"]} value={target} onChange={setTarget} />
            <div style={{ fontSize: 12.5, color: C.grey, margin: "10px 0 0", lineHeight: 1.45 }}>
              {target === "Cash"
                ? "Cash earns the example stablecoin rate and can be withdrawn anytime."
                : modal === "Deposit"
                  ? "Your deposit is split across your target weights."
                  : "Assets are sold back to stablecoin in line with your weights (illustrative)."}
            </div>
            <div style={{ ...labelStyle, margin: "16px 0 6px", display: "flex", justifyContent: "space-between", gap: 8 }}>
              <label htmlFor="mkz-amt">Amount (USD stablecoin)</label>
              <span>{modal === "Deposit" ? "Wallet balance" : "Available"} {usd(available)}</span>
            </div>
            <input
              id="mkz-amt"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={amountText}
              aria-invalid={amtError !== ""}
              aria-describedby={amtError !== "" ? "mkz-amt-err" : undefined}
              onChange={(e: ChangeEvent<HTMLInputElement>) => { setAmountText(e.target.value); setSent(false); }}
              style={{ width: "100%", padding: "12px 14px", minHeight: 48, borderRadius: 12, border: "1px solid " + (amtError !== "" ? C.neg : C.stone), background: C.white, fontFamily: F.mono, fontSize: 20, color: C.ink }}
            />
            {amtError !== "" ? <div id="mkz-amt-err" role="alert" style={{ fontFamily: F.mono, fontSize: 12, color: C.neg, marginTop: 6 }}>{amtError}</div> : null}
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              {["100", "500", "1000"].map((v) => (
                <button type="button" key={v} onClick={() => setAmountText(v)} style={{ minHeight: 44, minWidth: 56, border: "1px solid " + C.stone, background: "transparent", borderRadius: 999, padding: "6px 14px", fontFamily: F.mono, fontSize: 12, cursor: "pointer", color: C.ink }}>
                  {"$" + (v === "1000" ? "1,000" : v)}
                </button>
              ))}
              {modal === "Withdraw" ? (
                <button type="button" onClick={() => setAmountText(available.toFixed(2))} style={{ minHeight: 44, minWidth: 56, border: "1px solid " + C.stone, background: "transparent", borderRadius: 999, padding: "6px 14px", fontFamily: F.mono, fontSize: 12, cursor: "pointer", color: C.ink }}>
                  All
                </button>
              ) : null}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey, marginTop: 12 }}>Network fee ~{usd(NET_FEE)}, example</div>
            {resultText !== "" ? <div style={{ fontFamily: F.mono, fontSize: 13, color: C.ink, marginTop: 4 }}>{resultText}</div> : null}
            <div style={{ fontSize: 12.5, color: C.grey, margin: "12px 0 0", lineHeight: 1.45 }}>
              {modal === "Deposit"
                ? "From your connected wallet, on Solana." + (target === "Cash" ? " Interest starts accruing the same day." : "")
                : "To your connected wallet, on Solana." + (target === "Cash" ? " Accrued interest for the month stays and is paid on the 1st." : "")}
            </div>
            {sent ? <div style={{ fontFamily: F.mono, fontSize: 12, color: C.ochreText, marginTop: 12 }}>Prototype only. Nothing was sent.</div> : null}
            </div>
            <div className="mkz-modalactions" style={{ flex: "0 0 auto", display: "flex", gap: 10, marginTop: 12, paddingTop: 12, borderTop: "1px solid " + C.stone }}>
              <Btn label="Cancel" onClick={closeModal} />
              <Btn label={"Confirm " + modal.toLowerCase()} primary disabled={!amtOk} onClick={() => setSent(true)} />
            </div>
            </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
