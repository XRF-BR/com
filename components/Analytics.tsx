// Analytics.tsx - Bloomberg Professional Edition (Dark/Light Mode)
import { useState, useMemo } from 'react'
import { 
  TrendingUp, TrendingDown, DollarSign, Target, Calendar, Clock,
  Award, AlertCircle, Trophy, BarChart3, Filter, X, Zap, Activity,
  PieChart as PieChartIcon, LineChart as LineChartIcon, Globe, Users,
  Sun, Moon
} from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Area,
  AreaChart
} from 'recharts'

interface Trade {
  id: string
  asset: string
  date: string
  direction: 'Long' | 'Short'
  result: 'Win' | 'Loss' | 'BE'
  pnl: number
  realizedPnl: number
  session?: 'Asian' | 'London' | 'NY' | 'Overlapping' | 'Other'
  setupType?: string
  durationHours?: number
  durationMinutes?: number
  entryPrice?: number
  exitPrice?: number
}

interface AnalyticsProps {
  trades: Trade[]
  darkMode: boolean
  onToggleTheme: () => void
}

// Color palettes for both modes
const DARK_THEME = {
  background: '#000000',
  cardBg: '#0A0A0A',
  cardBgLight: '#111111',
  text: '#FFFFFF',
  textMuted: '#AAAAAA',
  border: '#333333',
  success: '#00FF88',
  danger: '#FF4444',
  warning: '#FFD700',
  info: '#33AAFF',
  primary: '#FF6B00',
  primaryLight: '#FF8A33',
  primaryDark: '#CC5500',
  grid: '#333333',
  tooltipBg: '#000000',
  tooltipBorder: '#FF6B00'
}

const LIGHT_THEME = {
  background: '#FFFFFF',
  cardBg: '#F8F9FA',
  cardBgLight: '#FFFFFF',
  text: '#000000',
  textMuted: '#666666',
  border: '#E5E7EB',
  success: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
  primary: '#FF6B00',
  primaryLight: '#FF8A33',
  primaryDark: '#CC5500',
  grid: '#E5E7EB',
  tooltipBg: '#FFFFFF',
  tooltipBorder: '#FF6B00'
}

// Modern color palette for charts
const CHART_COLORS = [
  '#FF6B00', '#3B82F6', '#10B981', '#F59E0B', 
  '#8B5CF6', '#EC4899', '#14B8A6', '#F97316',
  '#6366F1', '#84CC16'
]

const PIE_COLORS = [
  '#FF6B00', '#3B82F6', '#10B981', '#F59E0B',
  '#8B5CF6', '#EC4899', '#14B8A6', '#F97316',
  '#6366F1', '#84CC16'
]

