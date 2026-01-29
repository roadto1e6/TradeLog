import { invoke } from "@tauri-apps/api/core";
import type {
  PositionWithProfit,
  Trade,
  NewTrade,
  KLineData,
  TradeMarker,
  AccountSummary,
  WatchItem,
} from "./types";

// Mock data for development without Tauri backend
const mockPositions: PositionWithProfit[] = [
  // 持仓中
  {
    id: 1,
    code: "600519",
    name: "贵州茅台",
    quantity: 100,
    cost_price: 1680.50,
    buy_reason: "白酒龙头，业绩稳定增长，春节前布局",
    target_price: 1900,
    take_profit: 1850,
    stop_loss: 1580,
    resistance: "1800, 1850, 1900",
    support: "1650, 1600, 1550",
    created_at: "2024-01-15 10:30:00",
    updated_at: "2024-01-20 14:20:00",
    current_price: 1725.80,
    profit_amount: 4530,
    profit_percent: 2.69,
    market_value: 172580,
  },
  {
    id: 2,
    code: "300750",
    name: "宁德时代",
    quantity: 200,
    cost_price: 185.20,
    buy_reason: "新能源龙头，储能业务增长迅速",
    target_price: 220,
    take_profit: 210,
    stop_loss: 170,
    resistance: "195, 205, 220",
    support: "180, 175, 165",
    created_at: "2024-01-10 09:35:00",
    updated_at: "2024-01-18 11:00:00",
    current_price: 192.50,
    profit_amount: 1460,
    profit_percent: 3.94,
    market_value: 38500,
  },
  {
    id: 3,
    code: "002594",
    name: "比亚迪",
    quantity: 300,
    cost_price: 225.80,
    buy_reason: "新能源汽车销量持续增长，海外市场拓展顺利",
    target_price: 280,
    take_profit: 260,
    stop_loss: 200,
    resistance: "240, 255, 280",
    support: "220, 210, 195",
    created_at: "2024-01-08 14:20:00",
    updated_at: "2024-01-19 10:15:00",
    current_price: 218.30,
    profit_amount: -2250,
    profit_percent: -3.32,
    market_value: 65490,
  },
  // 已清仓
  {
    id: 4,
    code: "000858",
    name: "五粮液",
    quantity: 0,
    cost_price: 155.00,
    buy_reason: "白酒板块联动",
    target_price: 180,
    take_profit: 175,
    stop_loss: 145,
    resistance: null,
    support: null,
    created_at: "2023-12-01 10:00:00",
    updated_at: "2024-01-05 14:30:00",
    current_price: 162.50,
    profit_amount: 1500, // 历史盈利
    profit_percent: 4.84,
    market_value: 0,
  },
  {
    id: 5,
    code: "601318",
    name: "中国平安",
    quantity: 0,
    cost_price: 45.20,
    buy_reason: "保险龙头，估值修复",
    target_price: 55,
    take_profit: 52,
    stop_loss: 42,
    resistance: null,
    support: null,
    created_at: "2023-11-15 09:30:00",
    updated_at: "2023-12-20 11:00:00",
    current_price: 48.80,
    profit_amount: -720,
    profit_percent: -3.98,
    market_value: 0,
  },
];

const mockWatchList: WatchItem[] = [
  {
    id: 1,
    code: "000333",
    name: "美的集团",
    current_price: 62.30,
    buy_range_low: 56,
    buy_range_high: 60,
    target_price_1: 68,
    target_price_2: 75,
    stop_loss: 52,
    note: "等回调到60以下再考虑，家电龙头",
    created_at: "2024-01-18 09:00:00",
  },
  {
    id: 2,
    code: "000651",
    name: "格力电器",
    current_price: 38.50,
    buy_range_low: 33,
    buy_range_high: 36,
    target_price_1: 42,
    target_price_2: 48,
    stop_loss: 30,
    note: "关注空调销售数据",
    created_at: "2024-01-15 14:00:00",
  },
  {
    id: 3,
    code: "600036",
    name: "招商银行",
    current_price: 34.20,
    buy_range_low: 30,
    buy_range_high: 33,
    target_price_1: 38,
    target_price_2: 42,
    stop_loss: 28,
    note: "银行股估值低，等待催化剂",
    created_at: "2024-01-10 10:30:00",
  },
];

