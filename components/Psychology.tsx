import { useState, useMemo } from "react"
import { Brain, TrendingUp, TrendingDown, PieChart, BarChart3, Clock, Calendar, Filter, AlertCircle, CheckCircle, X } from 'lucide-react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area
} from 'recharts'

interface PsychologyProps {
  trades: any[]
  darkMode: boolean
}

export default function Psychology({ trades = [], darkMode }: PsychologyProps) {
  const [timeRange, setTimeRange] = useState<'all' | 'week' | 'month' | 'quarter'>('all')
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null)
  const [showDisciplineOnly, setShowDisciplineOnly] = useState(false)

  // Filter trades by time range
  const filteredTrades = useMemo(() => {
    if (!trades || trades.length === 0) return []
    
    let filtered = [...trades]
    
    if (timeRange !== 'all') {
      const now = new Date()
      let cutoffDate = new Date()
      
      switch (timeRange) {
        case 'week':
          cutoffDate.setDate(now.getDate() - 7)
          break
        case 'month':
          cutoffDate.setMonth(now.getMonth() - 1)
          break
        case 'quarter':
          cutoffDate.setMonth(now.getMonth() - 3)
          break
      }
      
      filtered = filtered.filter(trade => new Date(trade.date) >= cutoffDate)
    }
    
    if (showDisciplineOnly) {
      filtered = filtered.filter(trade => !trade.followedPlan || trade.impulsiveEntry || trade.earlyExit)
    }
    
    if (selectedEmotion) {
      filtered = filtered.filter(trade => trade.emotion === selectedEmotion)
    }
    
    return filtered
  }, [trades, timeRange, selectedEmotion, showDisciplineOnly])

  // Calculate psychology stats
  const stats = useMemo(() => {
    if (filteredTrades.length === 0) {
      return {
        total: 0,
        disciplinedTrades: 0,
        impulsiveEntries: 0,
        earlyExits: 0,
        disciplineRate: 0,
        avgEmotionScore: 0,
        emotionalVolatility: 0,
        bestEmotion: 'None',
        worstEmotion: 'None'
      }
    }

    const emotionScores: Record<string, number> = {
      'Confident': 10,
      'Calm': 9,
      'Patient': 8,
      'Anxious': 4,
      'Fearful': 3,
      'Greedy': 5,
      'Reckless': 2
    }

    const emotionCounts: Record<string, number> = {}
    let totalScore = 0
    let disciplinedCount = 0
    let impulsiveCount = 0
    let earlyExitCount = 0

    filteredTrades.forEach(trade => {
      // Count emotions
      const emotion = trade.emotion || 'Unknown'
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1
      
      // Calculate scores
      const score = emotionScores[emotion] || 5
      totalScore += score
      
      // Discipline stats
      if (trade.followedPlan) disciplinedCount++
      if (trade.impulsiveEntry) impulsiveCount++
      if (trade.earlyExit) earlyExitCount++
    })

    // Find most and least common emotions
    const emotions = Object.entries(emotionCounts)
    const sortedEmotions = emotions.sort((a, b) => b[1] - a[1])
    const bestEmotion = sortedEmotions.length > 0 ? sortedEmotions[0][0] : 'None'
    const worstEmotion = sortedEmotions.length > 0 ? sortedEmotions[sortedEmotions.length - 1][0] : 'None'

    // Calculate emotional volatility (standard deviation of emotion scores)
    const avgScore = totalScore / filteredTrades.length
    let variance = 0
    filteredTrades.forEach(trade => {
      const emotion = trade.emotion || 'Unknown'
      const score = emotionScores[emotion] || 5
      variance += Math.pow(score - avgScore, 2)
    })
    const emotionalVolatility = Math.sqrt(variance / filteredTrades.length)

    return {
      total: filteredTrades.length,
      disciplinedTrades: disciplinedCount,
      impulsiveEntries: impulsiveCount,
      earlyExits: earlyExitCount,
      disciplineRate: (disciplinedCount / filteredTrades.length * 100),
      avgEmotionScore: avgScore,
      emotionalVolatility: emotionalVolatility,
      bestEmotion,
      worstEmotion
    }
  }, [filteredTrades])

  // Data for emotion distribution chart
  const emotionData = useMemo(() => {
    const emotionCounts: Record<string, number> = {}
    
    filteredTrades.forEach(trade => {
      const emotion = trade.emotion || 'Unknown'
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1
    })

    const colors: Record<string, string> = {
      'Confident': '#10B981', // Green
      'Calm': '#3B82F6',     // Blue
      'Patient': '#8B5CF6',  // Purple
      'Anxious': '#F59E0B',  // Yellow
      'Fearful': '#EF4444',  // Red
      'Greedy': '#F97316',   // Orange
      'Reckless': '#EC4899', // Pink
      'Unknown': '#6B7280'   // Gray
    }

    return Object.entries(emotionCounts).map(([name, value]) => ({
      name,
      value,
      color: colors[name] || '#6B7280'
    }))
  }, [filteredTrades])

  // Data for discipline over time
  const disciplineOverTimeData = useMemo(() => {
    if (filteredTrades.length === 0) return []
    
    // Group by week
    const weeklyData: Record<string, { disciplined: number, total: number }> = {}
    
    filteredTrades.forEach(trade => {
      const date = new Date(trade.date)
      const week = `${date.getFullYear()}-W${Math.floor(date.getDate() / 7) + 1}`
      
      if (!weeklyData[week]) {
        weeklyData[week] = { disciplined: 0, total: 0 }
      }
      
      weeklyData[week].total++
      if (trade.followedPlan) {
        weeklyData[week].disciplined++
      }
    })
    
    return Object.entries(weeklyData).map(([week, data]) => ({
      week,
      disciplineRate: (data.disciplined / data.total) * 100,
      trades: data.total
    })).slice(-8) // Last 8 weeks
  }, [filteredTrades])

  // Data for emotion-performance correlation
  const emotionPerformanceData = useMemo(() => {
    const emotionPerformance: Record<string, { totalPnl: number, count: number, avgPnl: number }> = {}
    
    filteredTrades.forEach(trade => {
      const emotion = trade.emotion || 'Unknown'
      const pnl = trade.pnl || trade.realizedPnl || 0
      
      if (!emotionPerformance[emotion]) {
        emotionPerformance[emotion] = { totalPnl: 0, count: 0, avgPnl: 0 }
      }
      
      emotionPerformance[emotion].totalPnl += pnl
      emotionPerformance[emotion].count++
    })
    
    // Calculate averages
    Object.keys(emotionPerformance).forEach(emotion => {
      emotionPerformance[emotion].avgPnl = 
        emotionPerformance[emotion].totalPnl / emotionPerformance[emotion].count
    })
    
    return Object.entries(emotionPerformance).map(([emotion, data]) => ({
      emotion,
      avgPnl: data.avgPnl,
      count: data.count,
      totalPnl: data.totalPnl
    })).sort((a, b) => b.avgPnl - a.avgPnl)
  }, [filteredTrades])

  // Data for radar chart (emotional profile)
  const radarData = useMemo(() => {
    const emotionScores: Record<string, number> = {
      'Confidence': 0,
      'Calmness': 0,
      'Patience': 0,
      'Anxiety': 0,
      'Fear': 0,
      'Greed': 0,
      'Recklessness': 0
    }
    
    filteredTrades.forEach(trade => {
      const emotion = trade.emotion
      if (!emotion) return
      
      // Map trade emotions to radar dimensions
      switch(emotion) {
        case 'Confident':
          emotionScores.Confidence += 1
          break
        case 'Calm':
          emotionScores.Calmness += 1
          break
        case 'Patient':
          emotionScores.Patience += 1
          break
        case 'Anxious':
          emotionScores.Anxiety += 1
          break
        case 'Fearful':
          emotionScores.Fear += 1
          break
        case 'Greedy':
          emotionScores.Greed += 1
          break
        case 'Reckless':
          emotionScores.Recklessness += 1
          break
      }
    })
    
    // Normalize scores
    const maxScore = Math.max(...Object.values(emotionScores), 1)
    return Object.entries(emotionScores).map(([emotion, score]) => ({
      emotion,
      score: (score / maxScore) * 100,
      fullMark: 100
    }))
  }, [filteredTrades])

  // Common mistakes data
  const mistakesData = useMemo(() => {
    let impulsive = 0
    let earlyExit = 0
    let noPlan = 0
    
    filteredTrades.forEach(trade => {
      if (trade.impulsiveEntry) impulsive++
      if (trade.earlyExit) earlyExit++
      if (!trade.followedPlan) noPlan++
    })
    
    return [
      { name: 'Impulsive Entries', value: impulsive, color: '#EF4444' },
      { name: 'Early Exits', value: earlyExit, color: '#F59E0B' },
      { name: 'Plan Deviations', value: noPlan, color: '#8B5CF6' }
    ].filter(item => item.value > 0)
  }, [filteredTrades])

  const emotionColors: Record<string, string> = {
    'Confident': '#10B981',
    'Calm': '#3B82F6',
    'Patient': '#8B5CF6',
    'Anxious': '#F59E0B',
    'Fearful': '#EF4444',
    'Greedy': '#F97316',
    'Reckless': '#EC4899',
    'Unknown': '#6B7280'
  }

  return (
    <div className={`${darkMode ? 'bg-black text-gray-200' : 'bg-white text-gray-800'} font-mono min-h-screen`}>
      {/* Header */}
      <div className={`flex items-center justify-between px-4 py-3 border-b ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <div className={`px-2 py-1 text-xs font-bold ${darkMode ? 'bg-orange-500 text-black' : 'bg-orange-100 text-orange-800'}`}>
            PSYCHOLOGY ANALYTICS
          </div>
          <h1 className="text-lg font-bold">Trader Psychology</h1>
          <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} ml-2`}>
            {stats.total} trades analyzed
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={`flex items-center gap-3 px-4 py-2 border-b ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'}`}>
        <div className="flex items-center gap-2">
          <Filter className={`h-3 w-3 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
          <span className="text-xs uppercase text-gray-500">FILTERS:</span>
        </div>
        
        <div className="flex gap-2">
          {['all', 'week', 'month', 'quarter'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range as any)}
              className={`px-2 py-1 text-xs uppercase ${timeRange === range ? 
                darkMode ? 'bg-orange-500 text-black' : 'bg-orange-100 text-orange-800' : 
                darkMode ? 'bg-gray-800 text-gray-400 hover:text-white' : 'bg-gray-200 text-gray-600 hover:text-gray-900'
              }`}
            >
              {range === 'all' ? 'ALL TIME' : range.toUpperCase()}
            </button>
          ))}
        </div>
        
        <button
          onClick={() => setShowDisciplineOnly(!showDisciplineOnly)}
          className={`px-2 py-1 text-xs uppercase ${showDisciplineOnly ? 
            darkMode ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-red-100 text-red-700 border border-red-300' : 
            darkMode ? 'bg-gray-800 text-gray-400 hover:text-white' : 'bg-gray-200 text-gray-600 hover:text-gray-900'
          }`}
        >
          {showDisciplineOnly ? 'SHOWING MISTAKES' : 'SHOW ALL'}
        </button>
        
        {selectedEmotion && (
          <button
            onClick={() => setSelectedEmotion(null)}
            className={`px-2 py-1 text-xs uppercase ${darkMode ? 'bg-gray-800 text-gray-400 hover:text-white' : 'bg-gray-200 text-gray-600 hover:text-gray-900'} flex items-center gap-1`}
          >
            <X className="h-3 w-3" />
            CLEAR EMOTION
          </button>
        )}
      </div>

      {/* Quick Stats */}
      <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 px-4 py-3 border-b ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="text-center">
          <div className={`text-lg font-bold ${stats.disciplineRate >= 80 ? 'text-green-500' : stats.disciplineRate >= 60 ? 'text-yellow-500' : 'text-red-500'}`}>
            {stats.disciplineRate.toFixed(1)}%
          </div>
          <div className="text-xs text-gray-500 uppercase">Discipline Rate</div>
        </div>
        <div className="text-center">
          <div className={`text-lg font-bold ${stats.avgEmotionScore >= 7 ? 'text-green-500' : stats.avgEmotionScore >= 5 ? 'text-yellow-500' : 'text-red-500'}`}>
            {stats.avgEmotionScore.toFixed(1)}
          </div>
          <div className="text-xs text-gray-500 uppercase">Avg Emotion Score</div>
        </div>
        <div className="text-center">
          <div className={`text-lg font-bold ${stats.emotionalVolatility <= 2 ? 'text-green-500' : stats.emotionalVolatility <= 3 ? 'text-yellow-500' : 'text-red-500'}`}>
            {stats.emotionalVolatility.toFixed(1)}
          </div>
          <div className="text-xs text-gray-500 uppercase">Emotion Volatility</div>
        </div>
        <div className="text-center">
          <div className={`text-lg font-bold ${stats.bestEmotion === 'Confident' || stats.bestEmotion === 'Calm' ? 'text-green-500' : 
            stats.bestEmotion === 'Patient' ? 'text-blue-500' : 'text-yellow-500'}`}>
            {stats.bestEmotion}
          </div>
          <div className="text-xs text-gray-500 uppercase">Dominant Emotion</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4">
        {/* Chart 1: Emotion Distribution */}
        <div className={`border ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'} p-4`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <PieChart className={`h-4 w-4 ${darkMode ? 'text-orange-500' : 'text-orange-600'}`} />
              <h3 className="text-sm font-bold uppercase">Emotion Distribution</h3>
            </div>
            <div className="text-xs text-gray-500">
              {filteredTrades.length} trades
            </div>
          </div>
          
          {emotionData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={emotionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {emotionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                      borderColor: darkMode ? '#374151' : '#d1d5db',
                      color: darkMode ? '#ffffff' : '#000000'
                    }}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
              No emotion data available
            </div>
          )}
          
          {/* Emotion buttons */}
          <div className="flex flex-wrap gap-2 mt-4">
            {Object.entries(emotionColors).map(([emotion, color]) => {
              const count = emotionData.find(d => d.name === emotion)?.value || 0
              if (count === 0) return null
              
              return (
                <button
                  key={emotion}
                  onClick={() => setSelectedEmotion(selectedEmotion === emotion ? null : emotion)}
                  className={`px-2 py-1 text-xs flex items-center gap-1 ${selectedEmotion === emotion ? 
                    darkMode ? 'bg-gray-800' : 'bg-gray-200' : 
                    ''
                  }`}
                >
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></div>
                  {emotion}: {count}
                </button>
              )
            })}
          </div>
        </div>

        {/* Chart 2: Discipline Over Time */}
        <div className={`border ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'} p-4`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className={`h-4 w-4 ${darkMode ? 'text-orange-500' : 'text-orange-600'}`} />
              <h3 className="text-sm font-bold uppercase">Discipline Over Time</h3>
            </div>
            <div className="text-xs text-gray-500">
              Weekly trend
            </div>
          </div>
          
          {disciplineOverTimeData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={disciplineOverTimeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
                  <XAxis 
                    dataKey="week" 
                    stroke={darkMode ? '#9ca3af' : '#6b7280'}
                    fontSize={10}
                  />
                  <YAxis 
                    stroke={darkMode ? '#9ca3af' : '#6b7280'}
                    fontSize={10}
                    label={{ 
                      value: 'Discipline %', 
                      angle: -90, 
                      position: 'insideLeft',
                      style: { fill: darkMode ? '#9ca3af' : '#6b7280' }
                    }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                      borderColor: darkMode ? '#374151' : '#d1d5db',
                      color: darkMode ? '#ffffff' : '#000000'
                    }}
                    formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Discipline Rate']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="disciplineRate" 
                    stroke="#10B981" 
                    fill="#10B981" 
                    fillOpacity={0.3}
                    name="Discipline Rate"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
              No discipline data available
            </div>
          )}
        </div>

        {/* Chart 3: Emotion vs Performance */}
        <div className={`border ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'} p-4`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className={`h-4 w-4 ${darkMode ? 'text-orange-500' : 'text-orange-600'}`} />
              <h3 className="text-sm font-bold uppercase">Emotion vs Performance</h3>
            </div>
            <div className="text-xs text-gray-500">
              Avg P&L by emotion
            </div>
          </div>
          
          {emotionPerformanceData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={emotionPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
                  <XAxis 
                    dataKey="emotion" 
                    stroke={darkMode ? '#9ca3af' : '#6b7280'}
                    fontSize={10}
                    angle={-45}
                    textAnchor="end"
                    height={40}
                  />
                  <YAxis 
                    stroke={darkMode ? '#9ca3af' : '#6b7280'}
                    fontSize={10}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                      borderColor: darkMode ? '#374151' : '#d1d5db',
                      color: darkMode ? '#ffffff' : '#000000'
                    }}
                    formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Avg P&L']}
                  />
                  <Bar 
                    dataKey="avgPnl" 
                    name="Average P&L"
                    fill={(data: any) => data.avgPnl >= 0 ? '#10B981' : '#EF4444'}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
              No performance data available
            </div>
          )}
        </div>

        {/* Chart 4: Emotional Profile Radar */}
        <div className={`border ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'} p-4`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Brain className={`h-4 w-4 ${darkMode ? 'text-orange-500' : 'text-orange-600'}`} />
              <h3 className="text-sm font-bold uppercase">Emotional Profile</h3>
            </div>
            <div className="text-xs text-gray-500">
              Psychological strengths
            </div>
          </div>
          
          {radarData.length > 0 && radarData.some(d => d.score > 0) ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke={darkMode ? '#374151' : '#e5e7eb'} />
                  <PolarAngleAxis 
                    dataKey="emotion" 
                    stroke={darkMode ? '#9ca3af' : '#6b7280'}
                    fontSize={10}
                  />
                  <PolarRadiusAxis 
                    angle={30} 
                    domain={[0, 100]}
                    stroke={darkMode ? '#9ca3af' : '#6b7280'}
                  />
                  <Radar
                    name="Emotional Strength"
                    dataKey="score"
                    stroke="#8B5CF6"
                    fill="#8B5CF6"
                    fillOpacity={0.3}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                      borderColor: darkMode ? '#374151' : '#d1d5db',
                      color: darkMode ? '#ffffff' : '#000000'
                    }}
                    formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Strength']}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
              No emotional profile data
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Common Mistakes & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4">
        {/* Common Mistakes */}
        <div className={`border ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'} p-4`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertCircle className={`h-4 w-4 text-red-500`} />
              <h3 className="text-sm font-bold uppercase">Common Mistakes</h3>
            </div>
            <div className="text-xs text-gray-500">
              Areas for improvement
            </div>
          </div>
          
          {mistakesData.length > 0 ? (
            <div className="space-y-3">
              {mistakesData.map((mistake, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: mistake.color }}
                    ></div>
                    <span className="text-sm">{mistake.name}</span>
                  </div>
                  <div className="text-sm font-bold">
                    {mistake.value} ({((mistake.value / filteredTrades.length) * 100).toFixed(1)}%)
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 text-sm">
              No discipline issues detected
            </div>
          )}
        </div>

        {/* Psychological Insights */}
        <div className={`border ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'} p-4`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Brain className={`h-4 w-4 ${darkMode ? 'text-blue-500' : 'text-blue-600'}`} />
              <h3 className="text-sm font-bold uppercase">Psychological Insights</h3>
            </div>
            <div className="text-xs text-gray-500">
              Based on {filteredTrades.length} trades
            </div>
          </div>
          
          <div className="space-y-3">
            {stats.disciplineRate < 70 && (
              <div className="flex items-start gap-2 p-2 bg-red-500/10 border border-red-500/20 rounded">
                <AlertCircle className="h-4 w-4 text-red-500 mt-0.5" />
                <div className="text-sm">
                  <div className="font-bold text-red-500">Low Discipline</div>
                  <div className="text-gray-500">Only {stats.disciplineRate.toFixed(1)}% of trades followed the plan</div>
                </div>
              </div>
            )}
            
            {stats.avgEmotionScore < 6 && (
              <div className="flex items-start gap-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded">
                <AlertCircle className="h-4 w-4 text-yellow-500 mt-0.5" />
                <div className="text-sm">
                  <div className="font-bold text-yellow-500">Negative Emotions</div>
                  <div className="text-gray-500">Average emotion score is low ({stats.avgEmotionScore.toFixed(1)}/10)</div>
                </div>
              </div>
            )}
            
            {stats.emotionalVolatility > 3 && (
              <div className="flex items-start gap-2 p-2 bg-purple-500/10 border border-purple-500/20 rounded">
                <AlertCircle className="h-4 w-4 text-purple-500 mt-0.5" />
                <div className="text-sm">
                  <div className="font-bold text-purple-500">High Volatility</div>
                  <div className="text-gray-500">Emotional consistency needs improvement</div>
                </div>
              </div>
            )}
            
            {stats.disciplineRate >= 85 && stats.avgEmotionScore >= 8 && (
              <div className="flex items-start gap-2 p-2 bg-green-500/10 border border-green-500/20 rounded">
                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                <div className="text-sm">
                  <div className="font-bold text-green-500">Excellent Psychology</div>
                  <div className="text-gray-500">Strong discipline and positive emotions</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recommendations */}
        <div className={`border ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'} p-4`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className={`h-4 w-4 ${darkMode ? 'text-green-500' : 'text-green-600'}`} />
              <h3 className="text-sm font-bold uppercase">Recommendations</h3>
            </div>
          </div>
          
          <div className="space-y-3">
            {stats.impulsiveEntries > 0 && (
              <div className="text-sm">
                <div className="font-bold">Reduce Impulsive Entries:</div>
                <div className="text-gray-500">Wait for confirmation before entering trades</div>
              </div>
            )}
            
            {stats.earlyExits > 0 && (
              <div className="text-sm">
                <div className="font-bold">Avoid Early Exits:</div>
                <div className="text-gray-500">Stick to your profit targets and stop losses</div>
              </div>
            )}
            
            {stats.disciplineRate < 80 && (
              <div className="text-sm">
                <div className="font-bold">Improve Discipline:</div>
                <div className="text-gray-500">Create and follow a detailed trading plan</div>
              </div>
            )}
            
            {stats.worstEmotion === 'Fearful' || stats.worstEmotion === 'Anxious' && (
              <div className="text-sm">
                <div className="font-bold">Manage {stats.worstEmotion}:</div>
                <div className="text-gray-500">Practice mindfulness and risk management</div>
              </div>
            )}
            
            {stats.bestEmotion === 'Confident' || stats.bestEmotion === 'Calm' && (
              <div className="text-sm">
                <div className="font-bold">Leverage {stats.bestEmotion}:</div>
                <div className="text-gray-500">Capitalize on your strongest emotional state</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}