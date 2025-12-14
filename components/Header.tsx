// Header.tsx - Updated with server connections and starting balance
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs"
import { 
  LayoutDashboard, LineChart, Brain, List, Settings, 
  Moon, Sun, Download, Trash2, DollarSign, Upload, 
  Database, RefreshCw, FileText, FileSpreadsheet
} from "lucide-react"
import { useState, useEffect } from "react"

interface HeaderProps {
  onAddTradeClick: () => void
  onTabChange: (tab: string) => void
  darkMode: boolean
  onToggleDarkMode: () => void
  onSetStartingBalance?: (balance: number) => void
  startingBalance?: number
}

const Header = ({ 
  onAddTradeClick, 
  onTabChange, 
  darkMode, 
  onToggleDarkMode,
  onSetStartingBalance,
  startingBalance = 0
}: HeaderProps) => {
  const [showSettings, setShowSettings] = useState(false)
  const [showBalanceModal, setShowBalanceModal] = useState(false)
  const [newBalance, setNewBalance] = useState(startingBalance.toString())
  const [isLoading, setIsLoading] = useState(false)
  const [serverMessage, setServerMessage] = useState("")

  // Update balance when prop changes
  useEffect(() => {
    setNewBalance(startingBalance.toString())
  }, [startingBalance])

  // Server API URLs (replace with your actual endpoints)
  const API = {
    resetJournal: 'http://localhost:3000/api/reset-journal',
    downloadCSV: 'http://localhost:3000/api/export/csv',
    downloadPDF: 'http://localhost:3000/api/export/pdf',
    backupData: 'http://localhost:3000/api/backup',
    restoreData: 'http://localhost:3000/api/restore',
    getSettings: 'http://localhost:3000/api/settings',
    updateSettings: 'http://localhost:3000/api/settings'
  }

  const handleResetJournal = async () => {
    if (!confirm("Are you sure you want to reset the journal? All data will be lost permanently.")) {
      return
    }

    setIsLoading(true)
    setServerMessage("")
    
    try {
      const response = await fetch(API.resetJournal, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ confirm: true })
      })

      const data = await response.json()
      
      if (data.success) {
        setServerMessage("Journal reset successfully!")
        // Force page reload after successful reset
        setTimeout(() => {
          window.location.reload()
        }, 1500)
      } else {
        setServerMessage(`Error: ${data.message}`)
      }
    } catch (error) {
      setServerMessage("Server connection failed. Using local reset.")
      // Fallback to local reset
      localStorage.removeItem('brfx_trades')
      localStorage.removeItem('brfx_settings')
      setTimeout(() => {
        window.location.reload()
      }, 1000)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadCSV = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(API.downloadCSV)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `brfx_trades_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      setServerMessage("CSV downloaded successfully!")
    } catch (error) {
      setServerMessage("Failed to download CSV. Using local export.")
      // Fallback to local export
      downloadLocalCSV()
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadPDF = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(API.downloadPDF)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `brfx_report_${new Date().toISOString().split('T')[0]}.pdf`
      a.click()
      setServerMessage("PDF report downloaded!")
    } catch (error) {
      setServerMessage("PDF generation failed. Try CSV export.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleBackupData = async () => {
    setIsLoading(true)
    try {
      const trades = JSON.parse(localStorage.getItem('brfx_trades') || '[]')
      const settings = JSON.parse(localStorage.getItem('brfx_settings') || '{}')
      
      const response = await fetch(API.backupData, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trades, settings })
      })

      const data = await response.json()
      if (data.success) {
        setServerMessage(`Backup successful! Backup ID: ${data.backupId}`)
      }
    } catch (error) {
      setServerMessage("Backup failed. Check server connection.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleRestoreData = async () => {
    if (!confirm("Restore will overwrite current data. Continue?")) return
    
    setIsLoading(true)
    try {
      const response = await fetch(API.restoreData)
      const data = await response.json()
      
      if (data.success && data.trades) {
        localStorage.setItem('brfx_trades', JSON.stringify(data.trades))
        localStorage.setItem('brfx_settings', JSON.stringify(data.settings || {}))
        setServerMessage("Data restored successfully!")
        setTimeout(() => window.location.reload(), 1000)
      }
    } catch (error) {
      setServerMessage("Restore failed. Check server connection.")
    } finally {
      setIsLoading(false)
    }
  }

  const downloadLocalCSV = () => {
    try {
      const trades = JSON.parse(localStorage.getItem('brfx_trades') || '[]')
      if (trades.length === 0) {
        setServerMessage("No trades to export")
        return
      }

      // Create CSV headers
      const headers = [
        'ID', 'Date', 'Asset', 'Direction', 'Result',
        'Entry Price', 'Exit Price', 'Stop Loss', 'Take Profit',
        'P&L', 'Realized P&L', 'R:R Ratio', 'Risk %',
        'Duration Hours', 'Duration Minutes', 'Setup Type',
        'Market Condition', 'Session', 'News Event', 'News Name',
        'Emotion', 'Followed Plan', 'Impulsive Entry', 'Early Entry',
        'Late Entry', 'Early Exit', 'Late Exit', 'What Went Right',
        'What Went Wrong', 'General Notes', 'Improvement Notes',
        'Used Timeframes'
      ]

      // Convert trades to CSV rows
      const csvRows = trades.map((trade: any) => [
        trade.id || '',
        trade.date || '',
        trade.asset || '',
        trade.direction || '',
        trade.result || '',
        trade.entryPrice || '',
        trade.exitPrice || '',
        trade.stopLossPrice || '',
        trade.takeProfitPrice || '',
        trade.pnl || '',
        trade.realizedPnl || '',
        trade.rrRatio || '',
        trade.riskPercent || '',
        trade.durationHours || '',
        trade.durationMinutes || '',
        trade.setupType || '',
        trade.marketCondition || '',
        trade.session || '',
        trade.isNewsEvent ? 'Yes' : 'No',
        trade.newsName || '',
        trade.emotion || '',
        trade.followedPlan ? 'Yes' : 'No',
        trade.impulsiveEntry ? 'Yes' : 'No',
        trade.earlyEntry ? 'Yes' : 'No',
        trade.lateEntry ? 'Yes' : 'No',
        trade.earlyExit ? 'Yes' : 'No',
        trade.lateExit ? 'Yes' : 'No',
        `"${(trade.whatWentRight || '').replace(/"/g, '""')}"`,
        `"${(trade.whatWentWrong || '').replace(/"/g, '""')}"`,
        `"${(trade.generalNotes || '').replace(/"/g, '""')}"`,
        `"${(trade.improvementNotes || '').replace(/"/g, '""')}"`,
        (trade.usedTimeframes || []).join(';')
      ])

      // Combine headers and rows
      const csvContent = [
        headers.join(','),
        ...csvRows.map((row: any[]) => row.join(','))
      ].join('\n')

      // Create download
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `brfx_trades_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      
      setServerMessage(`Exported ${trades.length} trades to CSV`)
    } catch (error) {
      setServerMessage("Failed to export CSV")
    }
  }

  const handleSetStartingBalance = () => {
    const balance = parseFloat(newBalance)
    if (!isNaN(balance) && balance >= 0) {
      if (onSetStartingBalance) {
        onSetStartingBalance(balance)
      }
      
      // Save to localStorage
      const settings = JSON.parse(localStorage.getItem('brfx_settings') || '{}')
      settings.startingBalance = balance
      localStorage.setItem('brfx_settings', JSON.stringify(settings))
      
      setShowBalanceModal(false)
      setServerMessage(`Starting balance set to $${balance.toFixed(2)}`)
    }
  }

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await fetch(API.getSettings)
        const data = await response.json()
        if (data.startingBalance && onSetStartingBalance) {
          onSetStartingBalance(data.startingBalance)
        }
      } catch (error) {
        // Use local storage as fallback
        const settings = JSON.parse(localStorage.getItem('brfx_settings') || '{}')
        if (settings.startingBalance && onSetStartingBalance) {
          onSetStartingBalance(settings.startingBalance)
        }
      }
    }
    
    loadSettings()
  }, [])

  return (
    <>
      <header className={darkMode ? 'bg-black text-gray-300' : 'bg-gray-50 text-gray-900'}>
        <div className="flex items-center justify-between px-8 pt-6">
          <div className="flex items-baseline">
            <div className="text-3xl font-bold tracking-tight">
              <span className={darkMode ? 'text-white' : 'text-gray-900'}>BRFX</span>
              <span className="text-amber-500 ml-3">TRADING JOURNAL</span>
            </div>
            <div className={`ml-6 text-sm font-mono tracking-wide italic ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              PROFESSIONAL PERFORMANCE ANALYTICS & JOURNALING
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Starting Balance Display */}
            <div 
              className={`px-3 py-2 rounded cursor-pointer hover:opacity-90 transition ${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-200 text-gray-700'}`}
              onClick={() => setShowBalanceModal(true)}
              title="Click to change starting balance"
            >
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                <span className="font-bold">${startingBalance.toFixed(2)}</span>
                <span className="text-xs opacity-75">Starting</span>
              </div>
            </div>
            
            <button 
              onClick={onAddTradeClick}
              className="px-4 py-2 bg-amber-500 text-black font-semibold rounded text-sm hover:bg-amber-400 transition flex items-center gap-2"
            >
              <span className="text-lg">+</span>
              ADD TRADE
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 rounded text-lg transition flex items-center justify-center ${darkMode ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'}`}
                disabled={isLoading}
              >
                {isLoading ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <Settings className="w-5 h-5" />
                )}
              </button>
              
              {showSettings && (
                <div className={`absolute right-0 mt-2 w-64 border rounded shadow-lg z-50 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`}>
                  {/* Server Message */}
                  {serverMessage && (
                    <div className={`px-4 py-2 text-xs border-b ${darkMode ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-600'}`}>
                      {serverMessage}
                    </div>
                  )}
                  
                  {/* Export Options */}
                  <div className="py-2">
                    <div className={`px-4 py-2 text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                      Export Data
                    </div>
                    <button 
                      onClick={handleDownloadCSV}
                      className={`flex items-center w-full px-4 py-3 text-sm transition ${darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-700 hover:bg-gray-100'}`}
                      disabled={isLoading}
                    >
                      <FileSpreadsheet className="w-4 h-4 mr-3" />
                      Download CSV
                    </button>
                    <button 
                      onClick={handleDownloadPDF}
                      className={`flex items-center w-full px-4 py-3 text-sm transition ${darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-700 hover:bg-gray-100'}`}
                      disabled={isLoading}
                    >
                      <FileText className="w-4 h-4 mr-3" />
                      Download PDF Report
                    </button>
                  </div>
                  
                  <div className={`h-px ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                  
                  {/* Backup/Restore */}
                  <div className="py-2">
                    <div className={`px-4 py-2 text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                      Server Sync
                    </div>
                    <button 
                      onClick={handleBackupData}
                      className={`flex items-center w-full px-4 py-3 text-sm transition ${darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-700 hover:bg-gray-100'}`}
                      disabled={isLoading}
                    >
                      <Upload className="w-4 h-4 mr-3" />
                      Backup to Server
                    </button>
                    <button 
                      onClick={handleRestoreData}
                      className={`flex items-center w-full px-4 py-3 text-sm transition ${darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-700 hover:bg-gray-100'}`}
                      disabled={isLoading}
                    >
                      <Download className="w-4 h-4 mr-3" />
                      Restore from Server
                    </button>
                  </div>
                  
                  <div className={`h-px ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                  
                  {/* Danger Zone */}
                  <div className="py-2">
                    <div className={`px-4 py-2 text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-red-500' : 'text-red-600'}`}>
                      Danger Zone
                    </div>
                    <button 
                      onClick={handleResetJournal}
                      className={`flex items-center w-full px-4 py-3 text-sm transition ${darkMode ? 'text-red-400 hover:bg-gray-800' : 'text-red-600 hover:bg-gray-100'}`}
                      disabled={isLoading}
                    >
                      <Trash2 className="w-4 h-4 mr-3" />
                      Reset Journal
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <button 
              onClick={onToggleDarkMode}
              className={`p-2 rounded text-lg transition ${darkMode ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'}`}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="h-0.5 bg-amber-500 mx-8 mt-0.5"></div>

        <div className="pl-8 mt-2">
          <Tabs defaultValue="overview" onValueChange={onTabChange} className="w-full">
            <TabsList className={`inline-flex justify-start rounded-none border-b bg-transparent p-0 h-auto min-w-0 ${darkMode ? 'border-gray-800' : 'border-gray-300'}`}>
              <TabsTrigger value="overview" className={`rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:bg-transparent data-[state=active]:text-amber-500 px-8 py-3 uppercase text-sm font-bold tracking-widest ${darkMode ? '' : 'text-gray-700'}`}>
                <LayoutDashboard className="w-5 h-5 mr-2" /> OVERVIEW
              </TabsTrigger>
              <TabsTrigger value="analytics" className={`rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:bg-transparent data-[state=active]:text-amber-500 px-8 py-3 uppercase text-sm font-bold tracking-widest ${darkMode ? '' : 'text-gray-700'}`}>
                <LineChart className="w-5 h-5 mr-2" /> ANALYTICS
              </TabsTrigger>
              <TabsTrigger value="psychology" className={`rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:bg-transparent data-[state=active]:text-amber-500 px-8 py-3 uppercase text-sm font-bold tracking-widest ${darkMode ? '' : 'text-gray-700'}`}>
                <Brain className="w-5 h-5 mr-2" /> PSYCHOLOGY
              </TabsTrigger>
              <TabsTrigger value="journal" className={`rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:bg-transparent data-[state=active]:text-amber-500 px-8 py-3 uppercase text-sm font-bold tracking-widest ${darkMode ? '' : 'text-gray-700'}`}>
                <List className="w-5 h-5 mr-2" /> JOURNAL
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </header>

      {/* Starting Balance Modal */}
      {showBalanceModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`rounded-lg w-full max-w-md ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <DollarSign className="w-6 h-6 text-amber-500" />
                <h3 className="text-lg font-bold">Set Starting Balance</h3>
              </div>
              
              <p className="mb-6 text-sm opacity-75">
                This balance will be used as the starting point for all equity calculations. 
                Current equity will be calculated as: Starting Balance + Total P&L
              </p>
              
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Starting Balance ($)</label>
                <input
                  type="number"
                  value={newBalance}
                  onChange={(e) => setNewBalance(e.target.value)}
                  className={`w-full px-4 py-3 text-lg font-mono rounded border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                  placeholder="10000.00"
                  step="0.01"
                  min="0"
                />
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowBalanceModal(false)}
                  className={`px-4 py-2 rounded ${darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-200 hover:bg-gray-300'}`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSetStartingBalance}
                  className="px-4 py-2 bg-amber-500 text-black font-semibold rounded hover:bg-amber-400"
                >
                  Set Balance
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Header