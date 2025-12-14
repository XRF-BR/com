import { useState } from "react"
import { Search, Filter, Edit2, Trash2, ArrowUpDown, X, ChevronUp, ChevronDown } from 'lucide-react'

interface JournalProps {
  trades: any[]
  darkMode: boolean
  onEditTrade?: (trade: any) => void
  onDeleteTrade?: (id: string) => void
}

export default function Journal({ trades = [], darkMode, onEditTrade, onDeleteTrade }: JournalProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterAsset, setFilterAsset] = useState<string>("all")
  const [filterResult, setFilterResult] = useState<string>("all")
  const [expandedTrade, setExpandedTrade] = useState<string | null>(null)
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'date',
    direction: 'desc'
  })

  // Get unique assets for filter
  const assets = trades && trades.length > 0 
    ? Array.from(new Set(trades.map(t => t?.asset).filter(Boolean)))
    : []

  // Sort trades
  const sortedTrades = trades && trades.length > 0 
    ? [...trades].sort((a, b) => {
        const aValue = a[sortConfig.key]
        const bValue = b[sortConfig.key]
        
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
      })
    : []

  // Filter trades
  const filteredTrades = sortedTrades.filter(trade => {
    if (!trade) return false
    const matchesAsset = filterAsset === "all" || trade.asset === filterAsset
    const matchesResult = filterResult === "all" || trade.result === filterResult
    const matchesSearch = searchTerm === "" || 
      (trade.asset && trade.asset.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (trade.setupType && trade.setupType.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (trade.generalNotes && trade.generalNotes.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (trade.emotion && trade.emotion.toLowerCase().includes(searchTerm.toLowerCase()))
    
    return matchesAsset && matchesResult && matchesSearch
  })

  // Format date to "MM/DD HH:mm"
  const formatDate = (dateString: string) => {
    try {
      if (!dateString) return "--/-- --:--"
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return "--/-- --:--"
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      const hours = date.getHours().toString().padStart(2, '0')
      const minutes = date.getMinutes().toString().padStart(2, '0')
      return `${month}/${day} ${hours}:${minutes}`
    } catch (e) {
      return "--/-- --:--"
    }
  }

  // Format duration
  const formatDuration = (hours: number, minutes: number) => {
    if ((!hours && hours !== 0) || (!minutes && minutes !== 0)) return "--"
    if (hours === 0 && minutes === 0) return "--"
    if (hours === 0) return `${minutes}m`
    if (minutes === 0) return `${hours}h`
    return `${hours}h ${minutes}m`
  }

  // Handle sort click
  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
    }))
  }

  // Get sort icon
  const getSortIcon = (key: string) => {
    if (sortConfig.key !== key) return null
    return sortConfig.direction === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
  }

  // Calculate stats
  const stats = {
    total: filteredTrades.length,
    wins: filteredTrades.filter(t => t?.result === "Win").length,
    losses: filteredTrades.filter(t => t?.result === "Loss").length,
    be: filteredTrades.filter(t => t?.result === "BE").length,
    totalPnl: filteredTrades.reduce((sum, t) => sum + ((t?.pnl || t?.realizedPnl) || 0), 0),
    winRate: filteredTrades.length > 0 ? 
      ((filteredTrades.filter(t => t?.result === "Win").length / filteredTrades.length) * 100).toFixed(1) : "0.0"
  }

  return (
    <div className={`${darkMode ? 'bg-black text-gray-200' : 'bg-white text-gray-800'} font-mono min-h-screen`}>
      {/* Header - Simplified */}
      <div className={`flex items-center justify-between px-4 py-3 border-b ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <div className={`px-2 py-1 text-xs font-bold ${darkMode ? 'bg-orange-500 text-black' : 'bg-orange-100 text-orange-800'}`}>
            TRADING JOURNAL
          </div>
          <h1 className="text-lg font-bold">Trade Journal</h1>
          <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} ml-2`}>
            Showing {filteredTrades.length} trades
          </div>
        </div>
      </div>

      {/* Filter bar - Simplified */}
      <div className={`flex items-center gap-3 px-4 py-2 border-b ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'}`}>
        <div className="relative flex-1">
          <Search className={`absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
          <input 
            type="text"
            placeholder="SEARCH TRADES BY ASSET, SETUP, NOTES OR EMOTION..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-8 pr-8 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm("")}
              className="absolute right-2 top-1/2 transform -translate-y-1/2"
            >
              <X className={`h-3 w-3 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
            </button>
          )}
        </div>
        
        <select 
          value={filterResult}
          onChange={(e) => setFilterResult(e.target.value)}
          className={`px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
        >
          <option value="all">ALL RESULTS</option>
          <option value="Win" className="text-green-600">WINS</option>
          <option value="Loss" className="text-red-600">LOSSES</option>
          <option value="BE" className="text-gray-500">BE</option>
        </select>
      </div>

      {/* Quick stats - Updated to include BE */}
      <div className={`grid grid-cols-4 gap-1 px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="text-center">
          <div className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{stats.total}</div>
          <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>TOTAL</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-bold text-green-500">{stats.wins}</div>
          <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>WINS</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-bold text-red-500">{stats.losses}</div>
          <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>LOSSES</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-bold text-gray-500">{stats.be}</div>
          <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>BE</div>
        </div>
      </div>

      {/* Net P&L bar */}
      <div className={`px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="flex justify-between items-center">
          <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>NET P&L</div>
          <div className={`text-sm font-bold ${stats.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            ${stats.totalPnl >= 0 ? '+' : ''}{stats.totalPnl.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-[11px]">
          <thead className={`${darkMode ? 'bg-gray-900' : 'bg-gray-50'} border-b ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
            <tr className="text-[10px] uppercase tracking-wider text-gray-500">
              <th className="text-left p-2 font-medium w-[90px] cursor-pointer hover:text-orange-500" 
                  onClick={() => handleSort('date')}>
                <div className="flex items-center gap-1">
                  DATE & TIME
                  {getSortIcon('date')}
                </div>
              </th>
              <th className="text-left p-2 font-medium w-[80px] cursor-pointer hover:text-orange-500"
                  onClick={() => handleSort('asset')}>
                <div className="flex items-center gap-1">
                  ASSET/PAIR
                  {getSortIcon('asset')}
                </div>
              </th>
              <th className="text-left p-2 font-medium w-[50px]">DIR</th>
              <th className="text-left p-2 font-medium w-[60px]">RESULT</th>
              <th className="text-left p-2 font-medium w-[70px]">DURATION</th>
              <th className="text-left p-2 font-medium w=[70px]">ENTRY</th>
              <th className="text-left p-2 font-medium w=[70px]">EXIT</th>
              <th className="text-left p-2 font-medium w=[70px]">STOP LOSS</th>
              <th className="text-left p-2 font-medium w=[70px]">TAKE PROFIT</th>
              <th className="text-left p-2 font-medium w=[70px] cursor-pointer hover:text-orange-500"
                  onClick={() => handleSort('pnl')}>
                <div className="flex items-center gap-1">
                  P&L ($)
                  {getSortIcon('pnl')}
                </div>
              </th>
              <th className="text-left p-2 font-medium w-[50px]">R:R</th>
              <th className="text-left p-2 font-medium w-[50px]">RISK %</th>
              <th className="text-left p-2 font-medium w-[100px]">TIMEFRAMES</th>
              <th className="text-left p-2 font-medium w-[90px]">SETUP TYPE</th>
              <th className="text-left p-2 font-medium w-[90px]">MARKET COND</th>
              <th className="text-left p-2 font-medium w-[70px]">SESSION</th>
              <th className="text-left p-2 font-medium w-[60px]">NEWS</th>
              <th className="text-left p-2 font-medium w-[80px]">EMOTION</th>
              <th className="text-left p-2 font-medium w-[100px]">NOTES</th>
              <th className="text-left p-2 font-medium w-[60px]">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filteredTrades.length === 0 ? (
              <tr>
                <td colSpan={20} className="text-center py-8 text-gray-500 text-xs">
                  {!trades || trades.length === 0 ? "NO TRADES RECORDED" : "NO TRADES MATCH SEARCH OR FILTERS"}
                </td>
              </tr>
            ) : (
              filteredTrades.map((trade) => (
                <>
                  <tr 
                    key={trade.id} 
                    className={`border-b hover:bg-opacity-50 cursor-pointer ${darkMode ? 'border-gray-800 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'}`}
                    onClick={() => setExpandedTrade(expandedTrade === trade.id ? null : trade.id)}
                  >
                    <td className="p-2">{formatDate(trade.date)}</td>
                    <td className="p-2 font-bold text-orange-500">{trade.asset || "--"}</td>
                    <td className="p-2">
                      <span className={`px-2 py-0.5 text-[10px] font-bold ${trade.direction === 'Long' ? 'bg-green-500/20 text-green-600' : 'bg-red-500/20 text-red-600'}`}>
                        {trade.direction?.charAt(0) || "-"}
                      </span>
                    </td>
                    <td className="p-2">
                      <span className={`px-2 py-0.5 text-[10px] font-bold ${
                        trade.result === "Win" ? "bg-green-500/20 text-green-600" :
                        trade.result === "Loss" ? "bg-red-500/20 text-red-600" :
                        "bg-gray-500/20 text-gray-500"
                      }`}>
                        {trade.result?.charAt(0) || "-"}
                      </span>
                    </td>
                    <td className="p-2">{formatDuration(trade.durationHours || 0, trade.durationMinutes || 0)}</td>
                    <td className="p-2 font-mono">{trade.entryPrice ? `$${trade.entryPrice.toFixed(4)}` : "--"}</td>
                    <td className="p-2 font-mono">{trade.exitPrice ? `$${trade.exitPrice.toFixed(4)}` : "--"}</td>
                    <td className="p-2 font-mono">{trade.stopLossPrice ? `$${trade.stopLossPrice.toFixed(4)}` : "--"}</td>
                    <td className="p-2 font-mono">{trade.takeProfitPrice ? `$${trade.takeProfitPrice.toFixed(4)}` : "--"}</td>
                    <td className={`p-2 font-bold ${(trade.pnl || trade.realizedPnl) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ${((trade.pnl || trade.realizedPnl) || 0).toFixed(2)}
                    </td>
                    <td className="p-2">{trade.rrRatio || "--"}</td>
                    <td className="p-2">{trade.riskPercent ? `${trade.riskPercent}%` : "--"}</td>
                    <td className="p-2 max-w-[100px]">
                      <div className="flex flex-wrap gap-1">
                        {(trade.usedTimeframes || []).slice(0, 2).map((tf: string) => (
                          <span key={tf} className={`px-1 py-0.5 text-[9px] rounded ${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>
                            {tf}
                          </span>
                        ))}
                        {(trade.usedTimeframes || []).length > 2 && (
                          <span className={`px-1 py-0.5 text-[9px] rounded ${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>
                            +{(trade.usedTimeframes || []).length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-2 text-orange-500">{trade.setupType || "--"}</td>
                    <td className="p-2 text-orange-500">{trade.marketCondition || "--"}</td>
                    <td className="p-2 text-orange-500">{trade.session || "--"}</td>
                    <td className="p-2">{trade.isNewsEvent ? "✓" : "--"}</td>
                    <td className="p-2 text-orange-500">{trade.emotion || "--"}</td>
                    <td className="p-2 max-w-[100px] truncate text-orange-500">{trade.generalNotes || "--"}</td>
                    <td className="p-2">
                      <div className="flex gap-1">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation()
                            if (onEditTrade) {
                              onEditTrade(trade)
                            }
                          }}
                          className={`px-2 py-1 text-[10px] font-bold ${darkMode ? 'bg-orange-500 hover:bg-orange-400' : 'bg-orange-100 hover:bg-orange-200'} text-black`}
                        >
                          EDIT
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation()
                            if (onDeleteTrade && trade.id) {
                              if (window.confirm('Delete this trade?')) {
                                onDeleteTrade(trade.id)
                              }
                            }
                          }}
                          className={`px-2 py-1 text-[10px] font-bold ${darkMode ? 'bg-red-500/20 hover:bg-red-500/30' : 'bg-red-100 hover:bg-red-200'} text-red-600`}
                        >
                          DEL
                        </button>
                      </div>
                    </td>
                  </tr>

                  {expandedTrade === trade.id && (
                    <tr className={`${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
                      <td colSpan={20} className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                          <div className="space-y-4">
                            <div>
                              <div className="text-orange-500 font-bold mb-2 text-sm">TRADE DETAILS</div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Asset/Pair</div>
                                  <div className="font-bold text-orange-500">{trade.asset || "--"}</div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Direction</div>
                                  <div className={`font-bold ${trade.direction === 'Long' ? 'text-green-600' : 'text-red-600'}`}>
                                    {trade.direction || "--"}
                                  </div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Result</div>
                                  <div className={`font-bold ${
                                    trade.result === 'Win' ? 'text-green-600' : 
                                    trade.result === 'Loss' ? 'text-red-600' : 
                                    'text-gray-500'
                                  }`}>
                                    {trade.result || "--"}
                                  </div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Duration</div>
                                  <div>{formatDuration(trade.durationHours || 0, trade.durationMinutes || 0)}</div>
                                </div>
                              </div>
                            </div>

                            <div>
                              <div className="text-orange-500 font-bold mb-2 text-sm">PRICE LEVELS</div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Entry Price</div>
                                  <div className="font-mono font-bold">${trade.entryPrice?.toFixed(4) || "--"}</div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Exit Price</div>
                                  <div className="font-mono font-bold">${trade.exitPrice?.toFixed(4) || "--"}</div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Stop Loss</div>
                                  <div className="font-mono">${trade.stopLossPrice?.toFixed(4) || "--"}</div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Take Profit</div>
                                  <div className="font-mono">${trade.takeProfitPrice?.toFixed(4) || "--"}</div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <div className="text-orange-500 font-bold mb-2 text-sm">ANALYSIS</div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>P&L</div>
                                  <div className={`font-bold ${(trade.pnl || trade.realizedPnl) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    ${((trade.pnl || trade.realizedPnl) || 0).toFixed(2)}
                                  </div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>R:R Ratio</div>
                                  <div>{trade.rrRatio || "--"}</div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Risk %</div>
                                  <div>{trade.riskPercent ? `${trade.riskPercent}%` : "--"}</div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Session</div>
                                  <div className="text-orange-500">{trade.session || "--"}</div>
                                </div>
                              </div>
                            </div>

                            <div>
                              <div className="text-orange-500 font-bold mb-2 text-sm">SETUP & NOTES</div>
                              <div className="space-y-2">
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Setup Type</div>
                                  <div className="text-orange-500">{trade.setupType || "--"}</div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Market Condition</div>
                                  <div className="text-orange-500">{trade.marketCondition || "--"}</div>
                                </div>
                                <div>
                                  <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Emotional State</div>
                                  <div className="text-orange-500">{trade.emotion || "--"}</div>
                                </div>
                                {trade.isNewsEvent && (
                                  <div className="text-blue-500">
                                    📰 News Event: {trade.newsName || "Yes"}
                                  </div>
                                )}
                                {trade.generalNotes && (
                                  <div>
                                    <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-1`}>Notes</div>
                                    <div className={`p-2 rounded text-orange-500 ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                                      {trade.generalNotes}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className={`fixed bottom-0 left-0 right-0 border-t px-4 py-2 ${darkMode ? 'bg-black border-gray-800' : 'bg-white border-gray-200'}`}>
        <div className="flex justify-between items-center text-xs">
          <div className={`${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Showing {filteredTrades.length} of {trades ? trades.length : 0} trades
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-orange-500 font-bold">{stats.winRate}%</div>
              <div className={`${darkMode ? 'text-gray-500' : 'text-gray-400'} text-[10px]`}>WIN RATE</div>
            </div>
            <div className={`px-3 py-1 font-bold ${stats.totalPnl >= 0 ? 'text-green-600' : 'text-red-600'} ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
              NET: ${stats.totalPnl >= 0 ? '+' : ''}{stats.totalPnl.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}