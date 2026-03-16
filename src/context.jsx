import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';

// ─── Seed Data ───────────────────────────────────────────────────────────────

const generateSparkline = (base, len = 10) =>
  Array.from({ length: len }, (_, i) => ({
    t: i,
    v: base + (Math.random() - 0.5) * base * 0.08
  }));

const INITIAL_AGENTS = [
  {
    id: 'agt-001',
    name: 'Grid Alpha',
    exchange: 'Binance',
    pair: 'BTC/USDT',
    strategy: 'Grid Trading',
    strategyId: 'str-001',
    status: 'running',
    pnl: 234.87,
    pnlPct: 2.34,
    pnl24h: 45.12,
    trades: 142,
    uptime: '3d 14h',
    riskLevel: 'medium',
    capital: 5000,
    createdAt: '2024-01-10T08:00:00Z',
    sparkline: generateSparkline(234),
    logs: [
      { time: '10:42:01', msg: 'BUY 0.001 BTC @ 43,210.00', type: 'trade' },
      { time: '10:40:15', msg: 'Grid level recalculated: 12 active orders', type: 'info' },
      { time: '10:38:44', msg: 'SELL 0.001 BTC @ 43,290.00 | PnL: +$0.80', type: 'trade' },
      { time: '10:35:02', msg: 'Heartbeat OK — Exchange latency 42ms', type: 'info' },
      { time: '10:32:18', msg: 'BUY 0.001 BTC @ 43,180.00', type: 'trade' }
    ]
  },
  {
    id: 'agt-002',
    name: 'Momentum Rider',
    exchange: 'OKX',
    pair: 'ETH/USDT',
    strategy: 'Momentum',
    strategyId: 'str-002',
    status: 'running',
    pnl: -87.43,
    pnlPct: -1.74,
    pnl24h: -12.0,
    trades: 67,
    uptime: '1d 2h',
    riskLevel: 'high',
    capital: 5000,
    createdAt: '2024-01-16T06:00:00Z',
    sparkline: generateSparkline(-87),
    logs: [
      { time: '10:41:55', msg: 'RSI crossed below 30 — oversold signal', type: 'warning' },
      { time: '10:39:10', msg: 'SELL 0.4 ETH @ 2,295.00', type: 'trade' },
      { time: '10:36:50', msg: 'MACD histogram negative — bearish divergence', type: 'warning' },
      { time: '10:33:22', msg: 'BUY 0.4 ETH @ 2,280.00', type: 'trade' }
    ]
  },
  {
    id: 'agt-003',
    name: 'DCA Bot',
    exchange: 'Bybit',
    pair: 'SOL/USDT',
    strategy: 'DCA',
    strategyId: 'str-003',
    status: 'paused',
    pnl: 512.0,
    pnlPct: 10.24,
    pnl24h: 0,
    trades: 28,
    uptime: '7d 0h',
    riskLevel: 'low',
    capital: 5000,
    createdAt: '2024-01-10T00:00:00Z',
    sparkline: generateSparkline(512),
    logs: [
      { time: '08:00:00', msg: 'Agent paused by user', type: 'warning' },
      { time: '07:58:30', msg: 'BUY 2 SOL @ 98.40 — DCA interval #28', type: 'trade' },
      { time: '06:58:30', msg: 'BUY 2 SOL @ 96.10 — DCA interval #27', type: 'trade' }
    ]
  },
  {
    id: 'agt-004',
    name: 'Arb Hunter',
    exchange: 'KuCoin',
    pair: 'BNB/USDT',
    strategy: 'Arbitrage',
    strategyId: 'str-004',
    status: 'error',
    pnl: 0,
    pnlPct: 0,
    pnl24h: 0,
    trades: 3,
    uptime: '0d 0h',
    riskLevel: 'high',
    capital: 2000,
    createdAt: '2024-01-17T10:00:00Z',
    sparkline: generateSparkline(0),
    logs: [
      { time: '10:43:55', msg: 'ERROR: Exchange latency 523ms — circuit breaker triggered', type: 'error' },
      { time: '10:43:54', msg: 'Order rejected: timeout after 5000ms', type: 'error' },
      { time: '10:43:50', msg: 'Attempting arbitrage: BNB/USDT → BTC/BNB → BTC/USDT', type: 'info' }
    ]
  }
];