const mockTrades: Trade[] = [
  // 持仓中股票的交易
  {
    id: 1,
    date: "2024-01-20",
    code: "600519",
    name: "贵州茅台",
    direction: "buy",
    price: 1680.50,
    quantity: 50,
    reason: "回调到支撑位，加仓",
    emotion: "冷静",
    remark: "按计划执行",
    created_at: "2024-01-20 14:20:00",
  },
  {
    id: 2,
    date: "2024-01-18",
    code: "300750",
    name: "宁德时代",
    direction: "buy",
    price: 188.00,
    quantity: 100,
    reason: "突破盘整区间",
    emotion: "乐观",
    remark: null,
    created_at: "2024-01-18 11:00:00",
  },
  {
    id: 3,
    date: "2024-01-15",
    code: "600519",
    name: "贵州茅台",
    direction: "buy",
    price: 1680.50,
    quantity: 50,
    reason: "春节行情启动，白酒板块看好",
    emotion: "冷静",
    remark: "首次建仓",
    created_at: "2024-01-15 10:30:00",
  },
  {
    id: 4,
    date: "2024-01-12",
    code: "002594",
    name: "比亚迪",
    direction: "sell",
    price: 235.00,
    quantity: 100,
    reason: "部分止盈",
    emotion: "满足",
    remark: "减仓1/4",
    created_at: "2024-01-12 14:50:00",
  },
  {
    id: 5,
    date: "2024-01-10",
    code: "300750",
    name: "宁德时代",
    direction: "buy",
    price: 182.40,
    quantity: 100,
    reason: "储能订单超预期",
    emotion: "兴奋",
    remark: "首次建仓",
    created_at: "2024-01-10 09:35:00",
  },
  {
    id: 6,
    date: "2024-01-08",
    code: "002594",
    name: "比亚迪",
    direction: "buy",
    price: 225.80,
    quantity: 400,
    reason: "12月销量数据亮眼",
    emotion: "冷静",
    remark: "首次建仓",
    created_at: "2024-01-08 14:20:00",
  },
  // 已清仓股票的交易
  {
    id: 7,
    date: "2024-01-05",
    code: "000858",
    name: "五粮液",
    direction: "sell",
    price: 162.50,
    quantity: 200,
    reason: "止盈离场",
    emotion: "满意",
    remark: "完成清仓",
    created_at: "2024-01-05 14:30:00",
  },
  {
    id: 8,
    date: "2023-12-01",
    code: "000858",
    name: "五粮液",
    direction: "buy",
    price: 155.00,
    quantity: 200,
    reason: "白酒板块联动",
    emotion: "冷静",
    remark: "首次建仓",
    created_at: "2023-12-01 10:00:00",
  },
  {
    id: 9,
    date: "2023-12-20",
    code: "601318",
    name: "中国平安",
    direction: "sell",
    price: 43.40,
    quantity: 200,
    reason: "止损离场",
    emotion: "失落",
    remark: "完成清仓",
    created_at: "2023-12-20 11:00:00",
  },
  {
    id: 10,
    date: "2023-11-15",
    code: "601318",
    name: "中国平安",
    direction: "buy",
    price: 45.20,
    quantity: 200,
    reason: "保险龙头，估值修复",
    emotion: "期待",
    remark: "首次建仓",
    created_at: "2023-11-15 09:30:00",
  },
];

