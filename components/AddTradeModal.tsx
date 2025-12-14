import { useState, useEffect } from 'react'
import { 
  X, ChevronRight, BarChart3, Brain, FileText, Settings, 
  Check, Clock, Globe, AlertCircle, Target, DollarSign,
  TrendingUp, TrendingDown, Zap, Shield, Save,
  ChevronDown
} from 'lucide-react'

interface AdvancedTradeModalProps {
  onSave: (trade: any) => void
  onClose: () => void
  editTrade?: any // For editing existing trades
}

export default function AdvancedTradeModal({ onSave, onClose, editTrade }: AdvancedTradeModalProps) {
  const [activeTab, setActiveTab] = useState('execution')
  const [showTimeframes, setShowTimeframes] = useState(false)
  const [form, setForm] = useState({
    asset: '',
    date: new Date().toISOString().slice(0, 16),
    direction: 'Long' as 'Long' | 'Short',
    result: 'Win' as 'Win' | 'Loss' | 'BE',
    durationHours: 0,
    durationMinutes: 30,
    entryPrice: 0,
    exitPrice: 0,
    stopLossPrice: 0,
    takeProfitPrice: 0,
    realizedPnl: 0,
    rrRatio: 0,
    riskPercent: 1,
    setupType: '',
    marketCondition: '',
    usedTimeframes: [] as string[],
    session: 'NY' as 'Asian' | 'London' | 'NY' | 'Overlapping',
    isNewsEvent: false,
    newsName: '',
    emotion: 'Confident' as 'Confident' | 'Calm' | 'Anxious' | 'Fearful' | 'Greedy' | 'Reckless' | 'Patient',
    followedPlan: true,
    impulsiveEntry: false,
    earlyEntry: false,
    lateEntry: false,
    earlyExit: false,
    lateExit: false,
    whatWentRight: '',
    whatWentWrong: '',
    generalNotes: '',
    improvementNotes: '',
  })

  // Load trade data for editing
  useEffect(() => {
    if (editTrade) {
      setForm({
        asset: editTrade.asset || '',
        date: editTrade.date || new Date().toISOString().slice(0, 16),
        direction: editTrade.direction || 'Long',
        result: editTrade.result || 'Win',
        durationHours: editTrade.durationHours || 0,
        durationMinutes: editTrade.durationMinutes || 30,
        entryPrice: editTrade.entryPrice || 0,
        exitPrice: editTrade.exitPrice || 0,
        stopLossPrice: editTrade.stopLossPrice || 0,
        takeProfitPrice: editTrade.takeProfitPrice || 0,
        realizedPnl: editTrade.realizedPnl || editTrade.pnl || 0,
        rrRatio: editTrade.rrRatio || 0,
        riskPercent: editTrade.riskPercent || 1,
        setupType: editTrade.setupType || '',
        marketCondition: editTrade.marketCondition || '',
        usedTimeframes: editTrade.usedTimeframes || [],
        session: editTrade.session || 'NY',
        isNewsEvent: editTrade.isNewsEvent || false,
        newsName: editTrade.newsName || '',
        emotion: editTrade.emotion || 'Confident',
        followedPlan: editTrade.followedPlan !== undefined ? editTrade.followedPlan : true,
        impulsiveEntry: editTrade.impulsiveEntry || false,
        earlyEntry: editTrade.earlyEntry || false,
        lateEntry: editTrade.lateEntry || false,
        earlyExit: editTrade.earlyExit || false,
        lateExit: editTrade.lateExit || false,
        whatWentRight: editTrade.whatWentRight || '',
        whatWentWrong: editTrade.whatWentWrong || '',
        generalNotes: editTrade.generalNotes || '',
        improvementNotes: editTrade.improvementNotes || '',
      })
    }
  }, [editTrade])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const tradeData = {
      ...form,
      pnl: form.realizedPnl,
      id: editTrade ? editTrade.id : Date.now().toString(),
      quantity: 1,
    }
    onSave(tradeData)
  }

  const handleChange = (field: string, value: any) => {
    setForm({ ...form, [field]: value })
  }

  const handleNumberChange = (field: string, value: string) => {
    // Remove any non-numeric characters except decimal point
    const numericValue = value.replace(/[^0-9.]/g, '')
    // Parse as float, default to 0 if empty
    const numValue = numericValue === '' ? 0 : parseFloat(numericValue)
    
    // For duration fields, ensure non-negative
    if (field === 'durationHours' || field === 'durationMinutes') {
      const nonNegativeValue = Math.max(0, numValue)
      setForm({ ...form, [field]: nonNegativeValue })
    } else {
      setForm({ ...form, [field]: numValue })
    }
  }

  const toggleTimeframe = (timeframe: string) => {
    const current = form.usedTimeframes
    const updated = current.includes(timeframe)
      ? current.filter(t => t !== timeframe)
      : [...current, timeframe]
    handleChange('usedTimeframes', updated)
  }

  const tabs = [
    { id: 'execution', label: 'EXECUTION', icon: <Settings className="w-4 h-4" /> },
    { id: 'setup', label: 'SETUP', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'psychology', label: 'PSYCHOLOGY', icon: <Brain className="w-4 h-4" /> },
    { id: 'notes', label: 'NOTES', icon: <FileText className="w-4 h-4" /> },
  ]

  const timeframes = [
    '1m', '5m', '15m', '30m', '1h', '2h', '4h', '6h', '8h', '12h',
    '1D', '1W', '1M'
  ]

  // Bloomberg-style colors - Black and Orange theme
  const colors = {
    bg: '#000000', // Pure black
    surface: '#111111',
    surfaceLight: '#1a1a1a',
    border: '#333333',
    text: '#ffffff',
    textMuted: '#aaaaaa',
    accent: '#ff6b00', // Bloomberg orange
    accentBlue: '#3b82f6',
    accentRed: '#ef4444',
    accentYellow: '#f59e0b',
    accentPurple: '#8b5cf6',
  }

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
      <div 
        className="border border-gray-800 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden font-mono"
        style={{ 
          backgroundColor: colors.bg,
          color: colors.text 
        }}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b" style={{ borderColor: colors.border }}>
          <div className="flex items-center gap-3">
            <div 
              className="px-3 py-1 text-xs font-bold rounded"
              style={{ backgroundColor: colors.accent, color: colors.bg }}
            >
              {editTrade ? 'EDIT TRADE' : 'NEW TRADE LOG'}
            </div>
            <h2 className="text-lg font-bold tracking-wider">
              {editTrade ? 'EDIT TRADE' : 'ADVANCED TRADE LOGGER'}
            </h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-gray-800 rounded transition"
            style={{ color: colors.textMuted }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b" style={{ borderColor: colors.border }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 border-b-2 text-xs font-bold tracking-wider transition ${activeTab === tab.id ? 
                'border-orange-500 text-orange-500' : 
                'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[60vh] p-6">
          {/* TAB 1: EXECUTION */}
          {activeTab === 'execution' && (
            <div className="space-y-6">
              {/* Asset & Date Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-2 tracking-wider">ASSET / PAIR</label>
                  <input
                    type="text"
                    value={form.asset}
                    onChange={(e) => handleChange('asset', e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.text 
                    }}
                    placeholder="BTC/USD, AAPL, EURUSD"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-2 tracking-wider">DATE & TIME</label>
                  <input
                    type="datetime-local"
                    value={form.date}
                    onChange={(e) => handleChange('date', e.target.value)}
                    className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.text 
                    }}
                    required
                  />
                </div>
              </div>

              {/* Direction, Result, Duration */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-2 tracking-wider">DIRECTION</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleChange('direction', 'Long')}
                      className={`flex-1 py-2 text-xs font-bold rounded border ${form.direction === 'Long' ? 
                        'border-orange-500 bg-orange-500/10 text-orange-400' : 
                        'border-gray-700 bg-gray-800 text-gray-400 hover:bg-gray-700'
                      }`}
                    >
                      LONG
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChange('direction', 'Short')}
                      className={`flex-1 py-2 text-xs font-bold rounded border ${form.direction === 'Short' ? 
                        'border-orange-500 bg-orange-500/10 text-orange-400' : 
                        'border-gray-700 bg-gray-800 text-gray-400 hover:bg-gray-700'
                      }`}
                    >
                      SHORT
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-2 tracking-wider">RESULT</label>
                  <div className="flex gap-2">
                    {['Win', 'Loss', 'BE'].map((result) => (
                      <button
                        key={result}
                        type="button"
                        onClick={() => handleChange('result', result as any)}
                        className={`flex-1 py-2 text-xs font-bold rounded border ${form.result === result ? 
                          result === 'Win' ? 'border-orange-500 bg-orange-500/10 text-orange-400' :
                          result === 'Loss' ? 'border-orange-500 bg-orange-500/10 text-orange-400' :
                          'border-gray-500 bg-gray-500/10 text-gray-400'
                          : 'border-gray-700 bg-gray-800 text-gray-400 hover:bg-gray-700'
                        }`}
                      >
                        {result.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-2 tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3" /> DURATION
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <input
                        type="number"
                        value={form.durationHours}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 0
                          handleChange('durationHours', Math.max(0, value))
                        }}
                        min="0"
                        className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                        style={{ 
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: colors.text 
                        }}
                        placeholder="Hours"
                      />
                    </div>
                    <div className="flex-1">
                      <input
                        type="number"
                        value={form.durationMinutes}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 0
                          handleChange('durationMinutes', Math.max(0, value))
                        }}
                        min="0"
                        max="59"
                        className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                        style={{ 
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: colors.text 
                        }}
                        placeholder="Minutes"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Levels */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <DollarSign className="w-4 h-4" style={{ color: colors.accent }} />
                  <h3 className="text-sm font-bold tracking-wider">PRICE LEVELS</h3>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  {[
                    { label: 'ENTRY PRICE', field: 'entryPrice', required: true },
                    { label: 'EXIT PRICE', field: 'exitPrice', required: true },
                    { label: 'STOP LOSS', field: 'stopLossPrice' },
                    { label: 'TAKE PROFIT', field: 'takeProfitPrice' },
                  ].map(({ label, field, required }) => (
                    <div key={field}>
                      <label className="block text-xs text-gray-400 mb-2">{label}</label>
                      <input
                        type="text"
                        value={form[field as keyof typeof form] as number}
                        onChange={(e) => handleNumberChange(field, e.target.value)}
                        className="w-full px-3 py-2 text-sm border rounded font-mono focus:outline-none focus:ring-1 focus:ring-orange-500"
                        style={{ 
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: colors.text 
                        }}
                        required={required}
                        placeholder="0.0000"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* P&L & Risk */}
              <div className="p-4 rounded" style={{ backgroundColor: colors.surfaceLight }}>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4" style={{ color: colors.accent }} />
                  <h3 className="text-sm font-bold tracking-wider">PERFORMANCE & RISK</h3>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-2">REALIZED P&L ($)</label>
                    <input
                      type="text"
                      value={form.realizedPnl}
                      onChange={(e) => handleNumberChange('realizedPnl', e.target.value)}
                      className={`w-full px-3 py-2 text-sm border rounded font-bold font-mono focus:outline-none focus:ring-1 ${form.realizedPnl >= 0 ? 'focus:ring-green-500' : 'focus:ring-red-500'}`}
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: form.realizedPnl >= 0 ? '#10B981' : '#EF4444',
                        color: form.realizedPnl >= 0 ? '#10B981' : '#EF4444'
                      }}
                      required
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-2">R:R RATIO</label>
                    <input
                      type="text"
                      value={form.rrRatio}
                      onChange={(e) => handleNumberChange('rrRatio', e.target.value)}
                      className="w-full px-3 py-2 text-sm border rounded font-mono focus:outline-none focus:ring-1 focus:ring-orange-500"
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.text 
                      }}
                      placeholder="2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-2">RISK %</label>
                    <input
                      type="text"
                      value={form.riskPercent}
                      onChange={(e) => handleNumberChange('riskPercent', e.target.value)}
                      className="w-full px-3 py-2 text-sm border rounded font-mono focus:outline-none focus:ring-1 focus:ring-orange-500"
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.text 
                      }}
                      placeholder="1.0"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SETUP */}
          {activeTab === 'setup' && (
            <div className="space-y-6">
              {/* Setup Type & Market Condition */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-2 tracking-wider">SETUP TYPE</label>
                  <input
                    type="text"
                    value={form.setupType}
                    onChange={(e) => handleChange('setupType', e.target.value)}
                    className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.text 
                    }}
                    placeholder="Breakout, Reversal, Pullback..."
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-2 tracking-wider">MARKET CONDITION</label>
                  <input
                    type="text"
                    value={form.marketCondition}
                    onChange={(e) => handleChange('marketCondition', e.target.value)}
                    className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.text 
                    }}
                    placeholder="Trending, Ranging, Volatile..."
                  />
                </div>
              </div>

              {/* Timeframes */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4" style={{ color: colors.accent }} />
                  <h3 className="text-sm font-bold tracking-wider">USED TIMEFRAMES</h3>
                </div>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowTimeframes(!showTimeframes)}
                    className="w-full px-3 py-2 text-sm border rounded flex justify-between items-center focus:outline-none focus:ring-1 focus:ring-orange-500"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.text 
                    }}
                  >
                    <span>
                      {form.usedTimeframes.length > 0 
                        ? `${form.usedTimeframes.length} selected` 
                        : 'Select timeframes...'}
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${showTimeframes ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showTimeframes && (
                    <div 
                      className="absolute z-10 w-full mt-1 border rounded shadow-lg max-h-48 overflow-y-auto"
                      style={{ 
                        backgroundColor: colors.surfaceLight,
                        borderColor: colors.border,
                        color: colors.text 
                      }}
                    >
                      {timeframes.map((tf) => (
                        <label
                          key={tf}
                          className={`flex items-center gap-3 px-3 py-2 hover:bg-gray-800 cursor-pointer ${form.usedTimeframes.includes(tf) ? 'bg-gray-800' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={form.usedTimeframes.includes(tf)}
                            onChange={() => toggleTimeframe(tf)}
                            className="rounded border-gray-600"
                            style={{ 
                              backgroundColor: colors.surface,
                              borderColor: colors.border
                            }}
                          />
                          <span className="text-sm">{tf}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                
                {form.usedTimeframes.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {form.usedTimeframes.map((tf) => (
                      <span 
                        key={tf}
                        className="px-2 py-1 text-xs rounded flex items-center gap-1"
                        style={{ 
                          backgroundColor: colors.accent + '20',
                          color: colors.accent
                        }}
                      >
                        {tf}
                        <button
                          type="button"
                          onClick={() => toggleTimeframe(tf)}
                          className="hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Session & News */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Globe className="w-4 h-4" style={{ color: colors.accent }} />
                    <h3 className="text-sm font-bold tracking-wider">TRADING SESSION</h3>
                  </div>
                  <div className="flex gap-2">
                    {['Asian', 'London', 'NY', 'Overlapping'].map((session) => (
                      <button
                        key={session}
                        type="button"
                        onClick={() => handleChange('session', session as any)}
                        className={`flex-1 py-2 text-xs font-bold rounded border ${form.session === session ? 
                          'border-orange-500 bg-orange-500/10 text-orange-400' : 
                          'border-gray-700 bg-gray-800 text-gray-400 hover:bg-gray-700'
                        }`}
                      >
                        {session}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle className="w-4 h-4" style={{ color: colors.accentYellow }} />
                    <h3 className="text-sm font-bold tracking-wider">NEWS EVENT</h3>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleChange('isNewsEvent', false)}
                        className={`px-4 py-2 text-xs font-bold rounded border ${!form.isNewsEvent ? 
                          'border-gray-700 bg-gray-800 text-white' : 
                          'border-gray-700 bg-gray-900 text-gray-500'
                        }`}
                      >
                        NO
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChange('isNewsEvent', true)}
                        className={`px-4 py-2 text-xs font-bold rounded border ${form.isNewsEvent ? 
                          'border-orange-500 bg-orange-500/10 text-orange-400' : 
                          'border-gray-700 bg-gray-900 text-gray-500'
                        }`}
                      >
                        YES
                      </button>
                    </div>
                    {form.isNewsEvent && (
                      <input
                        type="text"
                        value={form.newsName}
                        onChange={(e) => handleChange('newsName', e.target.value)}
                        className="flex-1 px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                        style={{ 
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: colors.text 
                        }}
                        placeholder="CPI, NFP, FOMC..."
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PSYCHOLOGY */}
          {activeTab === 'psychology' && (
            <div className="space-y-6">
              {/* Emotional State */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Brain className="w-4 h-4" style={{ color: colors.accent }} />
                  <h3 className="text-sm font-bold tracking-wider">EMOTIONAL STATE</h3>
                </div>
                <select
                  value={form.emotion}
                  onChange={(e) => handleChange('emotion', e.target.value as any)}
                  className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                  style={{ 
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text 
                  }}
                >
                  <option value="Confident">Confident 🎯</option>
                  <option value="Calm">Calm 🧘</option>
                  <option value="Patient">Patient ⏳</option>
                  <option value="Anxious">Anxious 😰</option>
                  <option value="Fearful">Fearful 😨</option>
                  <option value="Greedy">Greedy 🤤</option>
                  <option value="Reckless">Reckless 😈</option>
                </select>
              </div>

              {/* Discipline Checklist */}
              <div className="p-4 rounded" style={{ backgroundColor: colors.surfaceLight }}>
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-4 h-4" style={{ color: colors.accent }} />
                  <h3 className="text-sm font-bold tracking-wider">DISCIPLINE CHECKLIST</h3>
                </div>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-gray-800/50 transition">
                    <input
                      type="checkbox"
                      checked={form.followedPlan}
                      onChange={(e) => handleChange('followedPlan', e.target.checked)}
                      className="w-4 h-4 rounded border-gray-600 focus:ring-2 focus:ring-orange-500"
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: colors.border
                      }}
                    />
                    <span className="text-sm">Followed trading plan</span>
                    {form.followedPlan && (
                      <Check className="w-4 h-4 ml-auto" style={{ color: colors.accent }} />
                    )}
                  </label>
                  
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-gray-800/50 transition">
                    <input
                      type="checkbox"
                      checked={form.earlyEntry}
                      onChange={(e) => handleChange('earlyEntry', e.target.checked)}
                      className="w-4 h-4 rounded border-gray-600 focus:ring-2 focus:ring-red-500"
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: colors.border
                      }}
                    />
                    <span className="text-sm">Early entry</span>
                    {form.earlyEntry && (
                      <AlertCircle className="w-4 h-4 ml-auto" style={{ color: colors.accentRed }} />
                    )}
                  </label>
                  
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-gray-800/50 transition">
                    <input
                      type="checkbox"
                      checked={form.lateEntry}
                      onChange={(e) => handleChange('lateEntry', e.target.checked)}
                      className="w-4 h-4 rounded border-gray-600 focus:ring-2 focus:ring-red-500"
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: colors.border
                      }}
                    />
                    <span className="text-sm">Late entry</span>
                    {form.lateEntry && (
                      <AlertCircle className="w-4 h-4 ml-auto" style={{ color: colors.accentRed }} />
                    )}
                  </label>
                  
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-gray-800/50 transition">
                    <input
                      type="checkbox"
                      checked={form.earlyExit}
                      onChange={(e) => handleChange('earlyExit', e.target.checked)}
                      className="w-4 h-4 rounded border-gray-600 focus:ring-2 focus:ring-red-500"
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: colors.border
                      }}
                    />
                    <span className="text-sm">Early exit (fear/greed)</span>
                    {form.earlyExit && (
                      <AlertCircle className="w-4 h-4 ml-auto" style={{ color: colors.accentRed }} />
                    )}
                  </label>
                  
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-gray-800/50 transition">
                    <input
                      type="checkbox"
                      checked={form.lateExit}
                      onChange={(e) => handleChange('lateExit', e.target.checked)}
                      className="w-4 h-4 rounded border-gray-600 focus:ring-2 focus:ring-red-500"
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: colors.border
                      }}
                    />
                    <span className="text-sm">Late exit</span>
                    {form.lateExit && (
                      <AlertCircle className="w-4 h-4 ml-auto" style={{ color: colors.accentRed }} />
                    )}
                  </label>
                  
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-gray-800/50 transition">
                    <input
                      type="checkbox"
                      checked={form.impulsiveEntry}
                      onChange={(e) => handleChange('impulsiveEntry', e.target.checked)}
                      className="w-4 h-4 rounded border-gray-600 focus:ring-2 focus:ring-red-500"
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: colors.border
                      }}
                    />
                    <span className="text-sm">Impulsive entry</span>
                    {form.impulsiveEntry && (
                      <AlertCircle className="w-4 h-4 ml-auto" style={{ color: colors.accentRed }} />
                    )}
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-6">
              {/* What Went Right */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4" style={{ color: colors.accent }} />
                  <h3 className="text-sm font-bold tracking-wider">WHAT WENT RIGHT ✓</h3>
                </div>
                <textarea
                  value={form.whatWentRight}
                  onChange={(e) => handleChange('whatWentRight', e.target.value)}
                  className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-green-500"
                  style={{ 
                    backgroundColor: colors.surface,
                    borderColor: '#10B981',
                    color: colors.text,
                    minHeight: '80px'
                  }}
                  placeholder="What worked well in this trade? Good entry? Perfect timing?"
                />
              </div>

              {/* What Went Wrong */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingDown className="w-4 h-4" style={{ color: colors.accentRed }} />
                  <h3 className="text-sm font-bold tracking-wider">WHAT WENT WRONG ✗</h3>
                </div>
                <textarea
                  value={form.whatWentWrong}
                  onChange={(e) => handleChange('whatWentWrong', e.target.value)}
                  className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-red-500"
                  style={{ 
                    backgroundColor: colors.surface,
                    borderColor: '#EF4444',
                    color: colors.text,
                    minHeight: '80px'
                  }}
                  placeholder="What could have been better? Exit too early? Missed signals?"
                />
              </div>

              {/* General Notes */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-4 h-4" style={{ color: colors.accentBlue }} />
                  <h3 className="text-sm font-bold tracking-wider">GENERAL NOTES</h3>
                </div>
                <textarea
                  value={form.generalNotes}
                  onChange={(e) => handleChange('generalNotes', e.target.value)}
                  className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  style={{ 
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                    minHeight: '100px'
                  }}
                  placeholder="Additional observations, screenshots notes, market context..."
                />
              </div>

              {/* Improvement Actions */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4" style={{ color: colors.accentYellow }} />
                  <h3 className="text-sm font-bold tracking-wider">IMPROVEMENT ACTIONS</h3>
                </div>
                <input
                  type="text"
                  value={form.improvementNotes}
                  onChange={(e) => handleChange('improvementNotes', e.target.value)}
                  className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-yellow-500"
                  style={{ 
                    backgroundColor: colors.surface,
                    borderColor: colors.accentYellow,
                    color: colors.text 
                  }}
                  placeholder="Next time I will..."
                />
              </div>

              {/* Trade Summary */}
              <div className="p-4 rounded" style={{ backgroundColor: colors.surfaceLight }}>
                <div className="flex items-center gap-2 mb-4">
                  <Target className="w-4 h-4" style={{ color: colors.accent }} />
                  <h3 className="text-sm font-bold tracking-wider">TRADE SUMMARY</h3>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span style={{ color: colors.textMuted }}>Asset:</span>
                    <span className="font-bold">{form.asset || '--'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: colors.textMuted }}>Direction:</span>
                    <span className="font-bold text-orange-400">
                      {form.direction}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: colors.textMuted }}>Result:</span>
                    <span className={`font-bold ${
                      form.result === 'Win' ? 'text-green-500' : 
                      form.result === 'Loss' ? 'text-red-500' : 
                      'text-gray-400'
                    }`}>
                      {form.result}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: colors.textMuted }}>P&L:</span>
                    <span className={`font-bold ${form.realizedPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      ${form.realizedPnl.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t" style={{ borderColor: colors.border }}>
            <button
              type="button"
              onClick={() => {
                const tabIndex = tabs.findIndex(t => t.id === activeTab)
                if (tabIndex > 0) setActiveTab(tabs[tabIndex - 1].id)
              }}
              className="px-4 py-2 text-sm font-bold flex items-center gap-2 transition hover:opacity-80"
              style={{ color: colors.textMuted }}
              disabled={activeTab === 'execution'}
            >
              ← PREVIOUS
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 text-sm font-bold border rounded transition hover:bg-gray-800"
                style={{ 
                  borderColor: colors.border,
                  color: colors.textMuted
                }}
              >
                CANCEL
              </button>
              
              {activeTab === 'notes' ? (
                <button
                  type="submit"
                  className="px-6 py-2 text-sm font-bold rounded flex items-center gap-2 transition hover:opacity-90"
                  style={{ 
                    backgroundColor: colors.accent,
                    color: colors.bg
                  }}
                >
                  {editTrade ? 'UPDATE TRADE' : 'SAVE TRADE'}
                  <Save className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const tabIndex = tabs.findIndex(t => t.id === activeTab)
                    if (tabIndex < tabs.length - 1) setActiveTab(tabs[tabIndex + 1].id)
                  }}
                  className="px-6 py-2 text-sm font-bold rounded flex items-center gap-2 transition hover:opacity-90"
                  style={{ 
                    backgroundColor: colors.accent,
                    color: colors.bg
                  }}
                >
                  NEXT
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}