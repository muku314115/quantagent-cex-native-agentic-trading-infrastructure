import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';

// ─── Custom Tooltip for Equity Curve ─────────────────────────────────────────
const EquityTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const value = payload[0]?.value;
  return (
    <div
      style={{
        background: '#111111',
        border: '1px solid #1f1f1f',
        borderRadius: '6px',
        padding: '8px 12px',
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '12px',
      }}
    >
      <div style={{ color: '#71717a', marginBottom: '2px' }}>{label}</div>
      <div style={{ color: '#00ff88', fontWeight: 700 }}>
        ${typeof value === 'number'
          ? value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
          : '—'}
      </div>
    </div>
  );
};

// ─── Equity Curve Chart ───────────────────────────────────────────────────────
export function EquityCurveChart({ data }) {
  const safeData = useMemo(() => {
    if (!data || !data.length) return [];
    return data.map((d) => ({ ...d, value: Number(d.value) || 0 }));
  }, [data]);

  const gradientId = 'equityGradient';

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart
        data={safeData}
        margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
      >
        {/* defs / linearGradient / stop are plain SVG JSX — NOT recharts exports */}
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00ff88" stopOpacity={0.35} />
            <stop offset="60%" stopColor="#00ff88" stopOpacity={0.08} />
            <stop offset="100%" stopColor="#00ff88" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#1f1f1f"
          vertical={false}
        />
        <XAxis
          dataKey="day"
          tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
          axisLine={{ stroke: '#1f1f1f' }}
          tickLine={false}
          interval={4}
        />
        <YAxis
          tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
          width={52}
        />
        <Tooltip
          content={<EquityTooltip />}
          cursor={{ stroke: '#00ff88', strokeWidth: 1, strokeDasharray: '4 2' }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#00ff88"
          strokeWidth={2}
          fill={`url(#${gradientId})`}
          dot={false}
          activeDot={{ r: 4, fill: '#00ff88', stroke: '#0a0a0a', strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ─── Custom Tooltip for PnL Bar Chart ────────────────────────────────────────
const PnLTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const value = payload[0]?.value;
  const isPositive = value >= 0;
  return (
    <div
      style={{
        background: '#111111',
        border: '1px solid #1f1f1f',
        borderRadius: '6px',
        padding: '8px 12px',
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '12px',
      }}
    >
      <div style={{ color: '#71717a', marginBottom: '2px' }}>{label}</div>
      <div style={{ color: isPositive ? '#00ff88' : '#ff4444', fontWeight: 700 }}>
        {isPositive ? '+' : ''}
        ${typeof value === 'number'
          ? Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
          : '—'}
      </div>
    </div>
  );
};

// ─── PnL Bar Chart ────────────────────────────────────────────────────────────
export function PnLBarChart({ data }) {
  const safeData = useMemo(() => {
    if (!data || !data.length) return [];
    return data.map((d) => ({ ...d, pnl: Number(d.pnl) || 0 }));
  }, [data]);

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart
        data={safeData}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#1f1f1f"
          horizontal={false}
        />
        <XAxis
          type="number"
          tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
          axisLine={{ stroke: '#1f1f1f' }}
          tickLine={false}
          tickFormatter={(v) => `$${v}`}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fill: '#e4e4e7', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
          axisLine={false}
          tickLine={false}
          width={110}
        />
        <Tooltip content={<PnLTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <ReferenceLine x={0} stroke="#1f1f1f" strokeWidth={1} />
        <Bar dataKey="pnl" radius={[0, 4, 4, 0]} isAnimationActive={false} maxBarSize={24}>
          {safeData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.pnl >= 0 ? '#00ff88' : '#ff4444'}
              fillOpacity={0.85}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Sparkline Chart ──────────────────────────────────────────────────────────
// Expects data as array of { t, v } objects (as produced by context.jsx generateSparkline)
export function SparklineChart({ data, positive = true }) {
  const chartData = useMemo(() => {
    if (!data || !data.length) {
      return Array.from({ length: 10 }, () => ({ v: 0 }));
    }
    // data items are { t, v } objects — extract the v field
    return data.map((d) => ({
      v: typeof d === 'object' && d !== null ? Number(d.v) || 0 : Number(d) || 0,
    }));
  }, [data]);

  const strokeColor = positive ? '#00ff88' : '#ff4444';

  return (
    <ResponsiveContainer width={80} height={30}>
      <LineChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={strokeColor}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
