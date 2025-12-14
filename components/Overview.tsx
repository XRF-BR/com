// Overview.tsx - Bloomberg Professional Trading Dashboard
import { useState, useMemo } from 'react'
import {
  BarChart3, Brain, TrendingUp, TrendingDown, DollarSign, Shield,
  Clock, Calendar, Target, Activity, Users, Zap, AlertCircle, Award,
  BrainCircuit, LineChart as LineChartIcon, PieChart as PieChartIcon,
  Globe, Filter, ArrowUpRight, ArrowDownRight, Target as TargetIcon,
  CheckCircle, XCircle, BarChart2, Brain as BrainIcon, Cpu, Eye,
  TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon,
  Target as TargetIcon2, AlertTriangle, Brain as BrainIcon2, Focus,
  Sunrise, Moon, Sun, Watch, Thermometer, Battery, Compass, Navigation
} from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts'

interface OverviewProps {
  trades: any[]
  darkMode: boolean
  onToggleTheme?: () => void
}

// Bloomberg Professional Color Palette
const BLOOMBERG_COLORS = {
  primary: '#FF6B00', // Bloomberg Orange
  secondary: '#FF9E00', // Lighter Orange
  accent: '#FFD700', // Gold
  success: '#00FF88', // Vivid Green for profits
  danger: '#FF4444', // Bright Red for losses
  info: '#33AAFF', // Bloomberg blue accent
  darkBg: '#000000', // Pure Black
  cardBg: '#0A0A0A', // Dark Gray
  text: '#FFFFFF',
  textMuted: '#AAAAAA',
  border: '#333333',
  surface: '#111111'
}

// Emotion scores constant
const emotionScores: Record<string, number> = {
  'Confident': 10,
  'Calm': 9,
  'Patient': 8,
  'Anxious': 4,
  'Fearful': 3,
  'Greedy': 5,
  'Reckless': 2
}

const PIE_COLORS = [
  '#FF6B00', '#FF9E00', '#FFD700', '#00FF88',
  '#33AAFF', '#FF3366', '#8B5CF6', '#14B8A6'
]

