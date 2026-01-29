use crate::db::Database;
use crate::market;
use crate::tushare;
use crate::models::{AccountSummary, KLineData, NewTrade, Position, PositionWithProfit, Trade, TradeMarker};
use std::sync::Mutex;
use tauri::State;

pub struct AppState {
    pub db: Mutex<Database>,
    pub tushare_token: Mutex<Option<String>>,
}

#[tauri::command]
pub fn get_positions(state: State<AppState>) -> Result<Vec<PositionWithProfit>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let positions = db.get_positions().map_err(|e| e.to_string())?;

    let positions_with_profit: Vec<PositionWithProfit> = positions
        .into_iter()
        .map(|pos| {
            let current_price = if pos.cost_price > 0.0 {
                market::get_current_price(&pos.code, pos.cost_price)
            } else {
                0.0
            };

            let profit_amount = (current_price - pos.cost_price) * pos.quantity as f64;
            let profit_percent = if pos.cost_price > 0.0 {
                (current_price - pos.cost_price) / pos.cost_price * 100.0
            } else {
                0.0
            };
            let market_value = current_price * pos.quantity as f64;

            PositionWithProfit {
                position: pos,
                current_price,
                profit_amount: (profit_amount * 100.0).round() / 100.0,
                profit_percent: (profit_percent * 100.0).round() / 100.0,
                market_value: (market_value * 100.0).round() / 100.0,
            }
        })
        .collect();

    Ok(positions_with_profit)
}

#[tauri::command]
pub fn get_position(state: State<AppState>, code: String) -> Result<Option<PositionWithProfit>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let position = db.get_position(&code).map_err(|e| e.to_string())?;

    if let Some(pos) = position {
        let current_price = if pos.cost_price > 0.0 {
            market::get_current_price(&pos.code, pos.cost_price)
        } else {
            0.0
        };

        let profit_amount = (current_price - pos.cost_price) * pos.quantity as f64;
        let profit_percent = if pos.cost_price > 0.0 {
            (current_price - pos.cost_price) / pos.cost_price * 100.0
        } else {
            0.0
        };
        let market_value = current_price * pos.quantity as f64;

        Ok(Some(PositionWithProfit {
            position: pos,
            current_price,
            profit_amount: (profit_amount * 100.0).round() / 100.0,
            profit_percent: (profit_percent * 100.0).round() / 100.0,
            market_value: (market_value * 100.0).round() / 100.0,
        }))
    } else {
        Ok(None)
    }
}

#[tauri::command]
pub fn get_position_by_id(state: State<AppState>, id: i64) -> Result<Option<PositionWithProfit>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let position = db.get_position_by_id(id).map_err(|e| e.to_string())?;

    if let Some(pos) = position {
        let current_price = if pos.cost_price > 0.0 {
            market::get_current_price(&pos.code, pos.cost_price)
        } else {
            0.0
        };

        let profit_amount = (current_price - pos.cost_price) * pos.quantity as f64;
        let profit_percent = if pos.cost_price > 0.0 {
            (current_price - pos.cost_price) / pos.cost_price * 100.0
        } else {
            0.0
        };
        let market_value = current_price * pos.quantity as f64;

        Ok(Some(PositionWithProfit {
            position: pos,
            current_price,
            profit_amount: (profit_amount * 100.0).round() / 100.0,
            profit_percent: (profit_percent * 100.0).round() / 100.0,
            market_value: (market_value * 100.0).round() / 100.0,
        }))
    } else {
        Ok(None)
    }
}

#[tauri::command]
pub fn add_trade(state: State<AppState>, trade: NewTrade) -> Result<i64, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.add_trade(&trade).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_trades(state: State<AppState>, code: Option<String>) -> Result<Vec<Trade>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.get_trades(code.as_deref()).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_stock_name(code: String) -> String {
    market::get_stock_name(&code)
}

#[tauri::command]
pub fn get_kline_data(code: String, base_price: f64, days: Option<i32>) -> Vec<KLineData> {
    let days = days.unwrap_or(60);
    market::generate_kline_data(&code, days, base_price)
}

#[tauri::command]
pub fn get_current_price(code: String, cost_price: f64) -> f64 {
    market::get_current_price(&code, cost_price)
}

#[tauri::command]
pub fn get_trade_markers(state: State<AppState>, code: String) -> Result<Vec<TradeMarker>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let trades = db.get_trades(Some(&code)).map_err(|e| e.to_string())?;

    let markers: Vec<TradeMarker> = trades
        .into_iter()
        .map(|t| TradeMarker {
            date: t.date,
            price: t.price,
            direction: t.direction,
            quantity: t.quantity,
        })
        .collect();

    Ok(markers)
}

#[tauri::command]
pub fn get_account_summary(state: State<AppState>) -> Result<AccountSummary, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let positions = db.get_positions().map_err(|e| e.to_string())?;

    let mut total_market_value = 0.0;
    let mut total_cost = 0.0;
    let mut position_count = 0;

    for pos in &positions {
        if pos.quantity > 0 {
            let current_price = market::get_current_price(&pos.code, pos.cost_price);
            total_market_value += current_price * pos.quantity as f64;
            total_cost += pos.cost_price * pos.quantity as f64;
            position_count += 1;
        }
    }

    let total_profit = total_market_value - total_cost;
    let total_profit_percent = if total_cost > 0.0 {
        total_profit / total_cost * 100.0
    } else {
        0.0
    };

    Ok(AccountSummary {
        total_market_value: (total_market_value * 100.0).round() / 100.0,
        total_cost: (total_cost * 100.0).round() / 100.0,
        total_profit: (total_profit * 100.0).round() / 100.0,
        total_profit_percent: (total_profit_percent * 100.0).round() / 100.0,
        position_count,
    })
}

