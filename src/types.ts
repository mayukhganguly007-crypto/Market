export interface CurrencyData {
  code: string;
  name: string;
  strength: number; // 0-100
  trend: 'up' | 'down' | 'stable';
  change: number;
}

export interface StockMarketData {
  country: string;
  index: string;
  prediction: string;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  impactFactor: number; // 0-1
}

export interface Trade {
  id: string;
  currency: string;
  amount: number;
  type: 'buy' | 'sell';
  timestamp: Date;
  status: 'completed' | 'pending';
}