function generateMockKlineData(code: string, basePrice: number, days: number): KLineData[] {
  const data: KLineData[] = [];
  let price = basePrice * 0.9;
  const today = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    if (date.getDay() === 0 || date.getDay() === 6) continue;

    const dateStr = date.toISOString().split("T")[0];
    const change = (Math.random() - 0.48) * 0.06;
    const open = price;
    const close = price * (1 + change);
    const high = Math.max(open, close) * (1 + Math.random() * 0.02);
    const low = Math.min(open, close) * (1 - Math.random() * 0.02);
    const volume = Math.floor(Math.random() * 80000 + 20000);

    data.push({
      date: dateStr,
      open: Math.round(open * 100) / 100,
      close: Math.round(close * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      volume,
    });

    price = close;
  }

  if (data.length > 0) {
    const lastClose = data[data.length - 1].close;
    const adjustment = basePrice / lastClose;
    data.forEach((item) => {
      item.open = Math.round(item.open * adjustment * 100) / 100;
      item.close = Math.round(item.close * adjustment * 100) / 100;
      item.high = Math.round(item.high * adjustment * 100) / 100;
      item.low = Math.round(item.low * adjustment * 100) / 100;
    });
  }

  return data;
}

const isTauri = typeof window !== "undefined" && "__TAURI__" in window;

// 获取持仓中的股票 (quantity > 0)
export async function getHoldingPositions(): Promise<PositionWithProfit[]> {
  const positions = await getPositions();
  return positions.filter((p) => p.quantity > 0);
}

// 获取已清仓的股票 (quantity = 0)
export async function getClosedPositions(): Promise<PositionWithProfit[]> {
  const positions = await getPositions();
  return positions.filter((p) => p.quantity === 0);
}

export async function getPositions(): Promise<PositionWithProfit[]> {
  if (!isTauri) return mockPositions;
  try {
    return await invoke("get_positions");
  } catch {
    return mockPositions;
  }
}

export async function getPosition(code: string): Promise<PositionWithProfit | null> {
  if (!isTauri) return mockPositions.find((p) => p.code === code) || null;
  try {
    return await invoke("get_position", { code });
  } catch {
    return mockPositions.find((p) => p.code === code) || null;
  }
}

export async function getPositionById(id: number): Promise<PositionWithProfit | null> {
  if (!isTauri) return mockPositions.find((p) => p.id === id) || null;
  try {
    return await invoke("get_position_by_id", { id });
  } catch {
    return mockPositions.find((p) => p.id === id) || null;
  }
}

export async function addTrade(trade: NewTrade): Promise<number> {
  if (!isTauri) {
    console.log("Mock: Adding trade", trade);
    return Date.now();
  }
  return await invoke("add_trade", { trade });
}

export async function getTrades(code?: string): Promise<Trade[]> {
  if (!isTauri) {
    return code ? mockTrades.filter((t) => t.code === code) : mockTrades;
  }
  try {
    return await invoke("get_trades", { code: code || null });
  } catch {
    return code ? mockTrades.filter((t) => t.code === code) : mockTrades;
  }
}

export async function getStockName(code: string): Promise<string> {
  const stockNames: Record<string, string> = {
    "600519": "贵州茅台",
    "000858": "五粮液",
    "600036": "招商银行",
    "601318": "中国平安",
    "300750": "宁德时代",
    "002594": "比亚迪",
    "000333": "美的集团",
    "000651": "格力电器",
  };
  if (!isTauri) return stockNames[code] || `股票${code}`;
  try {
    return await invoke("get_stock_name", { code });
  } catch {
    return stockNames[code] || `股票${code}`;
  }
}

export async function getKlineData(
  code: string,
  basePrice: number,
  days?: number
): Promise<KLineData[]> {
  if (!isTauri) return generateMockKlineData(code, basePrice, days || 60);
  try {
    return await invoke("get_kline_data", { code, basePrice, days: days || null });
  } catch {
    return generateMockKlineData(code, basePrice, days || 60);
  }
}

// ========== Tushare API ==========

export async function setTushareToken(token: string): Promise<void> {
  if (!isTauri) {
    console.log("Mock: Setting Tushare token");
    return;
  }
  return await invoke("set_tushare_token", { token });
}