const INITIAL_EXCHANGES = [
  {
    id: 'binance',
    name: 'Binance',
    logo: '🟡',
    connected: true,
    apiKey: 'BN••••••••4f2a',
    balance: 12540.88,
    permissions: ['spot', 'futures', 'read', 'trade'],
    latencyMs: 42,
    status: 'healthy'
  },
  {
    id: 'okx',
    name: 'OKX',
    logo: '⚫',
    connected: true,
    apiKey: 'OX••••••••9c1b',
    balance: 8320.5,
    permissions: ['spot', 'read'],
    latencyMs: 78,
    status: 'healthy'
  },
  {
    id: 'bybit',
    name: 'Bybit',
    logo: '🟠',
    connected: true,
    apiKey: 'BY••••••••3d77',
    balance: 5100.0,
    permissions: ['spot', 'futures', 'read', 'trade'],
    latencyMs: 55,
    status: 'healthy'
  },
  {
    id: 'kucoin',
    name: 'KuCoin',
    logo: '🟢',
    connected: true,
    apiKey: 'KC••••••••1e9f',
    balance: 2090.12,
    permissions: ['spot', 'read'],
    latencyMs: 123,
    status: 'degraded'
  },
  {
    id: 'gateio',
    name: 'Gate.io',
    logo: '🔵',
    connected: false,
    apiKey: null,
    balance: 0,
    permissions: [],
    latencyMs: null,
    status: 'disconnected'
  }
];

const INITIAL_STRATEGIES = [
  {
    id: 'str-001',
    name: 'Grid Trading Pro',
    category: 'Grid',
    author: 'QuantAgent',
    description:
      'Places buy/sell orders at regular price intervals to capture oscillating markets. Ideal for sideways price action with defined range.',
    backtestReturn: 34.2,
    backtestSharpe: 1.82,
    backtestDrawdown: -8.1,
    winRate: 71,
    users: 1204,
    tags: ['low-risk', 'BTC', 'ETH'],
    featured: true
  },
  {
    id: 'str-002',
    name: 'Momentum Surge',
    category: 'Momentum',
    author: 'AlphaQuant',
    description:
      'Follows breakout momentum signals with RSI+MACD confluence. Captures strong trending moves in high-volatility altcoin markets.',
    backtestReturn: 89.4,
    backtestSharpe: 1.41,
    backtestDrawdown: -22.3,
    winRate: 58,
    users: 876,
    tags: ['high-risk', 'altcoins'],
    featured: false
  },
  {
    id: 'str-003',
    name: 'DCA Accumulator',
    category: 'DCA',
    author: 'QuantAgent',
    description:
      'Dollar-cost averages into a position on timed intervals regardless of price. Best for long-term accumulation of blue-chip crypto assets.',
    backtestReturn: 18.7,
    backtestSharpe: 2.1,
    backtestDrawdown: -4.2,
    winRate: 82,
    users: 2341,
    tags: ['safe', 'beginner'],
    featured: true
  },
  {
    id: 'str-004',
    name: 'Triangular Arbitrage',
    category: 'Arbitrage',
    author: 'HFT Labs',
    description:
      'Exploits price discrepancies between three trading pairs simultaneously. Low latency execution required; works best on high-liquidity pairs.',
    backtestReturn: 12.1,
    backtestSharpe: 3.45,
    backtestDrawdown: -1.8,
    winRate: 91,
    users: 412,
    tags: ['low-risk', 'neutral'],
    featured: false
  },
  {
    id: 'str-005',
    name: 'Mean Reversion RSI',
    category: 'Mean Reversion',
    author: 'SigmaBot',
    description:
      'Buys oversold assets (RSI<30) and sells overbought (RSI>70) using Bollinger Bands for confirmation. Mean-reverts to moving average.',
    backtestReturn: 41.0,
    backtestSharpe: 1.67,
    backtestDrawdown: -14.5,
    winRate: 64,
    users: 653,
    tags: ['medium-risk'],
    featured: false
  },
  {
    id: 'str-006',
    name: 'Funding Rate Harvester',
    category: 'Arbitrage',
    author: 'QuantAgent',
    description:
      'Harvests perpetual futures funding rates by holding delta-neutral positions. Consistent yield generation with minimal directional exposure.',
    backtestReturn: 22.5,
    backtestSharpe: 4.1,
    backtestDrawdown: -2.1,
    winRate: 88,
    users: 990,
    tags: ['neutral', 'futures'],
    featured: true
  }
];

