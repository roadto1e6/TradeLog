use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Position {
    pub id: i64,
    pub code: String,
    pub name: String,
    pub quantity: i32,
    pub cost_price: f64,
    pub buy_reason: Option<String>,
    pub target_price: Option<f64>,
    pub take_profit: Option<f64>,
    pub stop_loss: Option<f64>,
    pub resistance: Option<String>,
    pub support: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PositionWithProfit {
    #[serde(flatten)]
    pub position: Position,
    pub current_price: f64,
    pub profit_amount: f64,
    pub profit_percent: f64,
    pub market_value: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Trade {
    pub id: i64,
    pub date: String,
    pub code: String,
    pub name: String,
    pub direction: String, // "buy" or "sell"
    pub price: f64,
    pub quantity: i32,
    pub reason: Option<String>,
    pub emotion: Option<String>,
    pub remark: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewTrade {
    pub date: String,
    pub code: String,
    pub name: String,
    pub direction: String,
    pub price: f64,
    pub quantity: i32,
    pub reason: Option<String>,
    pub emotion: Option<String>,
    pub remark: Option<String>,
    // Position update fields (only for buy)
    pub buy_reason: Option<String>,
    pub target_price: Option<f64>,
    pub take_profit: Option<f64>,
    pub stop_loss: Option<f64>,
    pub resistance: Option<String>,
    pub support: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KLineData {
    pub date: String,
    pub open: f64,
    pub close: f64,
    pub high: f64,
    pub low: f64,
    pub volume: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TradeMarker {
    pub date: String,
    pub price: f64,
    pub direction: String,
    pub quantity: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AccountSummary {
    pub total_market_value: f64,
    pub total_cost: f64,
    pub total_profit: f64,
    pub total_profit_percent: f64,
    pub position_count: i32,
}
