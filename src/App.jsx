import React, { useState } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from './context.jsx';

// ─── Screen imports (inline for single-file delivery) ─────────────────────────
// Each screen is defined below as a named component and registered in Routes.

import { EquityCurveChart, PnLBarChart, SparklineChart } from './charts.jsx';

// ─── Nav items ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { path: '/',           label: 'Dashboard',   icon: '▦' },
  { path: '/agents',     label: 'Agents',      icon: '⚙' },
  { path: '/strategies', label: 'Strategies',  icon: '◈' },
  { path: '/exchanges',  label: 'Exchanges',   icon: '⇄' },
  { path: '/risk',       label: 'Risk',        icon: '⚠' },
  { path: '/billing',    label: 'Billing',     icon: '◉' },
];

// ─── Utility helpers ──────────────────────────────────────────────────────────
const fmt$ = (n) =>
  typeof n === 'number'
    ? (n >= 0 ? '+' : '') +
      n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '—';

const pnlColor = (n) => (n >= 0 ? 'text-[#00ff88]' : 'text-[#ff4444]');

const StatusDot = ({ status }) => {
  const colors = {
    running:      'bg-[#00ff88]',
    paused:       'bg-[#f59e0b]',
    error:        'bg-[#ff4444]',
    healthy:      'bg-[#00ff88]',
    degraded:     'bg-[#f59e0b]',
    disconnected: 'bg-[#3f3f46]',
  };
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${colors[status] || 'bg-[#3f3f46]'} ${
        status === 'running' || status === 'healthy' ? 'pulse-dot' : ''
      }`}
    />
  );
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ mobile, onClose }) {
  return (
    <aside
      className={`${
        mobile ? 'fixed inset-0 z-50 flex' : 'hidden md:flex'
      } flex-col w-56 bg-[#0d0d0d] border-r border-[#1f1f1f] h-full flex-shrink-0`}
    >
      {mobile && (
        <div
          className="absolute inset-0 bg-black/60"
          onClick={onClose}
        />
      )}
      <div className="relative z-10 flex flex-col h-full w-56 bg-[#0d0d0d] border-r border-[#1f1f1f]">
        {/* Logo */}
        <div className="px-5 py-4 border-b border-[#1f1f1f]">
          <span className="font-mono text-[#00ff88] font-bold text-lg neon-text-glow tracking-tight">
            Quant<span className="text-white">Agent</span>
          </span>
          <div className="text-[10px] text-[#52525b] font-mono mt-0.5">Agentic Trading</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {NAV_ITEMS.map(({ path, label, icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={mobile ? onClose : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-2.5 text-sm font-sans transition-colors ${
                  isActive
                    ? 'nav-active'
                    : 'text-[#71717a] hover:text-[#e4e4e7] hover:bg-white/[0.03]'
                }`
              }
            >
              <span className="font-mono text-base w-5 text-center">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[#1f1f1f]">
          <div className="text-[11px] text-[#52525b] font-mono">v1.0.0 — demo</div>
        </div>
      </div>
    </aside>
  );
}

// ─── Layout wrapper ───────────────────────────────────────────────────────────
function Layout({ children }) {
  const [mobileSidebar, setMobileSidebar] = useState(false);
  return (
    <div className="flex h-full w-full overflow-hidden">
      <Sidebar />
      {mobileSidebar && (
        <Sidebar mobile onClose={() => setMobileSidebar(false)} />
      )}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-[#1f1f1f] bg-[#0d0d0d]">
          <span className="font-mono text-[#00ff88] font-bold text-base">
            Quant<span className="text-white">Agent</span>
          </span>
          <button
            onClick={() => setMobileSidebar(true)}
            className="text-[#71717a] hover:text-white p-1"
            aria-label="Open menu"
          >
            ☰
          </button>
        </header>
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 screen-enter">
          {children}
        </main>
      </div>
    </div>
  );
}

// ─── Dashboard Screen ─────────────────────────────────────────────────────────
function Dashboard() {
  const { state } = useApp();
  const { agents, equityCurve, positions } = state;

  const totalPnl   = agents.reduce((s, a) => s + a.pnl, 0);
  const totalTrades = agents.reduce((s, a) => s + a.trades, 0);
  const running    = agents.filter((a) => a.status === 'running').length;

  const pnlBarData = agents.map((a) => ({ name: a.name, pnl: a.pnl }));

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-white">Dashboard</h1>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total PnL',    value: fmt$(totalPnl),          sub: 'all agents',    color: pnlColor(totalPnl) },
          { label: 'Active Agents', value: `${running}/${agents.length}`, sub: 'running', color: 'text-[#00d4ff]' },
          { label: 'Total Trades', value: totalTrades.toLocaleString(), sub: 'lifetime', color: 'text-white' },
          { label: 'Open Positions', value: positions.length,       sub: 'live',          color: 'text-[#f59e0b]' },
        ].map(({ label, value, sub, color }) => (
          <div key={label} className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-4 card-hover">
            <div className="text-[11px] text-[#52525b] font-mono uppercase mb-1">{label}</div>
            <div className={`text-2xl font-bold font-mono ${color}`}>{value}</div>
            <div className="text-[11px] text-[#52525b] mt-0.5">{sub}</div>
          </div>
        ))}
      </div>

      {/* Equity curve */}
      <div className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-4">
        <div className="text-sm font-semibold text-white mb-3">Portfolio Equity Curve</div>
        <EquityCurveChart data={equityCurve} />
      </div>

      {/* PnL by agent */}
      <div className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-4">
        <div className="text-sm font-semibold text-white mb-3">PnL by Agent</div>
        <PnLBarChart data={pnlBarData} />
      </div>

      {/* Open positions */}
      {positions.length > 0 && (
        <div className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-4">
          <div className="text-sm font-semibold text-white mb-3">Open Positions</div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="text-[#52525b] border-b border-[#1f1f1f]">
                  {['Exchange','Pair','Side','Size','Entry','Current','PnL','Agent'].map((h) => (
                    <th key={h} className="text-left pb-2 pr-4 font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {positions.map((p) => (
                  <tr key={p.id} className="border-b border-[#111111] hover:bg-white/[0.02] transition-colors">
                    <td className="py-2 pr-4 text-[#71717a]">{p.exchange}</td>
                    <td className="py-2 pr-4 text-white">{p.pair}</td>
                    <td className={`py-2 pr-4 font-bold ${p.side === 'LONG' ? 'text-[#00ff88]' : 'text-[#ff4444]'}`}>{p.side}</td>
                    <td className="py-2 pr-4 text-[#e4e4e7]">{p.size}</td>
                    <td className="py-2 pr-4 text-[#71717a]">${p.entryPrice.toLocaleString()}</td>
                    <td className="py-2 pr-4 text-[#e4e4e7]">${p.currentPrice.toLocaleString()}</td>
                    <td className={`py-2 pr-4 font-bold ${pnlColor(p.pnl)}`}>{fmt$(p.pnl)} ({p.pnlPct > 0 ? '+' : ''}{p.pnlPct}%)</td>
                    <td className="py-2 pr-4 text-[#52525b]">{p.agent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Agents Screen ────────────────────────────────────────────────────────────
function Agents() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [selectedAgent, setSelectedAgent] = useState(null);

  const agent = selectedAgent
    ? state.agents.find((a) => a.id === selectedAgent)
    : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-white">Agents</h1>
        <button
          onClick={() => navigate('/strategies')}
          className="px-4 py-2 bg-[#00ff88] text-black text-sm font-semibold rounded-lg hover:bg-[#00cc6a] transition-colors"
        >
          + Deploy Agent
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {state.agents.map((a) => (
          <div
            key={a.id}
            onClick={() => setSelectedAgent(selectedAgent === a.id ? null : a.id)}
            className={`bg-[#111111] border rounded-lg p-4 cursor-pointer card-hover transition-all ${
              selectedAgent === a.id ? 'border-[#00ff88]/40' : 'border-[#1f1f1f]'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <StatusDot status={a.status} />
                  <span className="text-white font-semibold">{a.name}</span>
                  <span className="text-[10px] font-mono text-[#52525b] bg-[#1a1a1a] px-2 py-0.5 rounded">
                    {a.strategy}
                  </span>
                </div>
                <div className="text-xs text-[#52525b] font-mono mt-1">
                  {a.exchange} · {a.pair} · {a.uptime}
                </div>
              </div>
              <div className="text-right">
                <div className={`text-lg font-bold font-mono ${pnlColor(a.pnl)}`}>
                  {fmt$(a.pnl)}
                </div>
                <div className={`text-xs font-mono ${pnlColor(a.pnlPct)}`}>
                  {a.pnlPct > 0 ? '+' : ''}{a.pnlPct}%
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex gap-4 text-xs text-[#52525b] font-mono">
                <span>{a.trades} trades</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold risk-${a.riskLevel}`}
                >
                  {a.riskLevel.toUpperCase()}
                </span>
              </div>
              <SparklineChart data={a.sparkline} positive={a.pnl >= 0} />
            </div>

            {/* Expanded log */}
            {selectedAgent === a.id && (
              <div className="mt-4 border-t border-[#1f1f1f] pt-3 space-y-1 max-h-40 overflow-y-auto">
                <div className="flex gap-2 mb-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_AGENT', id: a.id }); }}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                      a.status === 'running'
                        ? 'bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/30 hover:bg-[#f59e0b]/20'
                        : 'bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/30 hover:bg-[#00ff88]/20'
                    }`}
                  >
                    {a.status === 'running' ? 'Pause' : 'Resume'}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); if (confirm(`Delete agent "${a.name}"?`)) dispatch({ type: 'DELETE_AGENT', id: a.id }); }}
                    className="px-3 py-1 text-xs font-semibold rounded bg-[#ff4444]/10 text-[#ff4444] border border-[#ff4444]/30 hover:bg-[#ff4444]/20 transition-colors"
                  >
                    Delete
                  </button>
                </div>
                {a.logs.slice(0, 8).map((log, i) => (
                  <div key={i} className="flex gap-2 text-[11px] font-mono">
                    <span className="text-[#3f3f46] w-16 flex-shrink-0">{log.time}</span>
                    <span
                      className={`${
                        log.type === 'error' ? 'sev-error'
                        : log.type === 'warning' ? 'sev-warning'
                        : log.type === 'trade' ? 'text-[#00d4ff]'
                        : 'text-[#71717a]'
                      }`}
                    >
                      {log.msg}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Strategies Screen ────────────────────────────────────────────────────────
function Strategies() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();

  const handleDeploy = (strategy) => {
    dispatch({ type: 'SET_SELECTED_STRATEGY', strategy });
    navigate('/agents/new');
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-white">Strategy Marketplace</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {state.strategies.map((s) => (
          <div key={s.id} className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-4 card-hover flex flex-col">
            {s.featured && (
              <span className="text-[10px] font-mono text-[#00ff88] bg-[#00ff88]/10 border border-[#00ff88]/20 px-2 py-0.5 rounded self-start mb-2">
                ★ FEATURED
              </span>
            )}
            <div className="text-white font-semibold mb-1">{s.name}</div>
            <div className="text-[11px] text-[#52525b] font-mono mb-2">
              {s.category} · by {s.author} · {s.users.toLocaleString()} users
            </div>
            <p className="text-xs text-[#71717a] leading-relaxed flex-1 mb-3">{s.description}</p>

            <div className="grid grid-cols-3 gap-2 mb-3">
              {[
                { label: 'Return', value: `+${s.backtestReturn}%`, color: 'text-[#00ff88]' },
                { label: 'Sharpe', value: s.backtestSharpe, color: 'text-[#00d4ff]' },
                { label: 'Win Rate', value: `${s.winRate}%`, color: 'text-[#f59e0b]' },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-[#0d0d0d] rounded p-2 text-center">
                  <div className={`text-sm font-bold font-mono ${color}`}>{value}</div>
                  <div className="text-[10px] text-[#52525b]">{label}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1 mb-3">
              {s.tags.map((t) => (
                <span key={t} className="text-[10px] font-mono text-[#52525b] bg-[#1a1a1a] px-2 py-0.5 rounded">
                  {t}
                </span>
              ))}
            </div>

            <button
              onClick={() => handleDeploy(s)}
              className="w-full py-2 bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/30 text-sm font-semibold rounded-lg hover:bg-[#00ff88]/20 transition-colors"
            >
              Deploy Agent
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── New Agent (deploy wizard) ────────────────────────────────────────────────
function NewAgent() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const preselected = state.selectedStrategy;

  const [form, setForm] = useState({
    name:      preselected ? `${preselected.name} Bot` : '',
    exchange:  state.exchanges.find((e) => e.connected)?.name || 'Binance',
    pair:      'BTC/USDT',
    strategy:  preselected?.name || '',
    strategyId: preselected?.id || '',
    capital:   1000,
    riskLevel: 'medium',
  });

  const connectedExchanges = state.exchanges.filter((e) => e.connected);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    dispatch({ type: 'ADD_AGENT', agent: form });
    dispatch({ type: 'CLEAR_SELECTED_STRATEGY' });
    navigate('/agents');
  };

  return (
    <div className="max-w-lg space-y-5">
      <button onClick={() => navigate(-1)} className="text-[#52525b] hover:text-white text-sm transition-colors">← Back</button>
      <h1 className="text-xl font-semibold text-white">Deploy New Agent</h1>

      {preselected && (
        <div className="bg-[#00ff88]/5 border border-[#00ff88]/20 rounded-lg p-3 text-sm text-[#00ff88] font-mono">
          Strategy: {preselected.name}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {[
          { id: 'name', label: 'Agent Name', type: 'text', placeholder: 'My Grid Bot' },
          { id: 'pair', label: 'Trading Pair', type: 'text', placeholder: 'BTC/USDT' },
        ].map(({ id, label, type, placeholder }) => (
          <div key={id}>
            <label className="block text-xs font-mono text-[#71717a] mb-1">{label}</label>
            <input
              type={type}
              value={form[id]}
              onChange={(e) => setForm({ ...form, [id]: e.target.value })}
              placeholder={placeholder}
              className="w-full bg-[#0d0d0d] border border-[#1f1f1f] rounded-lg px-3 py-2 text-sm text-white font-mono"
              required={id === 'name'}
            />
          </div>
        ))}

        <div>
          <label className="block text-xs font-mono text-[#71717a] mb-1">Exchange</label>
          <select
            value={form.exchange}
            onChange={(e) => setForm({ ...form, exchange: e.target.value })}
            className="w-full bg-[#0d0d0d] border border-[#1f1f1f] rounded-lg px-3 py-2 text-sm text-white font-mono"
          >
            {connectedExchanges.map((ex) => (
              <option key={ex.id} value={ex.name}>{ex.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#71717a] mb-1">
            Capital (USDT) — {form.capital.toLocaleString()}
          </label>
          <input
            type="range"
            min={100} max={50000} step={100}
            value={form.capital}
            onChange={(e) => setForm({ ...form, capital: Number(e.target.value) })}
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#71717a] mb-2">Risk Level</label>
          <div className="flex gap-2">
            {['low', 'medium', 'high'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setForm({ ...form, riskLevel: r })}
                className={`flex-1 py-1.5 text-xs font-semibold rounded border transition-colors risk-${r} ${
                  form.riskLevel === r ? 'opacity-100' : 'opacity-40'
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-[#00ff88] text-black font-bold text-sm rounded-lg hover:bg-[#00cc6a] transition-colors"
        >
          Deploy Agent
        </button>
      </form>
    </div>
  );
}

// ─── Exchanges Screen ─────────────────────────────────────────────────────────
function Exchanges() {
  const { state, dispatch } = useApp();
  const [connecting, setConnecting] = useState(null);
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');

  const handleConnect = (e, exId) => {
    e.preventDefault();
    if (!apiKey.trim()) return;
    dispatch({
      type: 'CONNECT_EXCHANGE',
      id: exId,
      maskedKey: apiKey.slice(0, 2) + '••••••••' + apiKey.slice(-4),
      permissions: ['spot', 'read', 'trade'],
    });
    setConnecting(null);
    setApiKey('');
    setApiSecret('');
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-white">Exchanges</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.exchanges.map((ex) => (
          <div key={ex.id} className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-4 card-hover">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{ex.logo}</span>
                <div>
                  <div className="text-white font-semibold">{ex.name}</div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <StatusDot status={ex.status} />
                    <span className="text-[11px] text-[#52525b] font-mono capitalize">{ex.status}</span>
                    {ex.latencyMs && (
                      <span className={`text-[11px] font-mono latency-${
                        ex.latencyMs < 100 ? 'good' : ex.latencyMs < 300 ? 'medium' : 'bad'
                      }`}>
                        {ex.latencyMs}ms
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {ex.connected ? (
                <button
                  onClick={() => dispatch({ type: 'DISCONNECT_EXCHANGE', id: ex.id })}
                  className="px-3 py-1 text-xs text-[#ff4444] border border-[#ff4444]/30 rounded hover:bg-[#ff4444]/10 transition-colors"
                >
                  Disconnect
                </button>
              ) : (
                <button
                  onClick={() => setConnecting(connecting === ex.id ? null : ex.id)}
                  className="px-3 py-1 text-xs text-[#00ff88] border border-[#00ff88]/30 rounded hover:bg-[#00ff88]/10 transition-colors"
                >
                  Connect
                </button>
              )}
            </div>

            {ex.connected && (
              <div className="space-y-1 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-[#52525b]">API Key</span>
                  <span className="text-[#71717a]">{ex.apiKey}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52525b]">Balance</span>
                  <span className="text-white">${ex.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {ex.permissions.map((p) => (
                    <span key={p} className={`px-2 py-0.5 rounded text-[10px] perm-${p}`}>{p}</span>
                  ))}
                </div>
              </div>
            )}

            {connecting === ex.id && (
              <form onSubmit={(e) => handleConnect(e, ex.id)} className="mt-3 space-y-2">
                <input
                  type="text" placeholder="API Key" value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full bg-[#0d0d0d] border border-[#1f1f1f] rounded px-3 py-1.5 text-xs text-white font-mono"
                />
                <input
                  type="password" placeholder="API Secret" value={apiSecret}
                  onChange={(e) => setApiSecret(e.target.value)}
                  className="w-full bg-[#0d0d0d] border border-[#1f1f1f] rounded px-3 py-1.5 text-xs text-white font-mono"
                />
                <button
                  type="submit"
                  className="w-full py-1.5 bg-[#00ff88] text-black text-xs font-bold rounded hover:bg-[#00cc6a] transition-colors"
                >
                  Connect
                </button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Risk Screen ──────────────────────────────────────────────────────────────
function Risk() {
  const { state, dispatch } = useApp();
  const { riskConfig } = state;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-white">Risk Management</h1>

      {/* Kill switch */}
      <div className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-white font-semibold">Global Kill Switch</div>
            <div className="text-xs text-[#52525b] mt-0.5">Immediately pause all running agents</div>
          </div>
          <button
            onClick={() => dispatch({ type: 'KILL_SWITCH', activate: !riskConfig.globalKillSwitch })}
            className={`px-5 py-2.5 font-bold text-sm rounded-lg transition-all ${
              riskConfig.globalKillSwitch
                ? 'bg-[#ff4444] text-white danger-pulse'
                : 'bg-[#ff4444]/10 text-[#ff4444] border border-[#ff4444]/30 hover:bg-[#ff4444]/20'
            }`}
          >
            {riskConfig.globalKillSwitch ? '⚠ ACTIVE — Click to Deactivate' : 'Activate Kill Switch'}
          </button>
        </div>
      </div>

      {/* Circuit breakers */}
      <div className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-4">
        <div className="text-sm font-semibold text-white mb-3">Circuit Breakers</div>
        <div className="space-y-3">
          {riskConfig.circuitBreakers.map((cb) => (
            <div key={cb.id} className="flex items-center justify-between py-2 border-b border-[#1a1a1a] last:border-0">
              <div>
                <div className="text-sm text-white">{cb.name}</div>
                <div className="text-[11px] text-[#52525b] font-mono">
                  Threshold: {cb.threshold}{cb.name.includes('Loss') ? ' USDT' : cb.name.includes('Drawdown') ? '%' : 'ms'}
                  {' · '}{cb.action.replace('_', ' ')}
                  {cb.triggered && <span className="text-[#ff4444] ml-2">● TRIGGERED</span>}
                </div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={cb.enabled}
                  onChange={() => dispatch({ type: 'TOGGLE_CIRCUIT_BREAKER', id: cb.id })}
                />
                <span className="toggle-slider" />
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Audit log */}
      <div className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-4">
        <div className="text-sm font-semibold text-white mb-3">Audit Log</div>
        <div className="space-y-1 max-h-64 overflow-y-auto">
          {riskConfig.auditLog.map((entry) => (
            <div key={entry.id} className="flex gap-3 text-[11px] font-mono py-1 border-b border-[#1a1a1a] last:border-0">
              <span className="text-[#3f3f46] flex-shrink-0 w-36">{entry.time}</span>
              <span className={`flex-shrink-0 w-32 sev-${entry.severity}`}>{entry.event}</span>
              <span className="text-[#52525b] flex-shrink-0 w-24">{entry.agent}</span>
              <span className="text-[#3f3f46]">{entry.user}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Billing Screen ───────────────────────────────────────────────────────────
function Billing() {
  const { state, dispatch } = useApp();
  const { user } = state;

  const PLANS = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      period: '/mo',
      features: ['1 agent slot', '50k API calls/mo', 'Community strategies', 'Basic analytics'],
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '$49',
      period: '/mo',
      features: ['5 agent slots', '500k API calls/mo', 'All strategies', 'Advanced analytics', 'Priority support'],
      highlight: true,
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      features: ['Unlimited agents', 'Unlimited API calls', 'Custom strategies', 'Dedicated support', 'SLA guarantee'],
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-white">Billing & Plans</h1>

      <div className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-4">
        <div className="text-xs text-[#52525b] font-mono mb-1">Current Plan</div>
        <div className="text-white font-semibold capitalize">{user.plan}</div>
        <div className="mt-2 text-xs text-[#52525b] font-mono">
          Agents: {user.usedSlots}/{user.agentSlots} used ·
          API calls: {user.apiCallsThisMonth.toLocaleString()}/{user.apiCallsLimit.toLocaleString()}
        </div>
        <div className="mt-2 h-1.5 bg-[#1f1f1f] rounded-full overflow-hidden w-48">
          <div
            className="h-full bg-[#00ff88] progress-fill rounded-full"
            style={{ width: `${Math.min(100, (user.apiCallsThisMonth / user.apiCallsLimit) * 100)}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`bg-[#111111] border rounded-lg p-5 flex flex-col ${
              plan.highlight ? 'plan-pro-card' : 'border-[#1f1f1f]'
            }`}
          >
            {plan.highlight && (
              <span className="text-[10px] font-mono text-[#00ff88] bg-[#00ff88]/10 border border-[#00ff88]/20 px-2 py-0.5 rounded self-start mb-2">
                MOST POPULAR
              </span>
            )}
            <div className="text-white font-semibold text-lg">{plan.name}</div>
            <div className="font-bold font-mono text-2xl text-white mt-1">
              {plan.price}<span className="text-sm text-[#52525b]">{plan.period}</span>
            </div>
            <ul className="mt-4 space-y-2 flex-1">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-xs text-[#71717a]">
                  <span className="text-[#00ff88] text-xs">✓</span> {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => dispatch({ type: 'SET_PLAN', plan: plan.id })}
              disabled={user.plan === plan.id}
              className={`mt-4 w-full py-2 text-sm font-semibold rounded-lg transition-colors ${
                user.plan === plan.id
                  ? 'bg-[#1a1a1a] text-[#52525b] cursor-default'
                  : plan.highlight
                  ? 'bg-[#00ff88] text-black hover:bg-[#00cc6a]'
                  : 'bg-white/5 text-white border border-[#2a2a2a] hover:bg-white/10'
              }`}
            >
              {user.plan === plan.id ? 'Current Plan' : `Switch to ${plan.name}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 404 ──────────────────────────────────────────────────────────────────────
function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center h-full text-center gap-4">
      <div className="text-6xl font-bold font-mono text-[#1f1f1f]">404</div>
      <div className="text-[#52525b]">Page not found</div>
      <button
        onClick={() => navigate('/')}
        className="px-4 py-2 text-sm text-[#00ff88] border border-[#00ff88]/30 rounded hover:bg-[#00ff88]/10 transition-colors"
      >
        Back to Dashboard
      </button>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/"             element={<Dashboard />} />
        <Route path="/agents"       element={<Agents />} />
        <Route path="/agents/new"   element={<NewAgent />} />
        <Route path="/strategies"   element={<Strategies />} />
        <Route path="/exchanges"    element={<Exchanges />} />
        <Route path="/risk"         element={<Risk />} />
        <Route path="/billing"      element={<Billing />} />
        <Route path="*"             element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
