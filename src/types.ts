export interface Position {
  id: number;
  code: string;
  name: string;
  quantity: number;
  cost_price: number;
  buy_reason: string | null;
  target_price: number | null;
  take_profit: number | null;
  stop_loss: number | null;
  resistance: string | null;
  support: string | null;
  created_at: string;
  updated_at: string;
}

export interface PositionWithProfit {
  id: number;
  code: string;
  name: string;
  quantity: number;
  cost_price: number;
  buy_reason: string | null;
  target_price: number | null;
  take_profit: number | null;
  stop_loss: number | null;
  resistance: string | null;
  support: string | null;
  created_at: string;
  updated_at: string;
  current_price: number;
  profit_amount: number;
  profit_percent: number;
  market_value: number;
}

export interface Trade {
  id: number;
  date: string;
  code: string;
  name: string;
  direction: "buy" | "sell";
  price: number;
  quantity: number;
  reason: string | null;
  emotion: string | null;
  remark: string | null;
  created_at: string;
}

export interface NewTrade {
  date: string;
  code: string;
  name: string;
  direction: "buy" | "sell";
  price: number;
  quantity: number;
  reason?: string;
  emotion?: string;
  remark?: string;
  buy_reason?: string;
  target_price?: number;
  take_profit?: number;
  stop_loss?: number;
  resistance?: string;
  support?: string;
}

export interface KLineData {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
}

export interface TradeMarker {
  date: string;
  price: number;
  direction: string;
  quantity: number;
}

export interface AccountSummary {
  total_market_value: number;
  total_cost: number;
  total_profit: number;
  total_profit_percent: number;
  position_count: number;
}

export interface WatchItem {
  id: number;
  code: string;
  name: string;
  current_price: number;
  buy_range_low: number | null;
  buy_range_high: number | null;
  target_price_1: number | null;
  target_price_2: number | null;
  stop_loss: number | null;
  note: string | null;
  created_at: string;
}