const generateEquityCurve = () => {
  let value = 20000;
  return Array.from({ length: 30 }, (_, i) => {
    value = value + (Math.random() - 0.42) * 300 + 120;
    return {
      day: `Jan ${i + 1}`,
      value: Math.round(value * 100) / 100
    };
  });
};

const INITIAL_EQUITY_CURVE = generateEquityCurve();

const INITIAL_POSITIONS = [
  {
    id: 'pos-001',
    exchange: 'Binance',
    pair: 'BTC/USDT',
    side: 'LONG',
    size: 0.05,
    entryPrice: 42100,
    currentPrice: 43210,
    pnl: 55.5,
    pnlPct: 2.63,
    agent: 'Grid Alpha',
    agentId: 'agt-001'
  },
  {
    id: 'pos-002',
    exchange: 'OKX',
    pair: 'ETH/USDT',
    side: 'SHORT',
    size: 0.8,
    entryPrice: 2280,
    currentPrice: 2295,
    pnl: -12.0,
    pnlPct: -0.66,
    agent: 'Momentum Rider',
    agentId: 'agt-002'
  }
];

const INITIAL_RISK_CONFIG = {
  globalKillSwitch: false,
  dailyLossLimit: 500,
  maxDrawdown: 15,
  circuitBreakers: [
    {
      id: 'cb-001',
      name: 'Daily Loss Limit',
      threshold: 500,
      triggered: false,
      action: 'pause_all',
      enabled: true
    },
    {
      id: 'cb-002',
      name: 'Max Drawdown',
      threshold: 15,
      triggered: false,
      action: 'stop_all',
      enabled: true
    },
    {
      id: 'cb-003',
      name: 'Exchange Latency',
      threshold: 500,
      triggered: true,
      action: 'pause_exchange',
      enabled: true
    }
  ],
  auditLog: [
    {
      id: 'log-001',
      time: '2024-01-17 10:42:01',
      event: 'Agent Started',
      agent: 'Grid Alpha',
      user: 'trader@demo.com',
      severity: 'info'
    },
    {
      id: 'log-002',
      time: '2024-01-17 10:43:55',
      event: 'Circuit Breaker Triggered',
      agent: 'Arb Hunter',
      user: 'SYSTEM',
      severity: 'warning'
    },
    {
      id: 'log-003',
      time: '2024-01-17 09:12:00',
      event: 'API Key Connected',
      agent: '—',
      user: 'trader@demo.com',
      severity: 'info'
    },
    {
      id: 'log-004',
      time: '2024-01-17 08:00:00',
      event: 'Agent Paused',
      agent: 'DCA Bot',
      user: 'trader@demo.com',
      severity: 'info'
    },
    {
      id: 'log-005',
      time: '2024-01-16 22:15:33',
      event: 'Risk Limit Updated',
      agent: '—',
      user: 'trader@demo.com',
      severity: 'info'
    }
  ]
};

const INITIAL_USER = {
  email: 'trader@demo.com',
  plan: 'free',
  agentSlots: 1,
  usedSlots: 2,
  nextBillingDate: null,
  stripeCustomerId: null,
  apiCallsThisMonth: 14872,
  apiCallsLimit: 50000
};

// ─── Initial State ────────────────────────────────────────────────────────────

const initialState = {
  agents: INITIAL_AGENTS,
  exchanges: INITIAL_EXCHANGES,
  strategies: INITIAL_STRATEGIES,
  equityCurve: INITIAL_EQUITY_CURVE,
  positions: INITIAL_POSITIONS,
  riskConfig: INITIAL_RISK_CONFIG,
  user: INITIAL_USER,
  selectedStrategy: null // set when deploying from marketplace
};

