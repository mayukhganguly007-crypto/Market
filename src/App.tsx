import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Globe, 
  BarChart3, 
  Wallet, 
  ArrowRightLeft, 
  RefreshCcw, 
  AlertCircle,
  Coins,
  ChevronRight,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { getCurrencyAnalysis, getStockMarketPredictions } from './lib/gemini';
import { INDIAN_SUBCONTINENT_COUNTRIES, MAJOR_CURRENCIES } from './constants';
import { cn } from './lib/utils';

export default function App() {
  const [currencyData, setCurrencyData] = useState<any[]>([]);
  const [stockPredictions, setStockPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'predictions' | 'trade'>('overview');
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [tradeAmount, setTradeAmount] = useState('');
  const [trades, setTrades] = useState<any[]>([]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const currencies = MAJOR_CURRENCIES.map(c => c.code);
      const analysis = await getCurrencyAnalysis(currencies);
      setCurrencyData(analysis);

      const countries = INDIAN_SUBCONTINENT_COUNTRIES.map(c => c.name);
      const predictions = await getStockMarketPredictions(countries, analysis);
      setStockPredictions(predictions);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch AI predictions. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTrade = (type: 'buy' | 'sell') => {
    if (!tradeAmount || isNaN(Number(tradeAmount))) return;
    
    const newTrade = {
      id: Math.random().toString(36).substr(2, 9),
      currency: selectedCurrency,
      amount: Number(tradeAmount),
      type,
      timestamp: new Date(),
      status: 'completed'
    };
    
    setTrades([newTrade, ...trades]);
    setTradeAmount('');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 font-sans selection:bg-blue-500/30">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">Market Predictor <span className="text-blue-500">& Currency</span></span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <button 
                onClick={() => setActiveTab('overview')}
                className={cn("text-sm font-medium transition-colors hover:text-blue-400", activeTab === 'overview' ? "text-blue-500" : "text-gray-400")}
              >
                Overview
              </button>
              <button 
                onClick={() => setActiveTab('predictions')}
                className={cn("text-sm font-medium transition-colors hover:text-blue-400", activeTab === 'predictions' ? "text-blue-500" : "text-gray-400")}
              >
                Stock Predictions
              </button>
              <button 
                onClick={() => setActiveTab('trade')}
                className={cn("text-sm font-medium transition-colors hover:text-blue-400", activeTab === 'trade' ? "text-blue-500" : "text-gray-400")}
              >
                Trade & Book
              </button>
            </div>
            <button 
              onClick={fetchData}
              disabled={loading}
              className="p-2 rounded-full hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              <RefreshCcw className={cn("w-5 h-5 text-gray-400", loading && "animate-spin")} />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
            <AlertCircle className="w-5 h-5" />
            <p>{error}</p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4" />
              <p className="text-gray-400 font-medium">Analyzing global markets with AI...</p>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* Currency Strength Chart */}
                  <section className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h2 className="text-2xl font-bold text-white">Global Currency Strength</h2>
                        <p className="text-gray-400 text-sm mt-1">AI-driven analysis of major world currencies</p>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
                        <Globe className="w-4 h-4 text-blue-400" />
                        <span className="text-xs font-medium text-blue-400">Live AI Analysis</span>
                      </div>
                    </div>
                    
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={currencyData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                          <XAxis 
                            dataKey="code" 
                            stroke="#666" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false} 
                          />
                          <YAxis 
                            stroke="#666" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false} 
                            domain={[0, 100]}
                          />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                            itemStyle={{ color: '#fff' }}
                          />
                          <Bar dataKey="strength" radius={[4, 4, 0, 0]}>
                            {currencyData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={entry.strength > 70 ? '#10b981' : entry.strength > 40 ? '#3b82f6' : '#ef4444'} 
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                      {currencyData.map((currency) => (
                        <div key={currency.code} className="p-4 bg-white/5 border border-white/10 rounded-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-lg font-bold text-white">{currency.code}</span>
                            {currency.trend === 'up' ? (
                              <TrendingUp className="w-4 h-4 text-emerald-500" />
                            ) : currency.trend === 'down' ? (
                              <TrendingDown className="w-4 h-4 text-red-500" />
                            ) : (
                              <div className="w-4 h-4 bg-gray-500 rounded-full opacity-50" />
                            )}
                          </div>
                          <p className="text-xs text-gray-400 leading-relaxed">{currency.reason}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'predictions' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Indian Subcontinent Predictions */}
                    <div className="space-y-6">
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-6 h-6 text-blue-500" />
                        Indian Subcontinent Outlook
                      </h2>
                      <div className="grid gap-4">
                        {stockPredictions.map((prediction) => (
                          <motion.div 
                            key={prediction.country}
                            whileHover={{ scale: 1.01 }}
                            className="p-5 bg-white/5 border border-white/10 rounded-2xl group transition-all hover:border-blue-500/30"
                          >
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h3 className="text-lg font-bold text-white">{prediction.country}</h3>
                                <p className="text-xs text-gray-500">Market Index: {INDIAN_SUBCONTINENT_COUNTRIES.find(c => c.name === prediction.country)?.index}</p>
                              </div>
                              <div className={cn(
                                "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                                prediction.sentiment === 'bullish' ? "bg-emerald-500/10 text-emerald-500" :
                                prediction.sentiment === 'bearish' ? "bg-red-500/10 text-red-500" :
                                "bg-gray-500/10 text-gray-500"
                              )}>
                                {prediction.sentiment}
                              </div>
                            </div>
                            <p className="text-sm text-gray-300 leading-relaxed mb-4">
                              {prediction.prediction}
                            </p>
                            <div className="flex items-center gap-4">
                              <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-blue-500 rounded-full" 
                                  style={{ width: `${prediction.impactFactor * 100}%` }}
                                />
                              </div>
                              <span className="text-[10px] font-medium text-gray-500 uppercase tracking-widest">Impact Factor</span>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Market Correlation Analysis */}
                    <div className="space-y-6">
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Info className="w-6 h-6 text-blue-500" />
                        AI Correlation Insights
                      </h2>
                      <div className="p-6 bg-blue-600/10 border border-blue-500/20 rounded-2xl">
                        <h4 className="text-blue-400 font-bold mb-4">Why Currency Strength Matters?</h4>
                        <ul className="space-y-4">
                          <li className="flex gap-3">
                            <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0 mt-0.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            </div>
                            <p className="text-sm text-gray-300">Stronger global currencies (like USD) often lead to capital outflows from emerging markets in the Indian Subcontinent.</p>
                          </li>
                          <li className="flex gap-3">
                            <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0 mt-0.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            </div>
                            <p className="text-sm text-gray-300">Import-dependent economies like Sri Lanka and Pakistan are highly sensitive to currency fluctuations affecting their stock indices.</p>
                          </li>
                          <li className="flex gap-3">
                            <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0 mt-0.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            </div>
                            <p className="text-sm text-gray-300">India's IT sector often benefits from a weaker INR against the USD, providing a unique inverse correlation in the NIFTY 50.</p>
                          </li>
                        </ul>
                      </div>
                      
                      {/* Visual Correlation Map */}
                      <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                        <h4 className="text-white font-bold mb-6">Market Sentiment Heatmap</h4>
                        <div className="grid grid-cols-2 gap-4">
                          {stockPredictions.map((p) => (
                            <div key={p.country} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                              <span className="text-sm text-gray-400">{p.country}</span>
                              <div className={cn(
                                "w-3 h-3 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.5)]",
                                p.sentiment === 'bullish' ? "bg-emerald-500 shadow-emerald-500/50" :
                                p.sentiment === 'bearish' ? "bg-red-500 shadow-red-500/50" :
                                "bg-gray-500 shadow-gray-500/50"
                              )} />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'trade' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Trading Interface */}
                  <div className="lg:col-span-2 space-y-8">
                    <section className="bg-white/5 border border-white/10 rounded-2xl p-8">
                      <div className="flex items-center gap-3 mb-8">
                        <ArrowRightLeft className="w-6 h-6 text-blue-500" />
                        <h2 className="text-2xl font-bold text-white">Trade & Book Currency</h2>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Select Currency</label>
                            <select 
                              value={selectedCurrency}
                              onChange={(e) => setSelectedCurrency(e.target.value)}
                              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                            >
                              {MAJOR_CURRENCIES.map(c => (
                                <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
                              ))}
                              {INDIAN_SUBCONTINENT_COUNTRIES.map(c => (
                                <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Amount</label>
                            <div className="relative">
                              <input 
                                type="text"
                                value={tradeAmount}
                                onChange={(e) => setTradeAmount(e.target.value)}
                                placeholder="0.00"
                                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                              />
                              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-bold">
                                {selectedCurrency}
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <button 
                              onClick={() => handleTrade('buy')}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all active:scale-95"
                            >
                              Buy
                            </button>
                            <button 
                              onClick={() => handleTrade('sell')}
                              className="bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-all active:scale-95"
                            >
                              Sell
                            </button>
                          </div>
                        </div>

                        <div className="p-6 bg-blue-600/5 border border-blue-500/10 rounded-2xl flex flex-col justify-center">
                          <div className="flex items-center gap-2 text-blue-400 mb-4">
                            <Info className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-widest">Booking Info</span>
                          </div>
                          <p className="text-sm text-gray-400 leading-relaxed mb-6">
                            Booking currency via third-party partners allows you to lock in the current AI-predicted rate for up to 24 hours.
                          </p>
                          <button className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium py-3 rounded-xl transition-all group">
                            Book via Partner App
                            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </button>
                        </div>
                      </div>
                    </section>

                    {/* Recent Activity */}
                    <section className="bg-white/5 border border-white/10 rounded-2xl p-8">
                      <h3 className="text-xl font-bold text-white mb-6">Recent Activity</h3>
                      {trades.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                          <RefreshCcw className="w-8 h-8 mx-auto mb-4 opacity-20" />
                          <p>No recent trades found</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {trades.map((trade) => (
                            <div key={trade.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                              <div className="flex items-center gap-4">
                                <div className={cn(
                                  "w-10 h-10 rounded-full flex items-center justify-center",
                                  trade.type === 'buy' ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                                )}>
                                  {trade.type === 'buy' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                                </div>
                                <div>
                                  <p className="text-white font-bold">{trade.type === 'buy' ? 'Bought' : 'Sold'} {trade.currency}</p>
                                  <p className="text-xs text-gray-500">{trade.timestamp.toLocaleTimeString()}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-white font-mono">{trade.amount.toLocaleString()} {trade.currency}</p>
                                <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-tighter">Completed</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>

                  {/* Wallet Summary */}
                  <div className="space-y-8">
                    <section className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 shadow-xl shadow-blue-500/20">
                      <div className="flex items-center justify-between mb-8">
                        <Wallet className="w-8 h-8 text-white/80" />
                        <Coins className="w-6 h-6 text-white/40" />
                      </div>
                      <p className="text-white/60 text-sm font-medium mb-1">Total Balance (USD)</p>
                      <h3 className="text-4xl font-bold text-white tracking-tight mb-8">$42,500.00</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm">
                          <p className="text-white/40 text-[10px] font-bold uppercase mb-1">Profit</p>
                          <p className="text-emerald-400 font-bold">+$2,410</p>
                        </div>
                        <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm">
                          <p className="text-white/40 text-[10px] font-bold uppercase mb-1">Active Trades</p>
                          <p className="text-white font-bold">3</p>
                        </div>
                      </div>
                    </section>

                    <section className="bg-white/5 border border-white/10 rounded-2xl p-6">
                      <h4 className="text-white font-bold mb-4">Market Status</h4>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">Forex Market</span>
                          <span className="text-emerald-500 font-bold">Open</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">NSE (India)</span>
                          <span className="text-red-500 font-bold">Closed</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">KSE (Pakistan)</span>
                          <span className="text-red-500 font-bold">Closed</span>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-white/10 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4 opacity-50">
            <BarChart3 className="w-5 h-5" />
            <span className="font-bold">Market Predictor</span>
          </div>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            Powered by Gemini AI. Predictions are based on historical data and current market sentiment. Always conduct your own research before trading.
          </p>
        </div>
      </footer>
    </div>
  );
}
