export interface Trade {
  id: string
  date: string
  asset: string
  direction: 'Long' | 'Short'
  result: 'Win' | 'Loss' | 'BE'
  entryPrice: number
  exitPrice: number
  pnl: number
  quantity: number
  session: 'Asian' | 'London' | 'NY' | 'Overlapping' | 'Other'
  setupType: 'Breakout' | 'Reversal' | 'Trend Following' | 'Pullback' | 'Scalp' | 'News' | 'Other'
  timeframe: '1D' | '4H' | '1H' | '30M' | '15M' | '5M' | '1M'
  emotion: 'Confident' | 'Fearful' | 'Greedy' | 'Calm' | 'Reckless' | 'Anxious' | 'Patient'
  notes: string
  durationHours: number
  durationMinutes: number
  stopLossPrice?: number
  takeProfitPrice?: number
}