// ─── Reducer ──────────────────────────────────────────────────────────────────

const fakeTradeMessages = [
  (agent) => `BUY 0.001 ${agent.pair.split('/')[0]} @ ${(Math.random() * 5000 + 40000).toFixed(2)}`,
  (agent) => `SELL 0.002 ${agent.pair.split('/')[0]} @ ${(Math.random() * 5000 + 40000).toFixed(2)} | PnL: +$${(Math.random() * 5).toFixed(2)}`,
  (agent) => `Grid level hit — placing ${Math.floor(Math.random() * 3) + 1} orders`,
  (agent) => `Heartbeat OK — latency ${Math.floor(Math.random() * 80) + 20}ms`,
  (agent) => `RSI: ${(Math.random() * 40 + 30).toFixed(1)} — signal neutral`,
  (agent) => `Position size adjusted to ${(Math.random() * 0.5 + 0.001).toFixed(4)} ${agent.pair.split('/')[0]}`
];

const getLogType = (msg) => {
  if (msg.includes('BUY') || msg.includes('SELL')) return 'trade';
  if (msg.includes('RSI') || msg.includes('signal')) return 'warning';
  return 'info';
};

const now = () => new Date().toLocaleTimeString('en-US', { hour12: false });

function reducer(state, action) {
  switch (action.type) {
    case 'TICK_PNL': {
      const updatedAgents = state.agents.map((agent) => {
        if (agent.status !== 'running') return agent;
        const delta = (Math.random() - 0.45) * 3.5;
        const newPnl = agent.pnl + delta;
        const newPnl24h = agent.pnl24h + delta * 0.4;
        const newPct = (newPnl / agent.capital) * 100;
        const newSparkline = [
          ...agent.sparkline.slice(1),
          { t: agent.sparkline[agent.sparkline.length - 1].t + 1, v: newPnl }
        ];
        // Occasionally add a trade log
        const addLog = Math.random() < 0.3;
        const newLogs = addLog
          ? [
              {
                time: now(),
                msg: fakeTradeMessages[Math.floor(Math.random() * fakeTradeMessages.length)](agent),
                type: 'trade'
              },
              ...agent.logs.slice(0, 49)
            ]
          : agent.logs;
        return {
          ...agent,
          pnl: Math.round(newPnl * 100) / 100,
          pnlPct: Math.round(newPct * 100) / 100,
          pnl24h: Math.round(newPnl24h * 100) / 100,
          sparkline: newSparkline,
          logs: newLogs
        };
      });

      // Also drift position prices
      const updatedPositions = state.positions.map((pos) => {
        const drift = pos.currentPrice * (Math.random() - 0.5) * 0.001;
        const newPrice = Math.round((pos.currentPrice + drift) * 100) / 100;
        const rawPnl =
          pos.side === 'LONG'
            ? (newPrice - pos.entryPrice) * pos.size
            : (pos.entryPrice - newPrice) * pos.size;
        const newPnl = Math.round(rawPnl * 100) / 100;
        const newPct = Math.round((rawPnl / (pos.entryPrice * pos.size)) * 10000) / 100;
        return { ...pos, currentPrice: newPrice, pnl: newPnl, pnlPct: newPct };
      });

      return { ...state, agents: updatedAgents, positions: updatedPositions };
    }

    case 'TICK_LATENCY': {
      const updatedExchanges = state.exchanges.map((ex) => {
        if (!ex.connected || ex.latencyMs === null) return ex;
        const jitter = Math.floor((Math.random() - 0.5) * 10);
        const base = ex.id === 'kucoin' ? 123 : ex.id === 'binance' ? 42 : ex.id === 'okx' ? 78 : 55;
        const newLatency = Math.max(20, Math.min(600, ex.latencyMs + jitter));
        const status = newLatency > 300 ? 'degraded' : 'healthy';
        return { ...ex, latencyMs: newLatency, status };
      });
      return { ...state, exchanges: updatedExchanges };
    }

    case 'APPEND_LOG': {
      const runningAgents = state.agents.filter((a) => a.status === 'running');
      if (runningAgents.length === 0) return state;
      const agent = runningAgents[Math.floor(Math.random() * runningAgents.length)];
      const events = [
        { event: 'Trade Executed', severity: 'info' },
        { event: 'Order Filled', severity: 'info' },
        { event: 'Signal Generated', severity: 'info' },
        { event: 'Risk Check Passed', severity: 'info' },
        { event: 'Slippage Warning', severity: 'warning' }
      ];
      const ev = events[Math.floor(Math.random() * events.length)];
      const newEntry = {
        id: `log-${Date.now()}`,
        time: new Date().toISOString().slice(0, 19).replace('T', ' '),
        event: ev.event,
        agent: agent.name,
        user: 'SYSTEM',
        severity: ev.severity
      };
      return {
        ...state,
        riskConfig: {
          ...state.riskConfig,
          auditLog: [newEntry, ...state.riskConfig.auditLog.slice(0, 99)]
        }
      };
    }

    case 'TOGGLE_AGENT': {
      const updatedAgents = state.agents.map((agent) => {
        if (agent.id !== action.id) return agent;
        const newStatus = agent.status === 'running' ? 'paused' : 'running';
        const logEntry = {
          time: now(),
          msg: newStatus === 'running' ? 'Agent resumed by user' : 'Agent paused by user',
          type: 'info'
        };
        return {
          ...agent,
          status: newStatus,
          logs: [logEntry, ...agent.logs.slice(0, 49)]
        };
      });
      return { ...state, agents: updatedAgents };
    }

    case 'ADD_AGENT': {
      const newAgent = {
        id: `agt-${Date.now()}`,
        name: action.agent.name || 'New Agent',
        exchange: action.agent.exchange || 'Binance',
        pair: action.agent.pair || 'BTC/USDT',
        strategy: action.agent.strategy || 'Grid Trading',
        strategyId: action.agent.strategyId || 'str-001',
        status: 'running',
        pnl: 0,
        pnlPct: 0,
        pnl24h: 0,
        trades: 0,
        uptime: '0d 0h',
        riskLevel: action.agent.riskLevel || 'medium',
        capital: action.agent.capital || 1000,
        createdAt: new Date().toISOString(),
        sparkline: generateSparkline(0),
        logs: [
          { time: now(), msg: 'Agent deployed and started', type: 'info' },
          { time: now(), msg: `Strategy: ${action.agent.strategy || 'Grid Trading'} loaded`, type: 'info' }
        ]
      };
      return {
        ...state,
        agents: [...state.agents, newAgent],
        user: { ...state.user, usedSlots: state.user.usedSlots + 1 },
        riskConfig: {
          ...state.riskConfig,
          auditLog: [
            {
              id: `log-${Date.now()}`,
              time: new Date().toISOString().slice(0, 19).replace('T', ' '),
              event: 'Agent Created',
              agent: newAgent.name,
              user: state.user.email,
              severity: 'info'
            },
            ...state.riskConfig.auditLog
          ]
        }
      };
    }

    case 'DELETE_AGENT': {
      return {
        ...state,
        agents: state.agents.filter((a) => a.id !== action.id),
        user: { ...state.user, usedSlots: Math.max(0, state.user.usedSlots - 1) },
        riskConfig: {
          ...state.riskConfig,
          auditLog: [
            {
              id: `log-${Date.now()}`,
              time: new Date().toISOString().slice(0, 19).replace('T', ' '),
              event: 'Agent Deleted',
              agent: state.agents.find((a) => a.id === action.id)?.name || 'Unknown',
              user: state.user.email,
              severity: 'warning'
            },
            ...state.riskConfig.auditLog
          ]
        }
      };
    }

    case 'CONNECT_EXCHANGE': {
      const updatedExchanges = state.exchanges.map((ex) => {
        if (ex.id !== action.id) return ex;
        return {
          ...ex,
          connected: true,
          apiKey: action.maskedKey,
          balance: action.balance || Math.round(Math.random() * 10000 * 100) / 100,
          permissions: action.permissions || ['spot', 'read'],
          latencyMs: Math.floor(Math.random() * 80) + 30,
          status: 'healthy'
        };
      });
      return {
        ...state,
        exchanges: updatedExchanges,
        riskConfig: {
          ...state.riskConfig,
          auditLog: [
            {
              id: `log-${Date.now()}`,
              time: new Date().toISOString().slice(0, 19).replace('T', ' '),
              event: 'API Key Connected',
              agent: '—',
              user: state.user.email,
              severity: 'info'
            },
            ...state.riskConfig.auditLog
          ]
        }
      };
    }

    case 'DISCONNECT_EXCHANGE': {
      const updatedExchanges = state.exchanges.map((ex) => {
        if (ex.id !== action.id) return ex;
        return {
          ...ex,
          connected: false,
          apiKey: null,
          balance: 0,
          permissions: [],
          latencyMs: null,
          status: 'disconnected'
        };
      });
      return { ...state, exchanges: updatedExchanges };
    }

    case 'KILL_SWITCH': {
      const activate = action.activate;
      const updatedAgents = activate
        ? state.agents.map((a) =>
            a.status === 'running'
              ? {
                  ...a,
                  status: 'paused',
                  logs: [
                    { time: now(), msg: '⚠ KILL SWITCH ACTIVATED — agent paused', type: 'error' },
                    ...a.logs.slice(0, 49)
                  ]
                }
              : a
          )
        : state.agents;
      const killLogEntry = {
        id: `log-${Date.now()}`,
        time: new Date().toISOString().slice(0, 19).replace('T', ' '),
        event: activate ? 'Kill Switch Activated' : 'Kill Switch Deactivated',
        agent: 'ALL',
        user: state.user.email,
        severity: activate ? 'error' : 'warning'
      };
      return {
        ...state,
        agents: updatedAgents,
        riskConfig: {
          ...state.riskConfig,
          globalKillSwitch: activate,
          auditLog: [killLogEntry, ...state.riskConfig.auditLog]
        }
      };
    }

    case 'UPDATE_RISK': {
      return {
        ...state,
        riskConfig: {
          ...state.riskConfig,
          ...action.config
        }
      };
    }

    case 'TOGGLE_CIRCUIT_BREAKER': {
      const updatedBreakers = state.riskConfig.circuitBreakers.map((cb) =>
        cb.id === action.id ? { ...cb, enabled: !cb.enabled } : cb
      );
      return {
        ...state,
        riskConfig: { ...state.riskConfig, circuitBreakers: updatedBreakers }
      };
    }

    case 'SET_PLAN': {
      const planConfig =
        action.plan === 'pro'
          ? { agentSlots: 5, apiCallsLimit: 500000 }
          : action.plan === 'enterprise'
          ? { agentSlots: 999, apiCallsLimit: 99999999 }
          : { agentSlots: 1, apiCallsLimit: 50000 };
      return {
        ...state,
        user: {
          ...state.user,
          plan: action.plan,
          ...planConfig,
          nextBillingDate:
            action.plan !== 'free'
              ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
              : null
        }
      };
    }

    case 'SET_SELECTED_STRATEGY': {
      return { ...state, selectedStrategy: action.strategy };
    }

    case 'CLEAR_SELECTED_STRATEGY': {
      return { ...state, selectedStrategy: null };
    }

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateRef = useRef(state);

  // Keep ref in sync so setInterval callbacks always see latest state
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Ticker 1: PnL + position drift every 1500ms
  useEffect(() => {
    const id = setInterval(() => {
      dispatch({ type: 'TICK_PNL' });
    }, 1500);
    return () => clearInterval(id);
  }, []);

  // Ticker 2: Latency ping every 3000ms
  useEffect(() => {
    const id = setInterval(() => {
      dispatch({ type: 'TICK_LATENCY' });
    }, 3000);
    return () => clearInterval(id);
  }, []);

  // Ticker 3: Audit log append every 8000ms
  useEffect(() => {
    const id = setInterval(() => {
      dispatch({ type: 'APPEND_LOG' });
    }, 8000);
    return () => clearInterval(id);
  }, []);

  const value = { state, dispatch };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export default AppContext;
