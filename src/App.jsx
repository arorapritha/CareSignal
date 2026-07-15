import React, { useState, useMemo } from "react";
import {
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area,
  Legend, Cell, LabelList,
} from "recharts";
import {
  Activity, Users, HeartPulse, TrendingUp, FlaskConical, Filter,
  Radio, ArrowUpRight, ArrowDownRight, Info, Database, RefreshCw,
  CheckCircle2, ArrowRight, Link2,
} from "lucide-react";

const T = {
  ink: "#0A0E17",
  surface: "#121826",
  surface2: "#1A2233",
  border: "#26304A",
  borderSoft: "#1C2436",
  hi: "#EDF2FA",
  lo: "#8291AA",
  faint: "#4E5A73",
  teal: "#35D0B8",
  tealDim: "#1B4A45",
  coral: "#F0724A",
  coralDim: "#4A2A20",
  violet: "#8B85F0",
  violetDim: "#312E5C",
  amber: "#F5B942",
};

const fontDisplay = "'Space Grotesk', sans-serif";
const fontBody = "'Inter', sans-serif";
const fontMono = "'IBM Plex Mono', monospace";

function seededRand(seed) {
  let s = seed;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildHcpSample() {
  const rand = seededRand(90210);
  const tiers = [
    { name: "Key Opinion Driver", n: 15, color: T.teal, xMin: 62, xMax: 96, yMin: 18, yMax: 38 },
    { name: "Core Engager", n: 30, color: T.violet, xMin: 32, xMax: 68, yMin: 4, yMax: 22 },
    { name: "Low Engagement", n: 15, color: T.faint, xMin: 4, xMax: 34, yMin: -4, yMax: 10 },
  ];
  const points = [];
  tiers.forEach((t) => {
    for (let i = 0; i < t.n; i++) {
      points.push({
        engagement: +(t.xMin + rand() * (t.xMax - t.xMin)).toFixed(1),
        preferenceShift: +(t.yMin + rand() * (t.yMax - t.yMin)).toFixed(1),
        tier: t.name,
        color: t.color,
        rx: Math.round(400 + rand() * 3600),
      });
    }
  });
  return points;
}

const HCP_TIER_COUNTS = [
  { tier: "Key Opinion Driver", count: 157, color: T.teal },
  { tier: "Core Engager", count: 310, color: T.violet },
  { tier: "Low Engagement", count: 153, color: T.faint },
];

const COHORT_ADHERENCE = [
  { label: "High copay, no support", rate: 59.9, n: 897 },
  { label: "High copay, enrolled", rate: 51.8, n: 525 },
  { label: "Standard copay, no support", rate: 40.2, n: 1483 },
  { label: "Standard copay, enrolled", rate: 31.9, n: 919 },
  { label: "Low copay, no support", rate: 24.5, n: 1006 },
  { label: "Low copay, enrolled", rate: 21.1, n: 570 },
];

const RISK_DRIVERS = [
  { feature: "Distance to pharmacy", importance: 23.7 },
  { feature: "High copay tier", importance: 18.9 },
  { feature: "Low copay tier", importance: 10.3 },
  { feature: "Missed doses (30d)", importance: 9.1 },
  { feature: "Days on therapy", importance: 8.6 },
  { feature: "Prescriber influence score", importance: 7.7 },
];

const AB_TREND = [
  { week: "Wk 1", control: 58.0, nudge: 60.2 },
  { week: "Wk 2", control: 59.1, nudge: 63.4 },
  { week: "Wk 3", control: 59.6, nudge: 66.1 },
  { week: "Wk 4", control: 60.2, nudge: 68.0 },
  { week: "Wk 5", control: 60.8, nudge: 69.5 },
  { week: "Wk 6", control: 61.18, nudge: 70.53 },
];

const FUNNEL = [
  { stage: "Enrolled in support program", n: 5400, pct: 100 },
  { stage: "Completed digital onboarding", n: 4860, pct: 90.0 },
  { stage: "First on-time refill", n: 3791, pct: 78.0 },
  { stage: "Adherent at day 90", n: 2842, pct: 75.0 },
  { stage: "Adherent at day 180", n: 2132, pct: 75.0 },
];

const ADHERENCE_TREND = [
  { month: "Feb", rate: 55.4 },
  { month: "Mar", rate: 56.8 },
  { month: "Apr", rate: 58.1 },
  { month: "May", rate: 59.6 },
  { month: "Jun", rate: 60.9 },
  { month: "Jul", rate: 61.8 },
];

const REGIONAL_ENGAGEMENT = [
  { region: "Northeast", hcps: 175, engagement: 68 },
  { region: "South", hcps: 168, engagement: 61 },
  { region: "Midwest", hcps: 140, engagement: 57 },
  { region: "West", hcps: 137, engagement: 64 },
];

const VEEVA_SOURCES = [
  { name: "Veeva CRM", detail: "Rep visits + call activity", records: "18,420 activity records", cadence: "Nightly", lastSync: "12 min ago" },
  { name: "Veeva Network", detail: "HCP master data + licensure", records: "620 HCP profiles", cadence: "Weekly", lastSync: "6 hrs ago" },
  { name: "Veeva OpenData", detail: "Reference data for HCP/HCO matching", records: "4,180 reference records", cadence: "Weekly", lastSync: "6 hrs ago" },
  { name: "Veeva MyInsights", detail: "HCP survey + stated preference", records: "2,340 survey responses", cadence: "Weekly", lastSync: "1 day ago" },
  { name: "Pharmacy / claims feed", detail: "Patient fill + adherence data (Informatica ETL)", records: "5,400 patient records", cadence: "Nightly", lastSync: "12 min ago" },
];

function KpiCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <div
      style={{
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: 10,
        padding: "clamp(13px, 1.6vw, 22px) clamp(16px, 1.8vw, 24px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "clamp(6px, 0.8vw, 12px)",
        minWidth: 0,
        height: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Icon size={14} color={accent || T.lo} strokeWidth={2} style={{ flexShrink: 0 }} />
        <span style={{ fontFamily: fontBody, fontSize: "clamp(11px, 0.85vw, 13px)", color: T.lo, letterSpacing: 0.3, textTransform: "uppercase" }}>
          {label}
        </span>
      </div>
      <div style={{ fontFamily: fontMono, fontSize: "clamp(21px, 2.2vw, 32px)", color: T.hi, fontWeight: 600, letterSpacing: -0.5 }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontFamily: fontBody, fontSize: "clamp(11px, 0.9vw, 14px)", color: T.lo }}>{sub}</div>
      )}
    </div>
  );
}