export default function Analytics({ trades = [], darkMode, onToggleTheme }: AnalyticsProps) {
  const [timeRange, setTimeRange] = useState<'all' | 'week' | 'month' | 'quarter' | 'year'>('all')
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null)
  
  const theme = darkMode ? DARK_THEME : LIGHT_THEME
  
  // Filter trades
  const filteredTrades = useMemo(() => {
    if (!trades.length) return []
    
    let filtered = [...trades]
    
    if (timeRange !== 'all') {
      const now = new Date()
      let cutoff = new Date()
      
      switch (timeRange) {
        case 'week': cutoff.setDate(now.getDate() - 7); break
        case 'month': cutoff.setMonth(now.getMonth() - 1); break
        case 'quarter': cutoff.setMonth(now.getMonth() - 3); break
        case 'year': cutoff.setFullYear(now.getFullYear() - 1); break
      }
      
      filtered = filtered.filter(t => new Date(t.date) >= cutoff)
    }
    
    if (selectedAsset) {
      filtered = filtered.filter(t => t.asset === selectedAsset)
    }
    
    return filtered
  }, [trades, timeRange, selectedAsset])

  // Early return if no trades
  if (!filteredTrades.length) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-black' : 'bg-gray-50'} text-${darkMode ? 'white' : 'black'} p-8 flex flex-col items-center justify-center`}>
        <div className={`max-w-md text-center border ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'} p-8 rounded-lg`}>
          <BarChart3 className="h-16 w-16 mx-auto mb-4 text-[#FF6B00]" />
          <h2 className="text-2xl font-bold mb-3 tracking-tight">NO ANALYTICS DATA</h2>
          <p className={`mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-600'} tracking-wide`}>
            Add trades to unlock professional analytics dashboard
          </p>
          <div className="h-px bg-gradient-to-r from-transparent via-[#FF6B00] to-transparent my-6" />
          <div className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'} tracking-widest uppercase`}>
            BRFX TRADING ANALYTICS
          </div>
        </div>
      </div>
    )
  }

  // 1. BASIC STATS
  const totalTrades = filteredTrades.length
  const wins = filteredTrades.filter(t => t.result === 'Win')
  const losses = filteredTrades.filter(t => t.result === 'Loss')
  const be = filteredTrades.filter(t => t.result === 'BE')
  
  const totalPnl = filteredTrades.reduce((sum, t) => sum + (t.pnl || t.realizedPnl || 0), 0)
  const winPnl = wins.reduce((sum, t) => sum + (t.pnl || t.realizedPnl || 0), 0)
  const lossPnl = losses.reduce((sum, t) => sum + (t.pnl || t.realizedPnl || 0), 0)
  
  const winRate = (wins.length / totalTrades) * 100
  const profitFactor = lossPnl !== 0 ? Math.abs(winPnl / lossPnl) : winPnl > 0 ? Infinity : 0
  const avgWin = wins.length ? winPnl / wins.length : 0
  const avgLoss = losses.length ? Math.abs(lossPnl) / losses.length : 0
  const expectancy = (winRate / 100 * avgWin) - ((100 - winRate) / 100 * avgLoss)

  // 2. EQUITY & DRAWDOWN CURVE - Enhanced with larger display
  const equityData = useMemo(() => {
    let equity = 0
    let peak = 0
    let maxDrawdown = 0
    
    const sortedTrades = [...filteredTrades]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    
    // Create data points
    const result = []
    const step = Math.max(1, Math.floor(sortedTrades.length / 25)) // More points for smoother curve
    
    for (let i = 0; i < sortedTrades.length; i++) {
      equity += sortedTrades[i].pnl || sortedTrades[i].realizedPnl || 0
      peak = Math.max(peak, equity)
      const drawdown = equity - peak
      maxDrawdown = Math.min(maxDrawdown, drawdown)
      
      if (i % step === 0 || i === sortedTrades.length - 1) {
        result.push({
          date: new Date(sortedTrades[i].date).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
          }),
          equity,
          drawdown: Math.abs(drawdown),
          maxDrawdown: Math.abs(maxDrawdown)
        })
      }
    }
    
    return result
  }, [filteredTrades])

  // 3. WIN RATE BY ASSET (Top 10)
  const winRateByAsset = useMemo(() => {
    const assetMap: Record<string, { wins: number; total: number; pnl: number }> = {}
    
    filteredTrades.forEach(trade => {
      const asset = trade.asset || 'Unknown'
      if (!assetMap[asset]) {
        assetMap[asset] = { wins: 0, total: 0, pnl: 0 }
      }
      assetMap[asset].total++
      assetMap[asset].pnl += trade.pnl || trade.realizedPnl || 0
      if (trade.result === 'Win') assetMap[asset].wins++
    })
    
    return Object.entries(assetMap)
      .map(([name, data]) => ({
        name: name.substring(0, 10),
        value: (data.wins / data.total) * 100,
        pnl: data.pnl,
        trades: data.total,
        fullName: name
      }))
      .sort((a, b) => b.pnl - a.pnl)
      .slice(0, 10)
  }, [filteredTrades])

  // 4. WIN RATE BY SESSION
  const winRateBySession = useMemo(() => {
    const sessions = ['Asian', 'London', 'NY', 'Overlapping', 'Other']
    const sessionMap: Record<string, { wins: number; total: number; pnl: number }> = {}
    
    sessions.forEach(session => {
      sessionMap[session] = { wins: 0, total: 0, pnl: 0 }
    })
    
    filteredTrades.forEach(trade => {
      const session = trade.session || 'Other'
      if (sessionMap[session]) {
        sessionMap[session].total++
        sessionMap[session].pnl += trade.pnl || trade.realizedPnl || 0
        if (trade.result === 'Win') sessionMap[session].wins++
      }
    })
    
    return sessions
      .filter(session => sessionMap[session].total > 0)
      .map(session => ({
        name: session,
        value: (sessionMap[session].wins / sessionMap[session].total) * 100,
        pnl: sessionMap[session].pnl,
        trades: sessionMap[session].total
      }))
      .sort((a, b) => b.value - a.value)
  }, [filteredTrades])

  // 5. WIN RATE BY DAY
  const winRateByDay = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const dayMap: Record<string, { wins: number; total: number; pnl: number }> = {}
    
    days.forEach(day => {
      dayMap[day] = { wins: 0, total: 0, pnl: 0 }
    })
    
    filteredTrades.forEach(trade => {
      try {
        const date = new Date(trade.date)
        const day = days[date.getDay()]
        dayMap[day].total++
        dayMap[day].pnl += trade.pnl || trade.realizedPnl || 0
        if (trade.result === 'Win') dayMap[day].wins++
      } catch (e) {
        // Skip invalid dates
      }
    })
    
    return days
      .filter(day => dayMap[day].total > 0)
      .map(day => ({
        name: day,
        value: (dayMap[day].wins / dayMap[day].total) * 100,
        pnl: dayMap[day].pnl,
        trades: dayMap[day].total
      }))
  }, [filteredTrades])

  // 6. BEST/WORST TRADES
  const sortedByPnl = [...filteredTrades].sort((a, b) => 
    (b.pnl || b.realizedPnl || 0) - (a.pnl || a.realizedPnl || 0)
  )
  
  const bestTrade = sortedByPnl[0]
  const worstTrade = sortedByPnl[sortedByPnl.length - 1]
  
  // 7. LONG/SHORT PERFORMANCE
  const longTrades = filteredTrades.filter(t => t.direction === 'Long')
  const shortTrades = filteredTrades.filter(t => t.direction === 'Short')
  
  const longWinRate = longTrades.length ? 
    (longTrades.filter(t => t.result === 'Win').length / longTrades.length) * 100 : 0
  const shortWinRate = shortTrades.length ? 
    (shortTrades.filter(t => t.result === 'Win').length / shortTrades.length) * 100 : 0
  
  const longPnl = longTrades.reduce((sum, t) => sum + (t.pnl || t.realizedPnl || 0), 0)
  const shortPnl = shortTrades.reduce((sum, t) => sum + (t.pnl || t.realizedPnl || 0), 0)

  // 8. SETUP PERFORMANCE
  const setupPerformance = useMemo(() => {
    const setupMap: Record<string, { wins: number; total: number; pnl: number }> = {}
    
    filteredTrades.forEach(trade => {
      const setup = trade.setupType || 'Other'
      if (!setupMap[setup]) {
        setupMap[setup] = { wins: 0, total: 0, pnl: 0 }
      }
      setupMap[setup].total++
      setupMap[setup].pnl += trade.pnl || trade.realizedPnl || 0
      if (trade.result === 'Win') setupMap[setup].wins++
    })
    
    return Object.entries(setupMap)
      .map(([name, data]) => ({
        name: name.length > 15 ? name.substring(0, 15) + '...' : name,
        winRate: (data.wins / data.total) * 100,
        pnl: data.pnl,
        trades: data.total,
        fullName: name
      }))
      .sort((a, b) => b.pnl - a.pnl)
      .slice(0, 8)
  }, [filteredTrades])

  // 9. PERFORMANCE BY TIME PERIOD
  const dailyPerformance = useMemo(() => {
    const dailyMap: Record<string, number> = {}
    
    filteredTrades.forEach(trade => {
      try {
        const date = new Date(trade.date).toISOString().split('T')[0]
        dailyMap[date] = (dailyMap[date] || 0) + (trade.pnl || trade.realizedPnl || 0)
      } catch (e) {
        // Skip invalid dates
      }
    })
    
    const entries = Object.entries(dailyMap)
    if (!entries.length) return { best: '--', worst: '--', bestValue: 0, worstValue: 0 }
    
    const sorted = entries.sort((a, b) => b[1] - a[1])
    return {
      best: new Date(sorted[0][0]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      worst: new Date(sorted[sorted.length - 1][0]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      bestValue: sorted[0][1],
      worstValue: sorted[sorted.length - 1][1]
    }
  }, [filteredTrades])

  // Get unique assets for filter
  const uniqueAssets = [...new Set(trades.map(t => t.asset).filter(Boolean))]

  // Custom Tooltip for both themes
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div 
          className="p-3 rounded shadow-2xl border backdrop-blur-sm"
          style={{
            backgroundColor: theme.tooltipBg,
            borderColor: theme.tooltipBorder,
            color: theme.text
          }}
        >
          <div className="text-sm font-bold mb-1 text-[#FF6B00]">{label}</div>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex justify-between items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div 
                  className="w-2 h-2 rounded-full" 
                  style={{ backgroundColor: entry.color }}
                />
                <span style={{ color: theme.textMuted }}>{entry.name}:</span>
              </div>
              <span className={`font-bold ${entry.value >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value}
              </span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  // Custom Axis components
  const CustomXAxis = (props: any) => (
    <XAxis
      {...props}
      stroke={theme.textMuted}
      fontSize={11}
      tickLine={false}
      axisLine={{ stroke: theme.border }}
    />
  )

  const CustomYAxis = (props: any) => (
    <YAxis
      {...props}
      stroke={theme.textMuted}
      fontSize={11}
      tickLine={false}
      axisLine={{ stroke: theme.border }}
    />
  )

  // Bloomberg Metric Card with theme support
  const BloombergMetric = ({ title, value, change, icon }: any) => {
    const isPositive = typeof value === 'number' ? value >= 0 : true
    const color = isPositive ? theme.success : theme.danger
    
    return (
      <div 
        className="p-4 rounded-lg transition-all duration-300 group hover:scale-[1.02]"
        style={{
          backgroundColor: theme.cardBg,
          border: `1px solid ${theme.border}`,
          borderColor: theme.border
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold tracking-wider uppercase" style={{ color: theme.textMuted }}>
            {title}
          </span>
          {icon && <div style={{ color: theme.primary }}>{icon}</div>}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight" style={{ color }}>
            {typeof value === 'number' ? value.toFixed(2) : value}
          </span>
          {change !== undefined && (
            <span className={`text-xs ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
              {isPositive ? '↗' : '↘'} {Math.abs(change)}%
            </span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div 
      className="min-h-screen p-6 transition-colors duration-300"
      style={{
        backgroundColor: theme.background,
        color: theme.text
      }}
    >
      {/* HEADER */}
      <div className="mb-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div 
                className="px-3 py-1 text-xs font-bold tracking-widest rounded"
                style={{ backgroundColor: theme.primary, color: darkMode ? '#000' : '#FFF' }}
              >
                BRFX ANALYTICS
              </div>
              <div className="h-6 w-px" style={{ backgroundColor: theme.border }} />
              <div className="text-sm tracking-wide" style={{ color: theme.textMuted }}>
                PROFESSIONAL DASHBOARD
              </div>
            </div>
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: theme.text }}>
              Trading Performance Analytics
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className={`p-2 rounded-lg border transition-colors ${darkMode ? 'border-gray-800 hover:border-gray-700' : 'border-gray-300 hover:border-gray-400'}`}
              style={{
                backgroundColor: theme.cardBg
              }}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-yellow-500" />
              ) : (
                <Moon className="w-5 h-5 text-gray-700" />
              )}
            </button>
            
            {/* Time Filter */}
            <div 
              className="flex items-center gap-2 px-3 py-2 rounded border"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.border
              }}
            >
              <Filter className="w-4 h-4" style={{ color: theme.primary }} />
              <select 
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="bg-transparent text-sm border-none focus:outline-none"
                style={{ color: theme.text }}
              >
                <option value="all">ALL TIME</option>
                <option value="week">WEEK</option>
                <option value="month">MONTH</option>
                <option value="quarter">QUARTER</option>
                <option value="year">YEAR</option>
              </select>
            </div>
            
            {/* Asset Filter */}
            <div 
              className="flex items-center gap-2 px-3 py-2 rounded border"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.border
              }}
            >
              <Globe className="w-4 h-4" style={{ color: theme.primary }} />
              <select 
                value={selectedAsset || 'all'}
                onChange={(e) => setSelectedAsset(e.target.value === 'all' ? null : e.target.value)}
                className="bg-transparent text-sm border-none focus:outline-none"
                style={{ color: theme.text }}
              >
                <option value="all">ALL ASSETS</option>
                {uniqueAssets.map(asset => (
                  <option key={asset} value={asset}>{asset}</option>
                ))}
              </select>
              {selectedAsset && (
                <button
                  onClick={() => setSelectedAsset(null)}
                  style={{ color: theme.textMuted }}
                  className="hover:opacity-80 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* KEY METRICS ROW */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <BloombergMetric 
            title="Total P&L" 
            value={totalPnl} 
            change={winRate - 50}
            icon={<DollarSign className="w-4 h-4" />}
          />
          <BloombergMetric 
            title="Win Rate" 
            value={winRate} 
            suffix="%"
            icon={<Activity className="w-4 h-4" />}
          />
          <BloombergMetric 
            title="Profit Factor" 
            value={profitFactor} 
            icon={<TrendingUp className="w-4 h-4" />}
          />
          <BloombergMetric 
            title="Expectancy" 
            value={expectancy} 
            icon={<Target className="w-4 h-4" />}
          />
          <BloombergMetric 
            title="Avg Win" 
            value={avgWin} 
            icon={<Award className="w-4 h-4" />}
          />
          <BloombergMetric 
            title="Avg Loss" 
            value={-avgLoss} 
            icon={<AlertCircle className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* MAIN DASHBOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN - EQUITY & DRAWDOWN (BIGGER) */}
        <div className="lg:col-span-2">
          <div 
            className="rounded-lg p-6"
            style={{
              backgroundColor: theme.cardBg,
              border: `1px solid ${theme.border}`
            }}
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold mb-1 tracking-tight" style={{ color: theme.text }}>
                  Equity Curve & Drawdown
                </h2>
                <div className="flex items-center gap-4 text-sm" style={{ color: theme.textMuted }}>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-0.5 bg-green-500" />
                    <span>Equity</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-0.5 bg-red-500" />
                    <span>Drawdown</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div 
                  className="text-2xl font-bold" 
                  style={{ color: totalPnl >= 0 ? theme.success : theme.danger }}
                >
                  ${totalPnl.toFixed(2)}
                </div>
                <div className="text-sm" style={{ color: theme.textMuted }}>Current Balance</div>
              </div>
            </div>
            
            {/* LARGER GRAPH - 96 pixels tall */}
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={equityData}>
                  <CustomXAxis dataKey="date" />
                  <CustomYAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="equity" 
                    stroke={theme.success} 
                    strokeWidth={3}
                    fill={`url(#equityGradient)`}
                    fillOpacity={0.3}
                    dot={false}
                    name="Equity ($)"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="drawdown" 
                    stroke={theme.danger}
                    strokeWidth={2}
                    fill={`url(#drawdownGradient)`}
                    fillOpacity={0.2}
                    dot={false}
                    name="Drawdown ($)"
                  />
                  <defs>
                    <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.success} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={theme.success} stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.danger} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={theme.danger} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - PERFORMANCE HIGHLIGHTS */}
        <div className="space-y-6">
          {/* BEST/WORST TRADES */}
          <div 
            className="rounded-lg p-6"
            style={{
              backgroundColor: theme.cardBg,
              border: `1px solid ${theme.border}`
            }}
          >
            <h3 className="text-lg font-bold mb-4 tracking-tight" style={{ color: theme.text }}>
              Performance Highlights
            </h3>
            <div className="space-y-4">
              <div 
                className="flex items-center justify-between p-4 rounded border"
                style={{
                  background: darkMode 
                    ? 'linear-gradient(135deg, #111111 0%, #222222 100%)'
                    : 'linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%)',
                  borderColor: theme.border
                }}
              >
                <div className="flex items-center gap-3">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <div>
                    <div className="text-sm" style={{ color: theme.textMuted }}>Best Trade</div>
                    <div className="font-bold" style={{ color: theme.text }}>{bestTrade?.asset}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-500">
                    ${(bestTrade?.pnl || bestTrade?.realizedPnl || 0).toFixed(2)}
                  </div>
                  <div className="text-xs" style={{ color: theme.textMuted }}>Maximum Gain</div>
                </div>
              </div>
              
              <div 
                className="flex items-center justify-between p-4 rounded border"
                style={{
                  background: darkMode 
                    ? 'linear-gradient(135deg, #111111 0%, #222222 100%)'
                    : 'linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%)',
                  borderColor: theme.border
                }}
              >
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <div>
                    <div className="text-sm" style={{ color: theme.textMuted }}>Worst Trade</div>
                    <div className="font-bold" style={{ color: theme.text }}>{worstTrade?.asset}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-red-500">
                    ${(worstTrade?.pnl || worstTrade?.realizedPnl || 0).toFixed(2)}
                  </div>
                  <div className="text-xs" style={{ color: theme.textMuted }}>Maximum Loss</div>
                </div>
              </div>
            </div>
          </div>

          {/* LONG/SHORT PERFORMANCE */}
          <div 
            className="rounded-lg p-6"
            style={{
              backgroundColor: theme.cardBg,
              border: `1px solid ${theme.border}`
            }}
          >
            <h3 className="text-lg font-bold mb-4 tracking-tight" style={{ color: theme.text }}>
              Direction Performance
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span style={{ color: theme.text }}>Long Trades</span>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-green-500">{longWinRate.toFixed(1)}%</div>
                  <div className="text-sm" style={{ color: theme.textMuted }}>${longPnl.toFixed(2)}</div>
                </div>
              </div>
              
              <div className="h-px" style={{ backgroundColor: theme.border }} />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span style={{ color: theme.text }}>Short Trades</span>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-red-500">{shortWinRate.toFixed(1)}%</div>
                  <div className="text-sm" style={{ color: theme.textMuted }}>${shortPnl.toFixed(2)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PIE CHARTS GRID - ENHANCED */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        {/* WIN RATE BY ASSET */}
        <PieChartSection 
          title="Win Rate by Asset"
          data={winRateByAsset}
          theme={theme}
          icon={<PieChartIcon className="w-5 h-5" />}
        />
        
        {/* WIN RATE BY SESSION */}
        <PieChartSection 
          title="Win Rate by Session"
          data={winRateBySession}
          theme={theme}
          icon={<Clock className="w-5 h-5" />}
        />
        
        {/* WIN RATE BY DAY */}
        <PieChartSection 
          title="Win Rate by Day"
          data={winRateByDay}
          theme={theme}
          icon={<Calendar className="w-5 h-5" />}
        />
        
        {/* LONG vs SHORT */}
        <PieChartSection 
          title="Long vs Short"
          data={[
            { name: 'Long', value: longWinRate, pnl: longPnl },
            { name: 'Short', value: shortWinRate, pnl: shortPnl }
          ]}
          theme={theme}
          icon={<Target className="w-5 h-5" />}
        />
      </div>

      {/* SETUP PERFORMANCE - LARGER */}
      {setupPerformance.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-bold mb-4 tracking-tight" style={{ color: theme.text }}>
            Setup Performance Analysis
          </h3>
          <div 
            className="rounded-lg p-6"
            style={{
              backgroundColor: theme.cardBg,
              border: `1px solid ${theme.border}`
            }}
          >
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={setupPerformance}>
                  <CustomXAxis dataKey="name" />
                  <CustomYAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar 
                    dataKey="winRate" 
                    name="Win Rate %"
                    radius={[4, 4, 0, 0]}
                  >
                    {setupPerformance.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {/* Time Performance */}
        <div 
          className="rounded-lg p-6"
          style={{
            backgroundColor: theme.cardBg,
            border: `1px solid ${theme.border}`
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Zap className="w-5 h-5" style={{ color: theme.primary }} />
            <h3 className="text-lg font-bold tracking-tight" style={{ color: theme.text }}>
              Time Performance
            </h3>
          </div>
          <div className="space-y-4">
            <div 
              className="flex justify-between items-center p-3 rounded"
              style={{
                backgroundColor: theme.cardBgLight,
                border: `1px solid ${theme.border}`
              }}
            >
              <span style={{ color: theme.textMuted }}>Best Day</span>
              <span className="font-bold text-green-500">{dailyPerformance.best}</span>
            </div>
            <div 
              className="flex justify-between items-center p-3 rounded"
              style={{
                backgroundColor: theme.cardBgLight,
                border: `1px solid ${theme.border}`
              }}
            >
              <span style={{ color: theme.textMuted }}>Worst Day</span>
              <span className="font-bold text-red-500">{dailyPerformance.worst}</span>
            </div>
          </div>
        </div>

        {/* Asset Performance */}
        <div 
          className="rounded-lg p-6"
          style={{
            backgroundColor: theme.cardBg,
            border: `1px solid ${theme.border}`
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Award className="w-5 h-5" style={{ color: theme.primary }} />
            <h3 className="text-lg font-bold tracking-tight" style={{ color: theme.text }}>
              Asset Performance
            </h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span style={{ color: theme.text }}>Best Asset:</span>
              <span className="font-bold text-green-500">{winRateByAsset[0]?.fullName || '--'}</span>
            </div>
            <div className="h-px" style={{ backgroundColor: theme.border }} />
            <div className="flex justify-between items-center">
              <span style={{ color: theme.text }}>Worst Asset:</span>
              <span className="font-bold text-red-500">
                {winRateByAsset[winRateByAsset.length - 1]?.fullName || '--'}
              </span>
            </div>
          </div>
        </div>

        {/* Trade Summary */}
        <div 
          className="rounded-lg p-6"
          style={{
            backgroundColor: theme.cardBg,
            border: `1px solid ${theme.border}`
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <LineChartIcon className="w-5 h-5" style={{ color: theme.primary }} />
            <h3 className="text-lg font-bold tracking-tight" style={{ color: theme.text }}>
              Trade Summary
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <SummaryCard 
              title="Winning Trades" 
              value={wins.length} 
              color="green" 
              theme={theme}
              amount={winPnl}
            />
            <SummaryCard 
              title="Losing Trades" 
              value={losses.length} 
              color="red" 
              theme={theme}
              amount={lossPnl}
            />
            <SummaryCard 
              title="Break Even" 
              value={be.length} 
              color="blue" 
              theme={theme}
              amount={0}
            />
            <SummaryCard 
              title="Total Trades" 
              value={totalTrades} 
              color={theme.primary} 
              theme={theme}
              amount={totalPnl}
            />
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="mt-8 pt-6 border-t" style={{ borderColor: theme.border }}>
        <div className="flex justify-between items-center text-sm" style={{ color: theme.textMuted }}>
          <div className="flex items-center gap-4">
            <span>BRFX Trading Analytics v2.0</span>
            <div className="h-4 w-px" style={{ backgroundColor: theme.border }} />
            <span>Bloomberg Professional Edition</span>
            <div className="h-4 w-px" style={{ backgroundColor: theme.border }} />
            <span>{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
          </div>
          <div className="text-right">
            <div>{new Date().toLocaleDateString('en-US', { 
              weekday: 'short', 
              year: 'numeric', 
              month: 'short', 
              day: 'numeric' 
            })}</div>
            <div className="text-xs mt-1" style={{ color: theme.textMuted }}>
              {totalTrades} trades analyzed • ${totalPnl.toFixed(2)} total P&L
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Helper Components
function PieChartSection({ title, data, theme, icon }: any) {
  if (!data.length) return null
  
  return (
    <div 
      className="rounded-lg p-6"
      style={{
        backgroundColor: theme.cardBg,
        border: `1px solid ${theme.border}`
      }}
    >
      <div className="flex items-center justify-between mb-6">
        <h4 className="font-bold tracking-tight" style={{ color: theme.text }}>{title}</h4>
        {icon && <div style={{ color: theme.primary }}>{icon}</div>}
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
              label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
            >
              {data.map((entry: any, index: number) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={PIE_COLORS[index % PIE_COLORS.length]}
                  stroke={theme.cardBg}
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number) => [`${value.toFixed(1)}%`, "Win Rate"]}
              contentStyle={{
                backgroundColor: theme.tooltipBg,
                border: `1px solid ${theme.tooltipBorder}`,
                borderRadius: '4px',
                color: theme.text
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function SummaryCard({ title, value, color, theme, amount }: any) {
  const colorMap: any = {
    green: '#10B981',
    red: '#EF4444',
    blue: '#3B82F6',
    orange: '#FF6B00'
  }
  
  const bgColor = colorMap[color] || color
  
  return (
    <div 
      className="text-center p-3 rounded"
      style={{
        backgroundColor: theme.cardBgLight,
        border: `1px solid ${theme.border}`
      }}
    >
      <div className="text-2xl font-bold" style={{ color: bgColor }}>{value}</div>
      <div className="text-sm mt-1" style={{ color: theme.textMuted }}>{title}</div>
      {amount !== undefined && (
        <div className="text-xs mt-1" style={{ color: theme.textMuted }}>
          ${amount.toFixed(2)}
        </div>
      )}
    </div>
  )
}