export default function Overview({ trades = [], darkMode, onToggleTheme }: OverviewProps) {
  const [timeRange, setTimeRange] = useState<'all' | 'week' | 'month' | 'quarter' | 'year'>('all')
  const [activeView, setActiveView] = useState<'performance' | 'psychology' | 'execution'>('performance')
  const [insightLevel, setInsightLevel] = useState<'summary' | 'detailed' | 'advanced'>('detailed')

  const theme = darkMode ? {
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
    primary: '#FF6B00'
  } : {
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
    primary: '#FF6B00'
  }

  // Filter trades by time range
  const filteredTrades = useMemo(() => {
    if (!trades || trades.length === 0) return []
    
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
      
      filtered = filtered.filter(trade => {
        try {
          return new Date(trade.date) >= cutoff
        } catch {
          return false
        }
      })
    }
    
    return filtered
  }, [trades, timeRange])

  // Calculate comprehensive overview stats
  const stats = useMemo(() => {
    if (filteredTrades.length === 0) {
      return {
        // Performance Stats
        totalTrades: 0,
        wins: 0,
        losses: 0,
        be: 0,
        totalPnl: 0,
        winRate: 0,
        profitFactor: 0,
        avgWin: 0,
        avgLoss: 0,
        expectancy: 0,
        bestTradePnl: 0,
        worstTradePnl: 0,
        avgTradeDuration: 0,
        
        // Psychology Stats
        disciplinedTrades: 0,
        disciplineRate: 0,
        avgEmotionScore: 0,
        emotionalVolatility: 0,
        optimalEmotion: '--',
        peakPerformanceHours: '--',
        impulsiveEntries: 0,
        earlyEntries: 0,
        lateEntries: 0,
        earlyExits: 0,
        lateExits: 0,
        
        // Execution Stats
        avgRrRatio: 0,
        avgRiskPercent: 0,
        mostProfitableAsset: '--',
        leastProfitableAsset: '--',
        bestSession: '--',
        bestSetup: '--',
        totalHoursTraded: 0,
        
        // Trends
        dailyPerformance: [] as { date: string; pnl: number; trades: number }[],
        assetPerformance: [] as { asset: string; pnl: number; trades: number; winRate: number }[],
        emotionPerformance: [] as { emotion: string; pnl: number; winRate: number; trades: number }[],
        setupPerformance: [] as { setup: string; pnl: number; winRate: number; trades: number }[],
        
        // Insights
        keyStrengths: [] as string[],
        keyWeaknesses: [] as string[],
        actionableInsights: [] as string[],
        riskAreas: [] as string[]
      }
    }

    // Performance calculations
    const wins = filteredTrades.filter(t => t.result === 'Win')
    const losses = filteredTrades.filter(t => t.result === 'Loss')
    const be = filteredTrades.filter(t => t.result === 'BE')
    
    const totalPnl = filteredTrades.reduce((sum, t) => sum + (t.pnl || t.realizedPnl || 0), 0)
    const winPnl = wins.reduce((sum, t) => sum + (t.pnl || t.realizedPnl || 0), 0)
    const lossPnl = losses.reduce((sum, t) => sum + (t.pnl || t.realizedPnl || 0), 0)
    
    const winRate = wins.length / filteredTrades.length * 100
    const profitFactor = lossPnl !== 0 ? Math.abs(winPnl / lossPnl) : winPnl > 0 ? Infinity : 0
    const avgWin = wins.length ? winPnl / wins.length : 0
    const avgLoss = losses.length ? Math.abs(lossPnl) / losses.length : 0
    const expectancy = (winRate / 100 * avgWin) - ((100 - winRate) / 100 * avgLoss)
    
    const sortedByPnl = [...filteredTrades].sort((a, b) => 
      (b.pnl || b.realizedPnl || 0) - (a.pnl || a.realizedPnl || 0)
    )
    const bestTradePnl = sortedByPnl[0]?.pnl || sortedByPnl[0]?.realizedPnl || 0
    const worstTradePnl = sortedByPnl[sortedByPnl.length - 1]?.pnl || sortedByPnl[sortedByPnl.length - 1]?.realizedPnl || 0
    
    const totalDuration = filteredTrades.reduce((sum, t) => {
      const hours = t.durationHours || 0
      const minutes = t.durationMinutes || 0
      return sum + hours + (minutes / 60)
    }, 0)
    const avgTradeDuration = totalDuration / filteredTrades.length

    // Psychology calculations
    const disciplinedTrades = filteredTrades.filter(t => t.followedPlan).length
    const disciplineRate = disciplinedTrades / filteredTrades.length * 100
    
    const emotionScoresTotal = filteredTrades.reduce((sum, t) => {
      const emotion = t.emotion || 'Unknown'
      return sum + (emotionScores[emotion] || 5)
    }, 0)
    const avgEmotionScore = emotionScoresTotal / filteredTrades.length
    
    // Emotional volatility (standard deviation)
    const emotionVariance = filteredTrades.reduce((sum, t) => {
      const emotion = t.emotion || 'Unknown'
      const score = emotionScores[emotion] || 5
      return sum + Math.pow(score - avgEmotionScore, 2)
    }, 0)
    const emotionalVolatility = Math.sqrt(emotionVariance / filteredTrades.length)
    
    const impulsiveEntries = filteredTrades.filter(t => t.impulsiveEntry).length
    const earlyEntries = filteredTrades.filter(t => t.earlyEntry).length
    const lateEntries = filteredTrades.filter(t => t.lateEntry).length
    const earlyExits = filteredTrades.filter(t => t.earlyExit).length
    const lateExits = filteredTrades.filter(t => t.lateExit).length

    // Find optimal emotion (highest win rate)
    const emotionMap: Record<string, { wins: number; total: number; pnl: number }> = {}
    filteredTrades.forEach(trade => {
      const emotion = trade.emotion || 'Unknown'
      if (!emotionMap[emotion]) {
        emotionMap[emotion] = { wins: 0, total: 0, pnl: 0 }
      }
      emotionMap[emotion].total++
      emotionMap[emotion].pnl += trade.pnl || trade.realizedPnl || 0
      if (trade.result === 'Win') emotionMap[emotion].wins++
    })
    
    let optimalEmotion = '--'
    let highestWinRate = 0
    Object.entries(emotionMap).forEach(([emotion, data]) => {
      const winRate = (data.wins / data.total) * 100
      if (winRate > highestWinRate) {
        highestWinRate = winRate
        optimalEmotion = emotion
      }
    })

    // Find peak performance hours
    const hourlyEmotionScores: Record<number, { score: number; count: number }> = {}
    filteredTrades.forEach(trade => {
      try {
        const date = new Date(trade.date)
        const hour = date.getHours()
        if (!hourlyEmotionScores[hour]) {
          hourlyEmotionScores[hour] = { score: 0, count: 0 }
        }
        const emotion = trade.emotion || 'Unknown'
        hourlyEmotionScores[hour].score += emotionScores[emotion] || 5
        hourlyEmotionScores[hour].count++
      } catch (e) {
        // Skip invalid dates
      }
    })
    
    let peakHour = '--'
    let highestAvgScore = 0
    Object.entries(hourlyEmotionScores).forEach(([hour, data]) => {
      const avgScore = data.count > 0 ? data.score / data.count : 0
      if (avgScore > highestAvgScore) {
        highestAvgScore = avgScore
        peakHour = `${hour}:00`
      }
    })

    // Execution calculations
    const validRrRatios = filteredTrades.filter(t => t.rrRatio).map(t => t.rrRatio)
    const avgRrRatio = validRrRatios.length ? 
      validRrRatios.reduce((sum, rr) => sum + rr, 0) / validRrRatios.length : 0
    
    const validRiskPercents = filteredTrades.filter(t => t.riskPercent).map(t => t.riskPercent)
    const avgRiskPercent = validRiskPercents.length ? 
      validRiskPercents.reduce((sum, risk) => sum + risk, 0) / validRiskPercents.length : 0
    
    // Find most/least profitable assets
    const assetMap: Record<string, { pnl: number; trades: number; wins: number }> = {}
    filteredTrades.forEach(trade => {
      const asset = trade.asset || 'Unknown'
      if (!assetMap[asset]) {
        assetMap[asset] = { pnl: 0, trades: 0, wins: 0 }
      }
      assetMap[asset].pnl += trade.pnl || trade.realizedPnl || 0
      assetMap[asset].trades++
      if (trade.result === 'Win') assetMap[asset].wins++
    })
    
    const assetPerformance = Object.entries(assetMap)
      .map(([asset, data]) => ({
        asset,
        pnl: data.pnl,
        trades: data.trades,
        winRate: (data.wins / data.trades) * 100
      }))
      .sort((a, b) => b.pnl - a.pnl)
    
    const mostProfitableAsset = assetPerformance[0]?.asset || '--'
    const leastProfitableAsset = assetPerformance[assetPerformance.length - 1]?.asset || '--'

    // Find best session
    const sessionMap: Record<string, { pnl: number; trades: number; wins: number }> = {}
    filteredTrades.forEach(trade => {
      const session = trade.session || 'Other'
      if (!sessionMap[session]) {
        sessionMap[session] = { pnl: 0, trades: 0, wins: 0 }
      }
      sessionMap[session].pnl += trade.pnl || trade.realizedPnl || 0
      sessionMap[session].trades++
      if (trade.result === 'Win') sessionMap[session].wins++
    })
    
    let bestSession = '--'
    let highestSessionPnl = -Infinity
    Object.entries(sessionMap).forEach(([session, data]) => {
      if (data.pnl > highestSessionPnl) {
        highestSessionPnl = data.pnl
        bestSession = session
      }
    })

    // Find best setup
    const setupMap: Record<string, { pnl: number; trades: number; wins: number }> = {}
    filteredTrades.forEach(trade => {
      const setup = trade.setupType || 'Other'
      if (!setupMap[setup]) {
        setupMap[setup] = { pnl: 0, trades: 0, wins: 0 }
      }
      setupMap[setup].pnl += trade.pnl || trade.realizedPnl || 0
      setupMap[setup].trades++
      if (trade.result === 'Win') setupMap[setup].wins++
    })
    
    let bestSetup = '--'
    let highestSetupWinRate = 0
    Object.entries(setupMap).forEach(([setup, data]) => {
      const winRate = (data.wins / data.trades) * 100
      if (winRate > highestSetupWinRate) {
        highestSetupWinRate = winRate
        bestSetup = setup
      }
    })

    // Daily performance trend
    const dailyMap: Record<string, { pnl: number; trades: number }> = {}
    filteredTrades.forEach(trade => {
      try {
        const date = new Date(trade.date).toISOString().slice(0, 10)
        if (!dailyMap[date]) {
          dailyMap[date] = { pnl: 0, trades: 0 }
        }
        dailyMap[date].pnl += trade.pnl || trade.realizedPnl || 0
        dailyMap[date].trades++
      } catch (e) {
        // Skip invalid dates
      }
    })
    
    const dailyPerformance = Object.entries(dailyMap)
      .map(([date, data]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        pnl: data.pnl,
        trades: data.trades
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 14)

    // Emotion performance
    const emotionPerformance = Object.entries(emotionMap)
      .map(([emotion, data]) => ({
        emotion,
        pnl: data.pnl,
        winRate: (data.wins / data.total) * 100,
        trades: data.total
      }))
      .sort((a, b) => b.pnl - a.pnl)

    // Setup performance
    const setupPerformance = Object.entries(setupMap)
      .map(([setup, data]) => ({
        setup,
        pnl: data.pnl,
        winRate: (data.wins / data.trades) * 100,
        trades: data.trades
      }))
      .sort((a, b) => b.winRate - a.winRate)

    // Generate insights
    const keyStrengths: string[] = []
    const keyWeaknesses: string[] = []
    const actionableInsights: string[] = []
    const riskAreas: string[] = []

    // Performance insights
    if (winRate >= 60) keyStrengths.push(`High win rate (${winRate.toFixed(1)}%)`)
    if (winRate < 40) keyWeaknesses.push(`Low win rate (${winRate.toFixed(1)}%)`)
    if (profitFactor >= 2) keyStrengths.push(`Strong profit factor (${profitFactor.toFixed(2)})`)
    if (profitFactor < 1) keyWeaknesses.push(`Negative profit factor (${profitFactor.toFixed(2)})`)
    if (avgWin > avgLoss * 2) keyStrengths.push(`Excellent risk/reward management`)
    if (avgWin < avgLoss) keyWeaknesses.push(`Average loss exceeds average win`)
    
    // Psychology insights
    if (disciplineRate >= 80) keyStrengths.push(`High discipline (${disciplineRate.toFixed(1)}%)`)
    if (disciplineRate < 60) keyWeaknesses.push(`Low discipline (${disciplineRate.toFixed(1)}%)`)
    if (avgEmotionScore >= 7) keyStrengths.push(`Positive emotional state (${avgEmotionScore.toFixed(1)}/10)`)
    if (avgEmotionScore < 5) keyWeaknesses.push(`Negative emotional state (${avgEmotionScore.toFixed(1)}/10)`)
    if (impulsiveEntries > 0) riskAreas.push(`${impulsiveEntries} impulsive entries`)
    if (earlyExits > 0) riskAreas.push(`${earlyExits} early exits`)
    
    // Execution insights
    if (avgRrRatio >= 2) keyStrengths.push(`Good R:R ratio (${avgRrRatio.toFixed(2)})`)
    if (bestSession !== '--') keyStrengths.push(`Strong performance in ${bestSession} session`)
    if (optimalEmotion !== '--' && optimalEmotion !== 'Unknown') actionableInsights.push(`Trade more when ${optimalEmotion.toLowerCase()}`)
    if (peakHour !== '--') actionableInsights.push(`Schedule trades around ${peakHour}`)
    if (mostProfitableAsset !== '--') actionableInsights.push(`Focus on ${mostProfitableAsset}`)
    if (leastProfitableAsset !== '--') riskAreas.push(`Avoid ${leastProfitableAsset}`)

    // Add default insights if none
    if (actionableInsights.length === 0) {
      actionableInsights.push('Review and analyze your trading patterns')
      actionableInsights.push('Focus on consistent execution of your trading plan')
    }

    return {
      // Performance Stats
      totalTrades: filteredTrades.length,
      wins: wins.length,
      losses: losses.length,
      be: be.length,
      totalPnl,
      winRate,
      profitFactor,
      avgWin,
      avgLoss,
      expectancy,
      bestTradePnl,
      worstTradePnl,
      avgTradeDuration,
      
      // Psychology Stats
      disciplinedTrades,
      disciplineRate,
      avgEmotionScore,
      emotionalVolatility,
      optimalEmotion,
      peakPerformanceHours: peakHour,
      impulsiveEntries,
      earlyEntries,
      lateEntries,
      earlyExits,
      lateExits,
      
      // Execution Stats
      avgRrRatio,
      avgRiskPercent,
      mostProfitableAsset,
      leastProfitableAsset,
      bestSession,
      bestSetup,
      totalHoursTraded: totalDuration,
      
      // Trends
      dailyPerformance,
      assetPerformance,
      emotionPerformance,
      setupPerformance,
      
      // Insights
      keyStrengths,
      keyWeaknesses,
      actionableInsights,
      riskAreas
    }
  }, [filteredTrades])

  // Bloomberg Tooltip
  const BloombergTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black border border-[#FF6B00] p-3 rounded shadow-2xl">
          <div className="text-[#FF6B00] text-xs font-bold tracking-wider mb-1">{label}</div>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex justify-between items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div 
                  className="w-2 h-2 rounded-full" 
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-gray-300">{entry.name}:</span>
              </div>
              <span className={`font-bold ${entry.value >= 0 ? 'text-[#00FF88]' : 'text-[#FF4444]'}`}>
                {typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value}
              </span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  // Bloomberg Metric Card
  const BloombergMetric = ({ title, value, change, icon, color }: any) => {
    const isPositive = typeof value === 'number' ? value >= 0 : true
    const valueColor = color || (isPositive ? theme.success : theme.danger)
    
    return (
      <div 
        className="p-4 rounded-lg transition-all duration-300 group hover:scale-[1.02]"
        style={{
          backgroundColor: theme.cardBg,
          border: `1px solid ${theme.border}`
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold tracking-wider uppercase" style={{ color: theme.textMuted }}>
            {title}
          </span>
          {icon && <div style={{ color: theme.primary }}>{icon}</div>}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight" style={{ color: valueColor }}>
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

  // Data for performance charts
  const performanceData = useMemo(() => {
    return stats.dailyPerformance.slice(-7).map((day, index) => ({
      day: day.date,
      pnl: day.pnl,
      trades: day.trades,
      cumulative: stats.dailyPerformance.slice(0, index + 1).reduce((sum, d) => sum + d.pnl, 0)
    }))
  }, [stats.dailyPerformance])

  // Top performing assets
  const topAssets = useMemo(() => {
    return stats.assetPerformance.slice(0, 5).map((asset, index) => ({
      ...asset,
      color: PIE_COLORS[index % PIE_COLORS.length]
    }))
  }, [stats.assetPerformance])

  // Top emotions by performance
  const topEmotions = useMemo(() => {
    return stats.emotionPerformance.slice(0, 5)
  }, [stats.emotionPerformance])

  // If no trades, show empty state
  if (filteredTrades.length === 0) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-8 ${darkMode ? 'bg-black' : 'bg-gray-50'}`}>
        <div className={`max-w-md text-center border p-8 rounded-lg ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'}`}>
          <BarChart3 className={`h-16 w-16 mx-auto mb-4 ${darkMode ? 'text-[#FF6B00]' : 'text-orange-600'}`} />
          <h2 className="text-2xl font-bold mb-3 tracking-tight" style={{ color: theme.text }}>
            NO TRADING DATA
          </h2>
          <p className={`mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-600'} tracking-wide`}>
            Add trades to unlock comprehensive trading dashboard
          </p>
          <div className="h-px bg-gradient-to-r from-transparent via-[#FF6B00] to-transparent my-6" />
          <div className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'} tracking-widest uppercase`}>
            BRFX TRADING DASHBOARD
          </div>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="min-h-screen transition-colors duration-300"
      style={{
        backgroundColor: theme.background,
        color: theme.text
      }}
    >
      {/* Bloomberg Header */}
      <div className="border-b" style={{ borderColor: theme.border }}>
        <div className="p-4">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div 
                  className="px-3 py-1 text-xs font-bold tracking-widest rounded"
                  style={{ backgroundColor: theme.primary, color: darkMode ? '#000' : '#FFF' }}
                >
                  BRFX TRADING DASHBOARD
                </div>
                <div className="h-6 w-px" style={{ backgroundColor: theme.border }} />
                <div className="text-sm tracking-wide" style={{ color: theme.textMuted }}>
                  COMPREHENSIVE OVERVIEW
                </div>
              </div>
              <h1 className="text-2xl font-bold tracking-tight" style={{ color: theme.text }}>
                Trading Performance & Insights Dashboard
              </h1>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Insight Level Selector */}
              <select 
                value={insightLevel}
                onChange={(e) => setInsightLevel(e.target.value as any)}
                className="px-3 py-1 text-sm rounded border focus:outline-none"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                  color: theme.text
                }}
              >
                <option value="summary">SUMMARY VIEW</option>
                <option value="detailed">DETAILED ANALYSIS</option>
                <option value="advanced">ADVANCED METRICS</option>
              </select>
              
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
                  <option value="week">LAST 7D</option>
                  <option value="month">LAST 30D</option>
                  <option value="quarter">LAST 90D</option>
                  <option value="year">LAST 365D</option>
                </select>
              </div>
              
              {/* View Selector */}
              <div className="flex gap-1">
                {(['performance', 'psychology', 'execution'] as const).map((view) => (
                  <button
                    key={view}
                    onClick={() => setActiveView(view)}
                    className={`px-3 py-2 text-xs font-bold border transition ${activeView === view ? 
                      'border-[#FF6B00] bg-[#FF6B00]/10 text-[#FF6B00]' : 
                      'border-gray-700 hover:border-gray-600'
                    }`}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: activeView === view ? '#FF6B00' : theme.border,
                      color: activeView === view ? '#FF6B00' : theme.text
                    }}
                  >
                    {view === 'performance' ? 'PERFORMANCE' : 
                     view === 'psychology' ? 'PSYCHOLOGY' : 'EXECUTION'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Overview Ticker */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-3 mb-4">
            <BloombergMetric 
              title="TOTAL P&L" 
              value={stats.totalPnl}
              icon={<DollarSign className="w-4 h-4" />}
              color={stats.totalPnl >= 0 ? theme.success : theme.danger}
            />
            <BloombergMetric 
              title="WIN RATE" 
              value={stats.winRate}
              suffix="%"
              icon={<TrendingUp className="w-4 h-4" />}
              color={stats.winRate >= 60 ? theme.success : stats.winRate >= 40 ? theme.warning : theme.danger}
            />
            <BloombergMetric 
              title="PROFIT FACTOR" 
              value={stats.profitFactor}
              icon={<BarChart3 className="w-4 h-4" />}
              color={stats.profitFactor >= 2 ? theme.success : stats.profitFactor >= 1 ? theme.warning : theme.danger}
            />
            <BloombergMetric 
              title="DISCIPLINE" 
              value={stats.disciplineRate}
              suffix="%"
              icon={<Shield className="w-4 h-4" />}
              color={stats.disciplineRate >= 80 ? theme.success : stats.disciplineRate >= 60 ? theme.warning : theme.danger}
            />
            <BloombergMetric 
              title="EMOTION SCORE" 
              value={stats.avgEmotionScore}
              icon={<Brain className="w-4 h-4" />}
              color={stats.avgEmotionScore >= 7 ? theme.success : stats.avgEmotionScore >= 5 ? theme.warning : theme.danger}
            />
            <BloombergMetric 
              title="R:R RATIO" 
              value={stats.avgRrRatio}
              icon={<Target className="w-4 h-4" />}
              color={stats.avgRrRatio >= 2 ? theme.success : stats.avgRrRatio >= 1 ? theme.warning : theme.danger}
            />
            <BloombergMetric 
              title="BEST ASSET" 
              value={stats.mostProfitableAsset.slice(0, 6)}
              icon={<Globe className="w-4 h-4" />}
              color={theme.info}
            />
            <BloombergMetric 
              title="BEST SESSION" 
              value={stats.bestSession.slice(0, 4)}
              icon={<Clock className="w-4 h-4" />}
              color={theme.warning}
            />
            <BloombergMetric 
              title="OPTIMAL EMOTION" 
              value={stats.optimalEmotion.slice(0, 4)}
              icon={<BrainCircuit className="w-4 h-4" />}
              color={theme.primary}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Performance Overview */}
        {activeView === 'performance' && (
          <div className="space-y-6">
            {/* Top Row: Performance Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Daily P&L Trend */}
              <div 
                className="rounded-lg p-6"
                style={{
                  backgroundColor: theme.cardBg,
                  border: `1px solid ${theme.border}`
                }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold mb-1 tracking-tight" style={{ color: theme.text }}>
                      7-Day Performance Trend
                    </h2>
                    <div className="text-sm" style={{ color: theme.textMuted }}>
                      Daily P&L & Cumulative
                    </div>
                  </div>
                  <div className="text-right">
                    <div 
                      className="text-2xl font-bold" 
                      style={{ color: stats.totalPnl >= 0 ? theme.success : theme.danger }}
                    >
                      ${stats.totalPnl.toFixed(2)}
                    </div>
                    <div className="text-sm" style={{ color: theme.textMuted }}>Total P&L</div>
                  </div>
                </div>
                
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={performanceData}>
                      <XAxis 
                        dataKey="day" 
                        stroke={theme.textMuted}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis 
                        stroke={theme.textMuted}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `$${value}`}
                      />
                      <Tooltip content={<BloombergTooltip />} />
                      <Area 
                        type="monotone" 
                        dataKey="cumulative" 
                        stroke={theme.success}
                        strokeWidth={2}
                        fill="url(#cumulativeGradient)"
                        fillOpacity={0.3}
                        name="Cumulative P&L"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="pnl" 
                        stroke={theme.primary}
                        strokeWidth={2}
                        fill="url(#dailyGradient)"
                        fillOpacity={0.3}
                        name="Daily P&L"
                      />
                      <defs>
                        <linearGradient id="cumulativeGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.success} stopOpacity={0.8}/>
                          <stop offset="95%" stopColor={theme.success} stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="dailyGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.primary} stopOpacity={0.8}/>
                          <stop offset="95%" stopColor={theme.primary} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                    </AreaChart>
                  </ResponsiveContainer>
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
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold mb-1 tracking-tight" style={{ color: theme.text }}>
                      Top Performing Assets
                    </h2>
                    <div className="text-sm" style={{ color: theme.textMuted }}>
                      P&L by Asset
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold" style={{ color: theme.primary }}>
                      {topAssets.length}
                    </div>
                    <div className="text-sm" style={{ color: theme.textMuted }}>Assets</div>
                  </div>
                </div>
                
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topAssets}>
                      <XAxis 
                        dataKey="asset" 
                        stroke={theme.textMuted}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis 
                        stroke={theme.textMuted}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `$${value}`}
                      />
                      <Tooltip content={<BloombergTooltip />} />
                      <Bar 
                        dataKey="pnl" 
                        name="Total P&L"
                        radius={[4, 4, 0, 0]}
                      >
                        {topAssets.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.pnl >= 0 ? theme.success : theme.danger}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Win/Loss Distribution */}
              <div 
                className="rounded-lg p-6"
                style={{
                  backgroundColor: theme.cardBg,
                  border: `1px solid ${theme.border}`
                }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold mb-1 tracking-tight" style={{ color: theme.text }}>
                      Trade Distribution
                    </h2>
                    <div className="text-sm" style={{ color: theme.textMuted }}>
                      Wins, Losses & Break Even
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold" style={{ color: theme.text }}>
                      {stats.totalTrades}
                    </div>
                    <div className="text-sm" style={{ color: theme.textMuted }}>Total Trades</div>
                  </div>
                </div>
                
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Wins', value: stats.wins, color: theme.success },
                          { name: 'Losses', value: stats.losses, color: theme.danger },
                          { name: 'Break Even', value: stats.be, color: theme.warning }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {[
                          { name: 'Wins', value: stats.wins, color: theme.success },
                          { name: 'Losses', value: stats.losses, color: theme.danger },
                          { name: 'Break Even', value: stats.be, color: theme.warning }
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number) => [value, "Trades"]}
                        contentStyle={{
                          backgroundColor: theme.cardBg,
                          border: `1px solid ${theme.primary}`,
                          borderRadius: '4px',
                          color: theme.text
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-lg font-bold text-green-500">{stats.wins}</div>
                    <div className="text-xs" style={{ color: theme.textMuted }}>Wins</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-red-500">{stats.losses}</div>
                    <div className="text-xs" style={{ color: theme.textMuted }}>Losses</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-yellow-500">{stats.be}</div>
                    <div className="text-xs" style={{ color: theme.textMuted }}>Break Even</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Performance Metrics */}
            <div 
              className="rounded-lg p-6"
              style={{
                backgroundColor: theme.cardBg,
                border: `1px solid ${theme.border}`
              }}
            >
              <div className="flex items-center gap-3 mb-6">
                <Activity className="w-5 h-5" style={{ color: theme.primary }} />
                <h2 className="text-lg font-bold tracking-tight" style={{ color: theme.text }}>
                  Key Performance Metrics
                </h2>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded" style={{ backgroundColor: theme.cardBgLight }}>
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUpIcon className="w-4 h-4" style={{ color: theme.success }} />
                    <span className="text-sm font-bold" style={{ color: theme.text }}>Average Win</span>
                  </div>
                  <div className="text-2xl font-bold text-green-500">${stats.avgWin.toFixed(2)}</div>
                  <div className="text-xs mt-1" style={{ color: theme.textMuted }}>Per winning trade</div>
                </div>
                
                <div className="p-4 rounded" style={{ backgroundColor: theme.cardBgLight }}>
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingDownIcon className="w-4 h-4" style={{ color: theme.danger }} />
                    <span className="text-sm font-bold" style={{ color: theme.text }}>Average Loss</span>
                  </div>
                  <div className="text-2xl font-bold text-red-500">${stats.avgLoss.toFixed(2)}</div>
                  <div className="text-xs mt-1" style={{ color: theme.textMuted }}>Per losing trade</div>
                </div>
                
                <div className="p-4 rounded" style={{ backgroundColor: theme.cardBgLight }}>
                  <div className="flex items-center gap-2 mb-2">
                    <TargetIcon className="w-4 h-4" style={{ color: theme.info }} />
                    <span className="text-sm font-bold" style={{ color: theme.text }}>Expectancy</span>
                  </div>
                  <div className={`text-2xl font-bold ${stats.expectancy >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    ${stats.expectancy.toFixed(2)}
                  </div>
                  <div className="text-xs mt-1" style={{ color: theme.textMuted }}>Expected P&L per trade</div>
                </div>
                
                <div className="p-4 rounded" style={{ backgroundColor: theme.cardBgLight }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4" style={{ color: theme.warning }} />
                    <span className="text-sm font-bold" style={{ color: theme.text }}>Avg Duration</span>
                  </div>
                  <div className="text-2xl font-bold" style={{ color: theme.warning }}>
                    {stats.avgTradeDuration.toFixed(1)}h
                  </div>
                  <div className="text-xs mt-1" style={{ color: theme.textMuted }}>Per trade</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Psychology Overview */}
        {activeView === 'psychology' && (
          <div className="space-y-6">
            {/* Psychology Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Emotion Performance */}
              <div 
                className="rounded-lg p-6"
                style={{
                  backgroundColor: theme.cardBg,
                  border: `1px solid ${theme.border}`
                }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold mb-1 tracking-tight" style={{ color: theme.text }}>
                      Emotion vs Performance
                    </h2>
                    <div className="text-sm" style={{ color: theme.textMuted }}>
                      Win Rate by Emotional State
                    </div>
                  </div>
                  <div className="text-right">
                    <div 
                      className="text-2xl font-bold" 
                      style={{ color: stats.avgEmotionScore >= 7 ? theme.success : theme.warning }}
                    >
                      {stats.avgEmotionScore.toFixed(1)}/10
                    </div>
                    <div className="text-sm" style={{ color: theme.textMuted }}>Avg Emotion Score</div>
                  </div>
                </div>
                
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topEmotions}>
                      <XAxis 
                        dataKey="emotion" 
                        stroke={theme.textMuted}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis 
                        stroke={theme.textMuted}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value}%`}
                      />
                      <Tooltip content={<BloombergTooltip />} />
                      <Bar 
                        dataKey="winRate" 
                        name="Win Rate %"
                        radius={[4, 4, 0, 0]}
                      >
                        {topEmotions.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.winRate >= 60 ? theme.success : entry.winRate >= 40 ? theme.warning : theme.danger}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Discipline Analysis */}
              <div 
                className="rounded-lg p-6"
                style={{
                  backgroundColor: theme.cardBg,
                  border: `1px solid ${theme.border}`
                }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold mb-1 tracking-tight" style={{ color: theme.text }}>
                      Discipline Analysis
                    </h2>
                    <div className="text-sm" style={{ color: theme.textMuted }}>
                      Trading Plan Adherence & Errors
                    </div>
                  </div>
                  <div className="text-right">
                    <div 
                      className="text-2xl font-bold" 
                      style={{ color: stats.disciplineRate >= 80 ? theme.success : stats.disciplineRate >= 60 ? theme.warning : theme.danger }}
                    >
                      {stats.disciplineRate.toFixed(1)}%
                    </div>
                    <div className="text-sm" style={{ color: theme.textMuted }}>Discipline Rate</div>
                  </div>
                </div>
                
                <div className="h-80 space-y-4">
                  {/* Discipline Progress */}
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span style={{ color: theme.text }}>Discipline Progress</span>
                      <span className="font-bold">{stats.disciplinedTrades}/{stats.totalTrades}</span>
                    </div>
                    <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: `${theme.border}40` }}>
                      <div 
                        className="h-full rounded-full"
                        style={{ 
                          width: `${stats.disciplineRate}%`,
                          backgroundColor: stats.disciplineRate >= 80 ? theme.success : stats.disciplineRate >= 60 ? theme.warning : theme.danger
                        }}
                      />
                    </div>
                  </div>

                  {/* Error Categories */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-red-500" />
                          <span style={{ color: theme.text }}>Impulsive Entries</span>
                        </div>
                        <span className="font-bold text-red-500">{stats.impulsiveEntries}</span>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ color: theme.warning }} />
                          <span style={{ color: theme.text }}>Timing Errors</span>
                        </div>
                        <span className="font-bold" style={{ color: theme.warning }}>
                          {stats.earlyEntries + stats.lateEntries}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ color: theme.info }} />
                          <span style={{ color: theme.text }}>Exit Errors</span>
                        </div>
                        <span className="font-bold" style={{ color: theme.info }}>
                          {stats.earlyExits + stats.lateExits}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Psychology Insights */}
                  <div className="mt-6 p-4 rounded" style={{ backgroundColor: `${theme.primary}20`, border: `1px solid ${theme.primary}40` }}>
                    <div className="flex items-center gap-2 mb-2">
                      <BrainIcon2 className="w-4 h-4" style={{ color: theme.primary }} />
                      <span className="font-bold" style={{ color: theme.primary }}>Psychology Insights</span>
                    </div>
                    <ul className="text-sm space-y-1" style={{ color: theme.textMuted }}>
                      <li>• Optimal emotion: {stats.optimalEmotion}</li>
                      <li>• Peak performance: {stats.peakPerformanceHours}</li>
                      <li>• Emotional volatility: {stats.emotionalVolatility.toFixed(1)}</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Psychology Action Items */}
            <div 
              className="rounded-lg p-6"
              style={{
                backgroundColor: theme.cardBg,
                border: `1px solid ${theme.border}`
              }}
            >
              <div className="flex items-center gap-3 mb-6">
                <TargetIcon2 className="w-5 h-5" style={{ color: theme.primary }} />
                <h2 className="text-lg font-bold tracking-tight" style={{ color: theme.text }}>
                  Psychology Action Plan
                </h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded" style={{ backgroundColor: `${theme.success}20`, border: `1px solid ${theme.success}40` }}>
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-4 h-4" style={{ color: theme.success }} />
                    <span className="font-bold text-green-500">Strengths</span>
                  </div>
                  <ul className="text-sm space-y-1" style={{ color: theme.textMuted }}>
                    {stats.keyStrengths.slice(0, 3).map((strength, index) => (
                      <li key={index}>• {strength}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="p-4 rounded" style={{ backgroundColor: `${theme.danger}20`, border: `1px solid ${theme.danger}40` }}>
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="w-4 h-4" style={{ color: theme.danger }} />
                    <span className="font-bold text-red-500">Weaknesses</span>
                  </div>
                  <ul className="text-sm space-y-1" style={{ color: theme.textMuted }}>
                    {stats.keyWeaknesses.slice(0, 3).map((weakness, index) => (
                      <li key={index}>• {weakness}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="p-4 rounded" style={{ backgroundColor: `${theme.info}20`, border: `1px solid ${theme.info}40` }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4" style={{ color: theme.info }} />
                    <span className="font-bold text-blue-500">Action Items</span>
                  </div>
                  <ul className="text-sm space-y-1" style={{ color: theme.textMuted }}>
                    {stats.actionableInsights.slice(0, 3).map((insight, index) => (
                      <li key={index}>• {insight}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="p-4 rounded" style={{ backgroundColor: `${theme.warning}20`, border: `1px solid ${theme.warning}40` }}>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4" style={{ color: theme.warning }} />
                    <span className="font-bold" style={{ color: theme.warning }}>Risk Areas</span>
                  </div>
                  <ul className="text-sm space-y-1" style={{ color: theme.textMuted }}>
                    {stats.riskAreas.slice(0, 3).map((risk, index) => (
                      <li key={index}>• {risk}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Execution Overview */}
        {activeView === 'execution' && (
          <div className="space-y-6">
            {/* Execution Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Risk Management */}
              <div 
                className="rounded-lg p-6"
                style={{
                  backgroundColor: theme.cardBg,
                  border: `1px solid ${theme.border}`
                }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold mb-1 tracking-tight" style={{ color: theme.text }}>
                      Risk Management
                    </h2>
                    <div className="text-sm" style={{ color: theme.textMuted }}>
                      Position Sizing & Risk Parameters
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold" style={{ color: theme.info }}>
                      {stats.avgRiskPercent.toFixed(1)}%
                    </div>
                    <div className="text-sm" style={{ color: theme.textMuted }}>Avg Risk</div>
                  </div>
                </div>
                
                <div className="h-64 space-y-6">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span style={{ color: theme.text }}>Average R:R Ratio</span>
                      <span className={`font-bold ${stats.avgRrRatio >= 2 ? 'text-green-500' : stats.avgRrRatio >= 1 ? 'text-yellow-500' : 'text-red-500'}`}>
                        {stats.avgRrRatio.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: `${theme.border}40` }}>
                      <div 
                        className="h-full rounded-full"
                        style={{ 
                          width: `${Math.min(100, stats.avgRrRatio * 25)}%`,
                          backgroundColor: stats.avgRrRatio >= 2 ? theme.success : stats.avgRrRatio >= 1 ? theme.warning : theme.danger
                        }}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span style={{ color: theme.text }}>Risk Consistency</span>
                      <span className={`font-bold ${stats.avgRiskPercent <= 2 ? 'text-green-500' : stats.avgRiskPercent <= 5 ? 'text-yellow-500' : 'text-red-500'}`}>
                        {stats.avgRiskPercent.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: `${theme.border}40` }}>
                      <div 
                        className="h-full rounded-full"
                        style={{ 
                          width: `${Math.min(100, stats.avgRiskPercent * 10)}%`,
                          backgroundColor: stats.avgRiskPercent <= 2 ? theme.success : stats.avgRiskPercent <= 5 ? theme.warning : theme.danger
                        }}
                      />
                    </div>
                  </div>
                  
                  <div className="mt-6 p-4 rounded" style={{ backgroundColor: theme.cardBgLight }}>
                    <div className="text-sm font-bold mb-2" style={{ color: theme.text }}>Risk Recommendations</div>
                    <ul className="text-xs space-y-1" style={{ color: theme.textMuted }}>
                      <li>• Maintain R:R ratio above 1.5</li>
                      <li>• Keep risk per trade under 2%</li>
                      <li>• Use consistent position sizing</li>
                      <li>• Review stop loss placement</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Best & Worst */}
              <div 
                className="rounded-lg p-6"
                style={{
                  backgroundColor: theme.cardBg,
                  border: `1px solid ${theme.border}`
                }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold mb-1 tracking-tight" style={{ color: theme.text }}>
                      Performance Extremes
                    </h2>
                    <div className="text-sm" style={{ color: theme.textMuted }}>
                      Best & Worst Performers
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold" style={{ color: theme.primary }}>
                      {stats.bestTradePnl >= 0 ? '+' : ''}${Math.abs(stats.bestTradePnl).toFixed(2)}
                    </div>
                    <div className="text-sm" style={{ color: theme.textMuted }}>Best Trade</div>
                  </div>
                </div>
                
                <div className="h-64 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded text-center" style={{ backgroundColor: `${theme.success}20` }}>
                      <div className="text-lg font-bold text-green-500">${stats.bestTradePnl.toFixed(2)}</div>
                      <div className="text-xs" style={{ color: theme.textMuted }}>Best Trade P&L</div>
                    </div>
                    <div className="p-3 rounded text-center" style={{ backgroundColor: `${theme.danger}20` }}>
                      <div className="text-lg font-bold text-red-500">${stats.worstTradePnl.toFixed(2)}</div>
                      <div className="text-xs" style={{ color: theme.textMuted }}>Worst Trade P&L</div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-bold mb-2" style={{ color: theme.text }}>Asset Performance</div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: theme.textMuted }}>Best Asset:</span>
                        <span className="font-bold text-green-500">{stats.mostProfitableAsset}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: theme.textMuted }}>Worst Asset:</span>
                        <span className="font-bold text-red-500">{stats.leastProfitableAsset}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-bold mb-2" style={{ color: theme.text }}>Setup Performance</div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: theme.textMuted }}>Best Setup:</span>
                        <span className="font-bold" style={{ color: theme.primary }}>{stats.bestSetup}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: theme.textMuted }}>Best Session:</span>
                        <span className="font-bold" style={{ color: theme.warning }}>{stats.bestSession}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Execution Efficiency */}
              <div 
                className="rounded-lg p-6"
                style={{
                  backgroundColor: theme.cardBg,
                  border: `1px solid ${theme.border}`
                }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold mb-1 tracking-tight" style={{ color: theme.text }}>
                      Execution Efficiency
                    </h2>
                    <div className="text-sm" style={{ color: theme.textMuted }}>
                      Time & Resource Management
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold" style={{ color: theme.warning }}>
                      {stats.totalHoursTraded.toFixed(1)}h
                    </div>
                    <div className="text-sm" style={{ color: theme.textMuted }}>Total Hours</div>
                  </div>
                </div>
                
                <div className="h-64 space-y-6">
                  <div>
                    <div className="text-sm font-bold mb-2" style={{ color: theme.text }}>Time Efficiency</div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: theme.textMuted }}>Avg Trade Duration:</span>
                        <span className="font-bold" style={{ color: theme.warning }}>{stats.avgTradeDuration.toFixed(1)}h</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: theme.textMuted }}>Peak Performance:</span>
                        <span className="font-bold" style={{ color: theme.info }}>{stats.peakPerformanceHours}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-bold mb-2" style={{ color: theme.text }}>Efficiency Metrics</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2 rounded text-center" style={{ backgroundColor: theme.cardBgLight }}>
                        <div className="text-sm font-bold" style={{ color: theme.text }}>
                          ${(stats.totalPnl / Math.max(1, stats.totalHoursTraded)).toFixed(2)}
                        </div>
                        <div className="text-xs" style={{ color: theme.textMuted }}>P&L per Hour</div>
                      </div>
                      <div className="p-2 rounded text-center" style={{ backgroundColor: theme.cardBgLight }}>
                        <div className="text-sm font-bold" style={{ color: theme.text }}>
                          {stats.totalTrades > 0 ? (stats.totalHoursTraded / stats.totalTrades).toFixed(1) : 0}h
                        </div>
                        <div className="text-xs" style={{ color: theme.textMuted }}>Hours per Trade</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-3 rounded" style={{ backgroundColor: `${theme.info}20`, border: `1px solid ${theme.info}40` }}>
                    <div className="text-xs font-bold mb-1" style={{ color: theme.info }}>Efficiency Tips</div>
                    <div className="text-xs" style={{ color: theme.textMuted }}>
                      • Focus on quality setups, not quantity
                      • Trade during peak performance hours
                      • Review and optimize trade duration
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Execution Insights */}
            <div 
              className="rounded-lg p-6"
              style={{
                backgroundColor: theme.cardBg,
                border: `1px solid ${theme.border}`
              }}
            >
              <div className="flex items-center gap-3 mb-6">
                <Compass className="w-5 h-5" style={{ color: theme.primary }} />
                <h2 className="text-lg font-bold tracking-tight" style={{ color: theme.text }}>
                  Execution Strategy Insights
                </h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded" style={{ backgroundColor: theme.cardBgLight }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Navigation className="w-4 h-4" style={{ color: theme.success }} />
                    <span className="font-bold text-green-500">Go-To Strategy</span>
                  </div>
                  <div className="text-sm" style={{ color: theme.text }}>
                    {stats.bestSetup !== '--' ? `Focus on ${stats.bestSetup}` : 'Develop consistent strategy'}
                  </div>
                </div>
                
                <div className="p-4 rounded" style={{ backgroundColor: theme.cardBgLight }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Watch className="w-4 h-4" style={{ color: theme.warning }} />
                    <span className="font-bold" style={{ color: theme.warning }}>Optimal Timing</span>
                  </div>
                  <div className="text-sm" style={{ color: theme.text }}>
                    {stats.bestSession !== '--' ? `Trade during ${stats.bestSession} session` : 'Identify peak performance times'}
                  </div>
                </div>
                
                <div className="p-4 rounded" style={{ backgroundColor: theme.cardBgLight }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Thermometer className="w-4 h-4" style={{ color: theme.danger }} />
                    <span className="font-bold text-red-500">Risk Management</span>
                  </div>
                  <div className="text-sm" style={{ color: theme.text }}>
                    Maintain {stats.avgRiskPercent.toFixed(1)}% risk per trade
                  </div>
                </div>
                
                <div className="p-4 rounded" style={{ backgroundColor: theme.cardBgLight }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Battery className="w-4 h-4" style={{ color: theme.info }} />
                    <span className="font-bold text-blue-500">Resource Allocation</span>
                  </div>
                  <div className="text-sm" style={{ color: theme.text }}>
                    Focus on {stats.mostProfitableAsset !== '--' ? stats.mostProfitableAsset : 'high-probability setups'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dashboard Summary */}
      <div className="mt-8 pt-6 border-t" style={{ borderColor: theme.border }}>
        <div className="flex justify-between items-center text-sm" style={{ color: theme.textMuted }}>
          <div className="flex items-center gap-4">
            <span>BRFX Trading Dashboard v2.0</span>
            <div className="h-4 w-px" style={{ backgroundColor: theme.border }} />
            <span>Bloomberg Professional Edition</span>
            <div className="h-4 w-px" style={{ backgroundColor: theme.border }} />
            <span>{insightLevel.toUpperCase()} VIEW</span>
          </div>
          <div className="text-right">
            <div>{new Date().toLocaleDateString('en-US', { 
              weekday: 'short', 
              year: 'numeric', 
              month: 'short', 
              day: 'numeric' 
            })}</div>
            <div className="text-xs mt-1" style={{ color: theme.textMuted }}>
              {stats.totalTrades} trades • ${stats.totalPnl.toFixed(2)} P&L • {stats.winRate.toFixed(1)}% Win Rate
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}