function SectionLabel({ children, icon: Icon }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
      {Icon && <Icon size={15} color={T.teal} strokeWidth={2} />}
      <h3 style={{ fontFamily: fontDisplay, fontSize: 15, color: T.hi, fontWeight: 600, margin: 0, letterSpacing: 0.1 }}>
        {children}
      </h3>
    </div>
  );
}

function Panel({ children, style }) {
  return (
    <div
      style={{
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: 10,
        padding: "16px 18px",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function CareSignalGauge({ value }) {
  const clamped = Math.max(0.5, Math.min(99.5, value));
  const r = 84;
  const cx = 100;
  const cy = 104;
  const pct = clamped / 100;
  const sweepAngle = 180 * pct;
  const toXY = (angleDeg) => {
    const a = (Math.PI / 180) * angleDeg;
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  };
  const [x1, y1] = toXY(180);
  const [x2, y2] = toXY(180 - sweepAngle);
  const largeArc = sweepAngle > 180 ? 1 : 0;

  return (
    <svg
      viewBox="0 0 200 130"
      role="img"
      aria-label={`CareSignal index score ${value} out of 100`}
      style={{ width: "100%", height: "auto", maxWidth: 300, display: "block" }}
    >
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke={T.surface2}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`}
        fill="none"
        stroke={T.teal}
        strokeWidth="12"
        strokeLinecap="round"
        style={{
          transition: "stroke-dashoffset 1s ease-out",
        }}
      />
      <text x={cx} y={cy - 6} textAnchor="middle" fontFamily={fontMono} fontSize="34" fontWeight="600" fill={T.hi}>
        {value}
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" fontFamily={fontBody} fontSize="10.5" fill={T.lo} letterSpacing="0.5">
        / 100
      </text>
    </svg>
  );
}

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div
      style={{
        background: T.surface2,
        border: `1px solid ${T.border}`,
        borderRadius: 8,
        padding: "8px 12px",
        fontFamily: fontBody,
        fontSize: 12,
        color: T.hi,
      }}
    >
      {label && <div style={{ color: T.lo, marginBottom: 4 }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || T.hi, fontFamily: fontMono }}>
          {p.name}: {p.value}
          {unit || ""}
        </div>
      ))}
    </div>
  );
}

function OverviewTab() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, height: "100%", minHeight: 0 }}>
      <div className="cs-ov-row1" style={{ flex: "0 0 auto" }}>
        <Panel style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%" }}>
          <span style={{ fontFamily: fontBody, fontSize: "clamp(11px, 0.85vw, 13px)", color: T.lo, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>
            CareSignal index
          </span>
          <CareSignalGauge value={74} />
          <span style={{ fontFamily: fontBody, fontSize: "clamp(11px, 0.85vw, 13px)", color: T.lo, textAlign: "center", marginTop: 6, lineHeight: 1.5, maxWidth: 220 }}>
            Blended read on engagement, risk coverage, and intervention lift
          </span>
        </Panel>

        <div className="cs-kpi-6" style={{ height: "100%" }}>
          <KpiCard icon={Users} label="HCPs monitored" value="620" sub="5 specialties, 4 regions" accent={T.violet} />
          <KpiCard icon={Radio} label="Field reps synced" value="240" sub="Live from Veeva CRM" accent={T.violet} />
          <KpiCard icon={HeartPulse} label="Patients tracked" value="5,400" sub="Pharmacy + claims feed" accent={T.coral} />
          <KpiCard icon={Activity} label="Risk model AUC" value="0.683" sub="Random forest, 25% holdout" accent={T.teal} />
          <KpiCard icon={Filter} label="Top-20% risk capture" value="31.2%" sub="1.56x lift vs. random" accent={T.teal} />
          <KpiCard icon={FlaskConical} label="Nudge experiment lift" value="+15.3%" sub="p < 0.0001, n = 3,000" accent={T.amber} />
        </div>

        <div
          style={{
            background: T.surface, border: `1px solid ${T.border}`, borderLeft: `3px solid ${T.teal}`,
            borderRadius: 10, padding: "clamp(18px, 2vw, 28px) clamp(20px, 2.2vw, 30px)", display: "flex",
            flexDirection: "column", justifyContent: "center", height: "100%",
          }}
        >
          <span style={{ fontFamily: fontBody, fontSize: "clamp(11px, 0.85vw, 13px)", color: T.teal, textTransform: "uppercase", letterSpacing: 0.6, fontWeight: 600, marginBottom: 10 }}>
            The idea
          </span>
          <p style={{ fontFamily: fontBody, fontSize: "clamp(14px, 1.15vw, 18px)", color: T.hi, lineHeight: 1.6, margin: 0, fontWeight: 500 }}>
            HCP engagement and patient adherence almost always live as two disconnected systems.
            <span style={{ color: T.lo, fontWeight: 400 }}> CareSignal is a personal project joining them into one
            predictive layer — a risk score, an influence model, and a validated nudge experiment, built on a real
            SQL and scikit-learn pipeline. See the Integrations tab for how the sources unify.</span>
          </p>
        </div>
      </div>

      <div className="cs-2col-a" style={{ flex: "1 1 auto", minHeight: 170 }}>
        <Panel style={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <SectionLabel icon={TrendingUp}>Adherence rate trend, last 6 months</SectionLabel>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ADHERENCE_TREND} margin={{ top: 6, right: 12, left: -6, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={T.teal} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={T.teal} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={T.borderSoft} vertical={false} />
                <XAxis dataKey="month" tick={{ fill: T.lo, fontFamily: fontMono, fontSize: 11 }} stroke={T.border} />
                <YAxis tick={{ fill: T.lo, fontFamily: fontMono, fontSize: 11 }} stroke={T.border} unit="%" domain={[50, 66]} width={38} />
                <Tooltip content={<CustomTooltip unit="%" />} />
                <Area type="monotone" dataKey="rate" name="Adherence rate" stroke={T.teal} strokeWidth={2.5} fill="url(#trendFill)" dot={{ r: 3, fill: T.teal, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel style={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <SectionLabel icon={Users}>HCPs by region</SectionLabel>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REGIONAL_ENGAGEMENT} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={T.borderSoft} vertical={false} />
                <XAxis dataKey="region" tick={{ fill: T.lo, fontFamily: fontBody, fontSize: 11 }} stroke={T.border} />
                <YAxis tick={{ fill: T.lo, fontFamily: fontMono, fontSize: 11 }} stroke={T.border} width={30} />
                <Tooltip content={<CustomTooltip unit=" HCPs" />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                <Bar dataKey="hcps" name="HCPs" fill={T.violet} radius={[4, 4, 0, 0]} maxBarSize={42}>
                  <LabelList dataKey="hcps" position="top" fill={T.lo} fontFamily={fontMono} fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function HcpTab() {
  const data = useMemo(() => buildHcpSample(), []);
  const tierGroups = ["Key Opinion Driver", "Core Engager", "Low Engagement"];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Panel>
        <SectionLabel icon={Radio}>HCP engagement vs. prescribing preference shift</SectionLabel>
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart margin={{ top: 8, right: 20, bottom: 8, left: 0 }}>
            <CartesianGrid stroke={T.borderSoft} strokeDasharray="0" />
            <XAxis
              type="number" dataKey="engagement" name="Engagement composite"
              domain={[0, 100]} tick={{ fill: T.lo, fontFamily: fontMono, fontSize: 11 }}
              stroke={T.border} label={{ value: "Engagement composite (visits, portal, survey)", position: "insideBottom", offset: -4, fill: T.lo, fontSize: 11, fontFamily: fontBody }}
            />
            <YAxis
              type="number" dataKey="preferenceShift" name="Preference shift"
              tick={{ fill: T.lo, fontFamily: fontMono, fontSize: 11 }} stroke={T.border}
              label={{ value: "90d preference shift (%)", angle: -90, position: "insideLeft", fill: T.lo, fontSize: 11, fontFamily: fontBody }}
            />
            <ZAxis type="number" dataKey="rx" range={[30, 260]} />
            <Tooltip content={<CustomTooltip unit="" />} cursor={{ stroke: T.border }} />
            {tierGroups.map((tg) => (
              <Scatter
                key={tg}
                name={tg}
                data={data.filter((d) => d.tier === tg)}
                fill={data.find((d) => d.tier === tg)?.color}
                fillOpacity={0.85}
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
        <div style={{ display: "flex", gap: 16, marginTop: 4, flexWrap: "wrap" }}>
          {[
            { c: T.teal, l: "Key opinion driver" },
            { c: T.violet, l: "Core engager" },
            { c: T.faint, l: "Low engagement" },
          ].map((x) => (
            <div key={x.l} style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: fontBody, fontSize: 12, color: T.lo }}>
              <span style={{ width: 9, height: 9, borderRadius: 2, background: x.c, display: "inline-block" }} />
              {x.l}
            </div>
          ))}
        </div>
      </Panel>
      <Panel>
        <SectionLabel icon={Users}>Influence tiering (SQL window function, ranked within specialty)</SectionLabel>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={HCP_TIER_COUNTS} layout="vertical" margin={{ left: 24, right: 24 }}>
            <CartesianGrid stroke={T.borderSoft} horizontal={false} />
            <XAxis type="number" tick={{ fill: T.lo, fontFamily: fontMono, fontSize: 11 }} stroke={T.border} />
            <YAxis type="category" dataKey="tier" width={140} tick={{ fill: T.hi, fontFamily: fontBody, fontSize: 12.5 }} stroke={T.border} />
            <Tooltip content={<CustomTooltip unit=" HCPs" />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
            <Bar dataKey="count" name="HCPs" radius={[0, 4, 4, 0]}>
              {HCP_TIER_COUNTS.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Panel>
    </div>
  );
}

function RiskTab() {
  const sortedCohort = [...COHORT_ADHERENCE].sort((a, b) => b.rate - a.rate);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Panel>
        <SectionLabel icon={HeartPulse}>Non-adherence rate by copay tier &amp; support enrollment</SectionLabel>
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={sortedCohort} layout="vertical" margin={{ top: 4, right: 36, left: 8, bottom: 4 }}>
            <CartesianGrid stroke={T.borderSoft} horizontal={false} />
            <XAxis type="number" unit="%" domain={[0, 70]} tick={{ fill: T.lo, fontFamily: fontMono, fontSize: 11 }} stroke={T.border} />
            <YAxis type="category" dataKey="label" width={190} tick={{ fill: T.hi, fontFamily: fontBody, fontSize: 12 }} stroke={T.border} />
            <Tooltip content={<CustomTooltip unit="%" />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
            <Bar dataKey="rate" name="Non-adherence rate" radius={[0, 4, 4, 0]} maxBarSize={22}>
              {sortedCohort.map((entry, i) => (
                <Cell key={i} fill={entry.rate > 45 ? T.coral : entry.rate > 30 ? T.amber : T.teal} />
              ))}
              <LabelList dataKey="rate" position="right" formatter={(v) => `${v}%`} fill={T.lo} fontFamily={fontMono} fontSize={11} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Panel>
      <div className="cs-2col-b">
        <Panel>
          <SectionLabel icon={Filter}>Top drivers of adherence risk</SectionLabel>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={RISK_DRIVERS} layout="vertical" margin={{ left: 8, right: 24 }}>
              <CartesianGrid stroke={T.borderSoft} horizontal={false} />
              <XAxis type="number" unit="%" tick={{ fill: T.lo, fontFamily: fontMono, fontSize: 11 }} stroke={T.border} />
              <YAxis type="category" dataKey="feature" width={168} tick={{ fill: T.hi, fontFamily: fontBody, fontSize: 11.5 }} stroke={T.border} />
              <Tooltip content={<CustomTooltip unit="% importance" />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="importance" name="Feature importance" fill={T.violet} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel style={{ display: "flex", flexDirection: "column", gap: 14, justifyContent: "center" }}>
          <SectionLabel icon={Activity}>Model card</SectionLabel>
          {[
            ["Model", "Random forest (n=300 trees)"],
            ["AUC", "0.683"],
            ["Precision @ 0.5", "0.587"],
            ["Recall @ 0.5", "0.345"],
            ["Top-20% capture", "31.2% of true non-adherence"],
            ["Lift vs. random", "1.56x"],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${T.borderSoft}`, paddingBottom: 8 }}>
              <span style={{ fontFamily: fontBody, fontSize: 12.5, color: T.lo }}>{k}</span>
              <span style={{ fontFamily: fontMono, fontSize: 12.5, color: T.hi }}>{v}</span>
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}

function AbTab() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="cs-kpi-4">
        <KpiCard icon={FlaskConical} label="Control (30d adherent)" value="61.18%" sub="n = 1,507" />
        <KpiCard icon={FlaskConical} label="Personalized nudge" value="70.53%" sub="n = 1,493" accent={T.teal} />
        <KpiCard icon={ArrowUpRight} label="Absolute lift" value="+9.35 pts" accent={T.teal} />
        <KpiCard icon={ArrowUpRight} label="Significance" value="p < 0.0001" sub="z = 5.40" accent={T.amber} />
      </div>
      <Panel>
        <SectionLabel icon={TrendingUp}>Weekly adherence rate — control vs. personalized refill nudge</SectionLabel>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={AB_TREND} margin={{ top: 8, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="nudgeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={T.teal} stopOpacity={0.3} />
                <stop offset="100%" stopColor={T.teal} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="controlFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={T.faint} stopOpacity={0.18} />
                <stop offset="100%" stopColor={T.faint} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={T.borderSoft} vertical={false} />
            <XAxis dataKey="week" tick={{ fill: T.lo, fontFamily: fontMono, fontSize: 11 }} stroke={T.border} />
            <YAxis tick={{ fill: T.lo, fontFamily: fontMono, fontSize: 11 }} stroke={T.border} unit="%" domain={[54, 74]} width={38} />
            <Tooltip content={<CustomTooltip unit="%" />} />
            <Legend wrapperStyle={{ fontFamily: fontBody, fontSize: 12, color: T.lo }} />
            <Area type="monotone" dataKey="control" name="Control" stroke={T.faint} strokeWidth={2} fill="url(#controlFill)" dot={{ r: 3, fill: T.faint, strokeWidth: 0 }} />
            <Area type="monotone" dataKey="nudge" name="Personalized nudge" stroke={T.teal} strokeWidth={2.5} fill="url(#nudgeFill)" dot={{ r: 3.5, fill: T.teal, strokeWidth: 0 }} />
          </AreaChart>
        </ResponsiveContainer>
      </Panel>
      <Panel>
        <SectionLabel icon={Info}>Experiment design</SectionLabel>
        <div className="cs-exp-grid">
          {[
            ["Hypothesis", "A personalized, timing-aware refill reminder increases 30-day adherence vs. a generic reminder."],
            ["Arms", "Control (standard reminder) vs. personalized nudge (timed to individual refill pattern + copay-aware messaging)"],
            ["Primary metric", "30-day on-time refill adherence (binary)"],
            ["Sample size", "3,000 patients, randomized 1:1"],
            ["Test", "Two-proportion z-test, alpha = 0.05"],
            ["Result", "Reject null — nudge arm significantly outperforms control"],
          ].map(([k, v]) => (
            <div key={k}>
              <div style={{ fontFamily: fontBody, fontSize: 11, color: T.lo, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 3 }}>{k}</div>
              <div style={{ fontFamily: fontBody, fontSize: 13, color: T.hi, lineHeight: 1.5 }}>{v}</div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function FunnelTab() {
  const max = FUNNEL[0].n;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Panel>
        <SectionLabel icon={Filter}>Patient engagement funnel — 90-day enrollment cohort</SectionLabel>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 6 }}>
          {FUNNEL.map((stage, i) => {
            const widthPct = (stage.n / max) * 100;
            const prev = i > 0 ? FUNNEL[i - 1].n : null;
            const dropPct = prev ? (((prev - stage.n) / prev) * 100).toFixed(1) : null;
            return (
              <div key={stage.stage}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontFamily: fontBody, fontSize: 13, color: T.hi }}>{stage.stage}</span>
                  <span style={{ fontFamily: fontMono, fontSize: 12.5, color: T.lo }}>
                    {stage.n.toLocaleString()} <span style={{ color: T.faint }}>({stage.pct}%)</span>
                  </span>
                </div>
                <div style={{ background: T.surface2, borderRadius: 6, height: 22, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${widthPct}%`,
                      height: "100%",
                      background: i === 0 ? T.faint : `linear-gradient(90deg, ${T.violet}, ${T.teal})`,
                      borderRadius: 6,
                    }}
                  />
                </div>
                {dropPct && (
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>
                    <ArrowDownRight size={12} color={T.coral} />
                    <span style={{ fontFamily: fontMono, fontSize: 11, color: T.coral }}>
                      {dropPct}% drop from previous stage
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Panel>
      <Panel>
        <p style={{ fontFamily: fontBody, fontSize: 13, color: T.lo, lineHeight: 1.7, margin: 0 }}>
          The steepest drop is onboarding to first on-time refill (12 pts). CareSignal's risk model flags this
          exact cohort — patients enrolled but not yet refilling — as the highest-value target for the
          personalized nudge, which is the intervention validated in the A/B experiment tab.
        </p>
      </Panel>
    </div>
  );
}

function SyncCard({ source }) {
  return (
    <div style={{ background: T.surface2, border: `1px solid ${T.border}`, borderRadius: 8, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: fontDisplay, fontSize: 13.5, color: T.hi, fontWeight: 600 }}>{source.name}</span>
        <span style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: fontBody, fontSize: 10.5, color: T.teal, background: T.tealDim, padding: "2px 8px", borderRadius: 20 }}>
          <CheckCircle2 size={11} strokeWidth={2.4} />
          Connected
        </span>
      </div>
      <span style={{ fontFamily: fontBody, fontSize: 11.5, color: T.lo, lineHeight: 1.4 }}>{source.detail}</span>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, paddingTop: 8, borderTop: `1px solid ${T.borderSoft}` }}>
        <span style={{ fontFamily: fontMono, fontSize: 11, color: T.hi }}>{source.records}</span>
        <span style={{ fontFamily: fontMono, fontSize: 10.5, color: T.faint }}>{source.cadence} · {source.lastSync}</span>
      </div>
    </div>
  );
}

function IntegrationsTab() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Panel>
        <SectionLabel icon={Database}>Connected data sources</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
          {VEEVA_SOURCES.map((s) => (
            <SyncCard key={s.name} source={s} />
          ))}
        </div>
      </Panel>

      <Panel>
        <SectionLabel icon={Link2}>How it comes together</SectionLabel>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "8px 0" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {VEEVA_SOURCES.map((s) => (
              <div key={s.name} style={{ fontFamily: fontMono, fontSize: 11, color: T.lo, background: T.surface2, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 10px", whiteSpace: "nowrap" }}>
                {s.name}
              </div>
            ))}
          </div>
          <ArrowRight size={18} color={T.faint} strokeWidth={2} style={{ flexShrink: 0 }} />
          <div style={{ fontFamily: fontMono, fontSize: 12, color: T.hi, background: T.violetDim, border: `1px solid ${T.violet}`, borderRadius: 6, padding: "12px 16px", whiteSpace: "nowrap" }}>
            Unified feature store
            <div style={{ fontFamily: fontBody, fontSize: 10.5, color: T.lo, marginTop: 2 }}>SQL joins on prescriber ID</div>
          </div>
          <ArrowRight size={18} color={T.faint} strokeWidth={2} style={{ flexShrink: 0 }} />
          <div style={{ fontFamily: fontMono, fontSize: 12, color: T.hi, background: T.tealDim, border: `1px solid ${T.teal}`, borderRadius: 6, padding: "12px 16px", whiteSpace: "nowrap" }}>
            Risk model + dashboard
            <div style={{ fontFamily: fontBody, fontSize: 10.5, color: T.lo, marginTop: 2 }}>Scored weekly, this app</div>
          </div>
        </div>
        <p style={{ fontFamily: fontBody, fontSize: 12.5, color: T.lo, lineHeight: 1.7, margin: "12px 0 0", maxWidth: 780 }}>
          Veeva CRM and Veeva Network carry HCP identity and engagement activity; Veeva OpenData resolves and
          verifies those HCP/HCO records against a reference master; Veeva MyInsights adds stated preference
          from HCP surveys. All four join against the patient-side pharmacy and claims feed on prescriber ID
          inside a single SQL feature store, which is what the risk model and every other tab in this app reads from.
        </p>
      </Panel>

      <div className="cs-kpi-3">
        <KpiCard icon={RefreshCw} label="Pipeline success rate" value="99.6%" sub="Trailing 30 days" accent={T.teal} />
        <KpiCard icon={Database} label="Sources unified" value="5" sub="4 Veeva products + 1 claims feed" accent={T.violet} />
        <KpiCard icon={CheckCircle2} label="Nightly sync SLA" value="< 15 min" sub="CRM + claims feed refresh window" accent={T.amber} />
      </div>
    </div>
  );
}

const TABS = [
  { id: "overview", label: "Overview", icon: Activity, component: OverviewTab },
  { id: "hcp", label: "HCP engagement", icon: Radio, component: HcpTab },
  { id: "risk", label: "Patient risk", icon: HeartPulse, component: RiskTab },
  { id: "ab", label: "A/B experiment", icon: FlaskConical, component: AbTab },
  { id: "funnel", label: "Funnel", icon: Filter, component: FunnelTab },
  { id: "integrations", label: "Integrations", icon: Database, component: IntegrationsTab },
];

export default function CareSignal() {
  const [active, setActive] = useState("overview");
  const ActiveComponent = TABS.find((t) => t.id === active).component;

  return (
    <div
      style={{
        background: T.ink,
        height: "100vh",
        width: "100%",
        fontFamily: fontBody,
        padding: "0",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        html, body, #root { max-width: none !important; width: 100% !important; margin: 0 !important; padding: 0 !important; text-align: left !important; }
        @media (prefers-reduced-motion: reduce) {
          * { transition: none !important; animation: none !important; }
        }

        .cs-headerbar { padding: 16px 32px; flex-shrink: 0; }
        .cs-tabbar { padding: 12px 32px 0; flex-shrink: 0; }
        .cs-content { padding: 18px 32px 24px; flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; }
        .cs-content > div { flex: 1; min-height: 0; }
        .cs-title { font-size: 30px; }
        @media (max-width: 900px) {
          .cs-headerbar { padding: 14px 20px; }
          .cs-tabbar { padding: 10px 20px 0; }
          .cs-content { padding: 16px 20px 20px; }
          .cs-title { font-size: 24px; }
        }
        @media (max-width: 560px) {
          .cs-headerbar { padding: 12px 14px; }
          .cs-tabbar { padding: 8px 14px 0; }
          .cs-content { padding: 14px 14px 18px; }
          .cs-title { font-size: 20px; }
        }

        .cs-ov-row1 { display: grid; grid-template-columns: clamp(190px, 15vw, 280px) 1fr clamp(260px, 22vw, 400px); gap: 14px; }
        @media (max-width: 1100px) {
          .cs-ov-row1 { grid-template-columns: 1fr 1fr; }
          .cs-ov-row1 > *:nth-child(3) { grid-column: 1 / -1; }
        }
        @media (max-width: 640px) {
          .cs-ov-row1 { grid-template-columns: 1fr; }
        }

        .cs-kpi-6 { display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 12px; }
        @media (max-width: 1100px) {
          .cs-kpi-6 { grid-template-columns: repeat(3, 1fr); grid-template-rows: auto; }
        }
        @media (max-width: 640px) {
          .cs-kpi-6 { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 420px) {
          .cs-kpi-6 { grid-template-columns: 1fr; }
        }

        .cs-2col-a { display: grid; grid-template-columns: 1.3fr 1fr; gap: 14px; }
        .cs-2col-b { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 16px; }
        @media (max-width: 860px) {
          .cs-2col-a, .cs-2col-b { grid-template-columns: 1fr; }
        }

        .cs-kpi-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        @media (max-width: 860px) {
          .cs-kpi-4 { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 420px) {
          .cs-kpi-4 { grid-template-columns: 1fr; }
        }

        .cs-kpi-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        @media (max-width: 700px) {
          .cs-kpi-3 { grid-template-columns: 1fr; }
        }

        .cs-exp-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px 32px; }
        @media (max-width: 640px) {
          .cs-exp-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="cs-headerbar" style={{ borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 9, background: T.tealDim, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Radio size={22} color={T.teal} strokeWidth={2.3} />
          </div>
          <div>
            <div className="cs-title" style={{ fontFamily: fontDisplay, fontWeight: 700, color: T.hi, letterSpacing: 0.2, lineHeight: 1.1 }}>CareSignal</div>
            <div style={{ fontFamily: fontBody, fontSize: 11.5, color: T.lo, marginTop: 3, letterSpacing: 0.2 }}>Unified HCP + patient intelligence for pharma commercial teams</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: fontMono, fontSize: 11, color: T.lo }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: T.teal, display: "inline-block" }} />
          Synced from Veeva CRM + MyInsights · 12 min ago
        </div>
      </div>

      <div className="cs-tabbar" style={{ display: "flex", gap: 4, borderBottom: `1px solid ${T.border}`, overflowX: "auto" }}>
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = active === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              style={{
                display: "flex", alignItems: "center", gap: 7,
                background: "transparent", border: "none", cursor: "pointer",
                padding: "8px 14px 11px", fontFamily: fontBody, fontSize: 13,
                fontWeight: 500, color: isActive ? T.hi : T.lo,
                borderBottom: isActive ? `2px solid ${T.teal}` : "2px solid transparent",
                whiteSpace: "nowrap",
              }}
            >
              <Icon size={14} strokeWidth={2} />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="cs-content" style={{ width: "100%" }}>
        <ActiveComponent />
      </div>
    </div>
  );
}
