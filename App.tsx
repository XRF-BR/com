import { useState } from "react"
import Header from "./components/Header"
import AddTradeModal from "./components/AddTradeModal"
import Overview from "./components/Overview"
import Analytics from "./components/Analytics"
import Psychology from "./components/Psychology"
import Journal from "./components/Journal"

// Update Trade type to match AddTradeModal
interface Trade {
  id: string
  asset: string
  date: string
  direction: 'Long' | 'Short'
  result: 'Win' | 'Loss' | 'BE'
  durationHours: number
  durationMinutes: number
  entryPrice: number
  exitPrice: number
  stopLossPrice?: number
  takeProfitPrice?: number
  realizedPnl: number
  pnl: number
  rrRatio?: number
  riskPercent?: number
  setupType?: string
  marketCondition?: string
  usedTimeframes?: string[]
  session?: 'Asian' | 'London' | 'NY' | 'Other'
  isNewsEvent?: boolean
  newsName?: string
  emotion?: 'Confident' | 'Calm' | 'Anxious' | 'Fearful' | 'Greedy' | 'Reckless' | 'Patient'
  followedPlan?: boolean
  impulsiveEntry?: boolean
  earlyExit?: boolean
  whatWentRight?: string
  whatWentWrong?: string
  generalNotes?: string
  improvementNotes?: string
}

function App() {
  // EMPTY ARRAY - NO SAMPLE DATA
  const [trades, setTrades] = useState<Trade[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")
  const [darkMode, setDarkMode] = useState(true)
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null)

  const handleAddTrade = (tradeData: any) => {
    const newTrade: Trade = {
      ...tradeData,
      id: Date.now().toString(),
      pnl: tradeData.realizedPnl || 0
    }
    
    if (editingTrade) {
      // Update existing trade
      setTrades(trades.map(t => t.id === editingTrade.id ? newTrade : t))
      setEditingTrade(null)
    } else {
      // Add new trade
      setTrades([...trades, newTrade])
    }
    
    setShowAddModal(false)
  }

  const handleEditTrade = (trade: Trade) => {
    setEditingTrade(trade)
    setShowAddModal(true)
  }

  const handleDeleteTrade = (id: string) => {
    setTrades(trades.filter(t => t.id !== id))
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return <Overview trades={trades} darkMode={darkMode} />
      case "analytics":
        return <Analytics trades={trades} darkMode={darkMode} />
      case "psychology":
        return <Psychology trades={trades} darkMode={darkMode} />
      case "journal":
        return <Journal 
          trades={trades} 
          darkMode={darkMode}
          onEditTrade={handleEditTrade}
          onDeleteTrade={handleDeleteTrade}
        />
      default:
        return <Overview trades={trades} darkMode={darkMode} />
    }
  }

  return (
    <div className={`min-h-screen transition-colors duration-200 ${darkMode ? 'bg-black' : 'bg-gray-50'}`}>
      <Header 
        onAddTradeClick={() => setShowAddModal(true)}
        onTabChange={setActiveTab}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      />
      
      {(showAddModal || editingTrade) && (
        <AddTradeModal
          onSave={handleAddTrade}
          onClose={() => {
            setShowAddModal(false)
            setEditingTrade(null)
          }}
          // If you want to pass initial data for editing, update AddTradeModal to accept it
        />
      )}

      <main className="p-8">
        {renderTabContent()}
      </main>
    </div>
  )
}

export default App