#[tauri::command]
pub fn update_position_plan(
    state: State<AppState>,
    code: String,
    target_price: Option<f64>,
    take_profit: Option<f64>,
    stop_loss: Option<f64>,
    resistance: Option<String>,
    support: Option<String>,
    buy_reason: Option<String>,
) -> Result<(), String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.update_position_plan(
        &code,
        target_price,
        take_profit,
        stop_loss,
        resistance.as_deref(),
        support.as_deref(),
        buy_reason.as_deref(),
    )
    .map_err(|e| e.to_string())
}

// ========== Tushare API 命令 ==========

#[tauri::command]
pub fn set_tushare_token(state: State<AppState>, token: String) -> Result<(), String> {
    let mut tushare_token = state.tushare_token.lock().map_err(|e| e.to_string())?;
    *tushare_token = Some(token);
    Ok(())
}

#[tauri::command]
pub fn get_tushare_token(state: State<AppState>) -> Result<Option<String>, String> {
    let tushare_token = state.tushare_token.lock().map_err(|e| e.to_string())?;
    Ok(tushare_token.clone())
}

#[tauri::command]
pub async fn fetch_realtime_price(
    state: State<'_, AppState>,
    code: String,
) -> Result<Option<f64>, String> {
    let token = {
        let tushare_token = state.tushare_token.lock().map_err(|e| e.to_string())?;
        tushare_token.clone()
    };

    if let Some(token) = token {
        match tushare::get_realtime_kline(&token, &code).await {
            Ok(Some(data)) => Ok(Some(data.close)),
            Ok(None) => Ok(None),
            Err(e) => Err(e),
        }
    } else {
        Err("未设置 Tushare Token".to_string())
    }
}

#[tauri::command]
pub async fn fetch_daily_kline(
    state: State<'_, AppState>,
    code: String,
    start_date: Option<String>,
    end_date: Option<String>,
) -> Result<Vec<KLineData>, String> {
    let token = {
        let tushare_token = state.tushare_token.lock().map_err(|e| e.to_string())?;
        tushare_token.clone()
    };

    if let Some(token) = token {
        tushare::get_daily_kline(
            &token,
            &code,
            start_date.as_deref(),
            end_date.as_deref(),
        )
        .await
    } else {
        Err("未设置 Tushare Token".to_string())
    }
}

#[tauri::command]
pub async fn fetch_weekly_kline(
    state: State<'_, AppState>,
    code: String,
    start_date: Option<String>,
    end_date: Option<String>,
) -> Result<Vec<KLineData>, String> {
    let token = {
        let tushare_token = state.tushare_token.lock().map_err(|e| e.to_string())?;
        tushare_token.clone()
    };

    if let Some(token) = token {
        tushare::get_weekly_monthly_kline(
            &token,
            &code,
            "week",
            start_date.as_deref(),
            end_date.as_deref(),
        )
        .await
    } else {
        Err("未设置 Tushare Token".to_string())
    }
}

#[tauri::command]
pub async fn fetch_monthly_kline(
    state: State<'_, AppState>,
    code: String,
    start_date: Option<String>,
    end_date: Option<String>,
) -> Result<Vec<KLineData>, String> {
    let token = {
        let tushare_token = state.tushare_token.lock().map_err(|e| e.to_string())?;
        tushare_token.clone()
    };

    if let Some(token) = token {
        tushare::get_weekly_monthly_kline(
            &token,
            &code,
            "month",
            start_date.as_deref(),
            end_date.as_deref(),
        )
        .await
    } else {
        Err("未设置 Tushare Token".to_string())
    }
}

#[tauri::command]
pub async fn fetch_stock_name(
    state: State<'_, AppState>,
    code: String,
) -> Result<String, String> {
    let token = {
        let tushare_token = state.tushare_token.lock().map_err(|e| e.to_string())?;
        tushare_token.clone()
    };

    if let Some(token) = token {
        match tushare::get_stock_info(&token, &code).await {
            Ok(Some(name)) => Ok(name),
            Ok(None) => Ok(market::get_stock_name(&code)),
            Err(_) => Ok(market::get_stock_name(&code)),
        }
    } else {
        Ok(market::get_stock_name(&code))
    }
}

#[tauri::command]
pub async fn fetch_trade_calendar(
    state: State<'_, AppState>,
    start_date: String,
    end_date: String,
    is_open: Option<String>,
) -> Result<Vec<String>, String> {
    let token = {
        let tushare_token = state.tushare_token.lock().map_err(|e| e.to_string())?;
        tushare_token.clone()
    };

    if let Some(token) = token {
        let calendars = tushare::get_trade_calendar(
            &token,
            &start_date,
            &end_date,
            is_open.as_deref(),
        )
        .await?;

        Ok(calendars.into_iter().map(|c| c.cal_date).collect())
    } else {
        Err("未设置 Tushare Token".to_string())
    }
}