export async function getTushareToken(): Promise<string | null> {
  if (!isTauri) return null;
  try {
    return await invoke("get_tushare_token");
  } catch {
    return null;
  }
}

export async function fetchRealtimePrice(code: string): Promise<number | null> {
  if (!isTauri) return null;
  try {
    return await invoke("fetch_realtime_price", { code });
  } catch {
    return null;
  }
}

export async function fetchDailyKline(
  code: string,
  startDate?: string,
  endDate?: string
): Promise<KLineData[]> {
  if (!isTauri) return [];
  try {
    return await invoke("fetch_daily_kline", {
      code,
      startDate: startDate || null,
      endDate: endDate || null
    });
  } catch {
    return [];
  }
}

export async function fetchWeeklyKline(
  code: string,
  startDate?: string,
  endDate?: string
): Promise<KLineData[]> {
  if (!isTauri) return [];
  try {
    return await invoke("fetch_weekly_kline", {
      code,
      startDate: startDate || null,
      endDate: endDate || null
    });
  } catch {
    return [];
  }
}

export async function fetchMonthlyKline(
  code: string,
  startDate?: string,
  endDate?: string
): Promise<KLineData[]> {
  if (!isTauri) return [];
  try {
    return await invoke("fetch_monthly_kline", {
      code,
      startDate: startDate || null,
      endDate: endDate || null
    });
  } catch {
    return [];
  }
}

export async function fetchStockNameFromTushare(code: string): Promise<string | null> {
  if (!isTauri) return null;
  try {
    return await invoke("fetch_stock_name", { code });
  } catch {
    return null;
  }
}

// 获取交易日历
export async function fetchTradeCalendar(
  startDate: string,
  endDate: string,
  isOpen?: string // "0" 休市, "1" 交易
): Promise<string[]> {
  if (!isTauri) return [];
  try {
    return await invoke("fetch_trade_calendar", {
      startDate,
      endDate,
      isOpen: isOpen || null
    });
  } catch {
    return [];
  }
}

// 根据周期获取K线数据
export async function getKlineByPeriod(
  code: string,
  period: string, // "1D", "1W", "1M"
  basePrice: number,
  days?: number
): Promise<KLineData[]> {
  // 计算日期范围
  const today = new Date();
  const endDate = today.toISOString().split("T")[0].replace(/-/g, "");
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - (days || 90));
  const startDateStr = startDate.toISOString().split("T")[0].replace(/-/g, "");

  if (!isTauri) {
    return generateMockKlineData(code, basePrice, days || 90);
  }

  try {
    let data: KLineData[] = [];

    switch (period) {
      case "1W":
        data = await fetchWeeklyKline(code, startDateStr, endDate);
        break;
      case "1M":
        data = await fetchMonthlyKline(code, startDateStr, endDate);
        break;
      case "1D":
      default:
        data = await fetchDailyKline(code, startDateStr, endDate);
        break;
    }

    // 如果 Tushare 返回空数据，使用模拟数据
    if (data.length === 0) {
      return generateMockKlineData(code, basePrice, days || 90);
    }

    return data;
  } catch {
    return generateMockKlineData(code, basePrice, days || 90);
  }
}

export async function getCurrentPrice(code: string, costPrice: number): Promise<number> {
  if (!isTauri) {
    const variation = (Math.random() - 0.4) * 0.2;
    return Math.round(costPrice * (1 + variation) * 100) / 100;
  }
  return await invoke("get_current_price", { code, costPrice });
}

export async function getTradeMarkers(code: string): Promise<TradeMarker[]> {
  if (!isTauri) {
    return mockTrades
      .filter((t) => t.code === code)
      .map((t) => ({
        date: t.date,
        price: t.price,
        direction: t.direction,
        quantity: t.quantity,
      }));
  }
  try {
    return await invoke("get_trade_markers", { code });
  } catch {
    return mockTrades
      .filter((t) => t.code === code)
      .map((t) => ({
        date: t.date,
        price: t.price,
        direction: t.direction,
        quantity: t.quantity,
      }));
  }
}

export async function getAccountSummary(): Promise<AccountSummary> {
  if (!isTauri) {
    const holdingPositions = mockPositions.filter((p) => p.quantity > 0);
    const totalMarketValue = holdingPositions.reduce((sum, p) => sum + p.market_value, 0);
    const totalCost = holdingPositions.reduce((sum, p) => sum + p.cost_price * p.quantity, 0);
    const totalProfit = totalMarketValue - totalCost;
    return {
      total_market_value: Math.round(totalMarketValue * 100) / 100,
      total_cost: Math.round(totalCost * 100) / 100,
      total_profit: Math.round(totalProfit * 100) / 100,
      total_profit_percent: totalCost > 0 ? Math.round((totalProfit / totalCost) * 10000) / 100 : 0,
      position_count: holdingPositions.length,
    };
  }
  try {
    return await invoke("get_account_summary");
  } catch {
    const holdingPositions = mockPositions.filter((p) => p.quantity > 0);
    const totalMarketValue = holdingPositions.reduce((sum, p) => sum + p.market_value, 0);
    const totalCost = holdingPositions.reduce((sum, p) => sum + p.cost_price * p.quantity, 0);
    const totalProfit = totalMarketValue - totalCost;
    return {
      total_market_value: Math.round(totalMarketValue * 100) / 100,
      total_cost: Math.round(totalCost * 100) / 100,
      total_profit: Math.round(totalProfit * 100) / 100,
      total_profit_percent: totalCost > 0 ? Math.round((totalProfit / totalCost) * 10000) / 100 : 0,
      position_count: holdingPositions.length,
    };
  }
}

export async function updatePositionPlan(
  code: string,
  targetPrice?: number,
  takeProfit?: number,
  stopLoss?: number,
  resistance?: string,
  support?: string,
  buyReason?: string
): Promise<void> {
  if (!isTauri) {
    console.log("Mock: Updating position plan", { code, targetPrice, takeProfit, stopLoss, resistance, support, buyReason });
    return;
  }
  return await invoke("update_position_plan", {
    code,
    targetPrice: targetPrice || null,
    takeProfit: takeProfit || null,
    stopLoss: stopLoss || null,
    resistance: resistance || null,
    support: support || null,
    buyReason: buyReason || null,
  });
}

// 观察池 API
export async function getWatchList(): Promise<WatchItem[]> {
  if (!isTauri) return mockWatchList;
  try {
    return await invoke("get_watch_list");
  } catch {
    return mockWatchList;
  }
}

export async function addToWatchList(item: {
  code: string;
  name: string;
  buy_range_low: number | null;
  buy_range_high: number | null;
  target_price_1: number | null;
  target_price_2: number | null;
  stop_loss: number | null;
  note: string | null;
}): Promise<number> {
  if (!isTauri) {
    console.log("Mock: Adding to watch list", item);
    return Date.now();
  }
  return await invoke("add_to_watch_list", { item });
}

export async function getWatchItemById(id: number): Promise<WatchItem | null> {
  if (!isTauri) {
    return mockWatchList.find((w) => w.id === id) || null;
  }
  try {
    return await invoke("get_watch_item_by_id", { id });
  } catch {
    return mockWatchList.find((w) => w.id === id) || null;
  }
}

export async function updateWatchItem(
  id: number,
  item: {
    buy_range_low: number | null;
    buy_range_high: number | null;
    target_price_1: number | null;
    target_price_2: number | null;
    stop_loss: number | null;
    note: string | null;
  }
): Promise<void> {
  if (!isTauri) {
    console.log("Mock: Updating watch item", id, item);
    return;
  }
  return await invoke("update_watch_item", { id, item });
}

export async function removeFromWatchList(id: number): Promise<void> {
  if (!isTauri) {
    console.log("Mock: Removing from watch list", id);
    return;
  }
  return await invoke("remove_from_watch_list", { id });
}
