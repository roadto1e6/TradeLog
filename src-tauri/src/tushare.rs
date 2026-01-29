use serde::{Deserialize, Serialize};
use crate::models::KLineData;

const TUSHARE_API_URL: &str = "http://api.tushare.pro";

#[derive(Serialize)]
struct TushareRequest {
    api_name: String,
    token: String,
    params: serde_json::Value,
    fields: String,
}

#[derive(Deserialize, Debug)]
struct TushareResponse {
    code: i32,
    msg: Option<String>,
    data: Option<TushareData>,
}

#[derive(Deserialize, Debug)]
struct TushareData {
    fields: Vec<String>,
    items: Vec<Vec<serde_json::Value>>,
}

/// 转换股票代码格式: 600519 -> 600519.SH
pub fn convert_to_ts_code(code: &str) -> String {
    let code = code.trim();
    if code.contains('.') {
        return code.to_string();
    }

    // 根据代码前缀判断市场
    if code.starts_with("6") || code.starts_with("5") {
        format!("{}.SH", code)
    } else if code.starts_with("0") || code.starts_with("3") {
        format!("{}.SZ", code)
    } else if code.starts_with("8") || code.starts_with("4") {
        format!("{}.BJ", code)
    } else {
        format!("{}.SH", code)
    }
}

/// 获取实时日K线数据
pub async fn get_realtime_kline(token: &str, code: &str) -> Result<Option<RealTimeKLine>, String> {
    let ts_code = convert_to_ts_code(code);

    let request = TushareRequest {
        api_name: "rt_k".to_string(),
        token: token.to_string(),
        params: serde_json::json!({
            "ts_code": ts_code
        }),
        fields: "ts_code,name,pre_close,high,open,low,close,vol,amount".to_string(),
    };

    let client = reqwest::Client::new();
    let response = client
        .post(TUSHARE_API_URL)
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("请求失败: {}", e))?;

    let result: TushareResponse = response
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {}", e))?;

    if result.code != 0 {
        return Err(result.msg.unwrap_or_else(|| "未知错误".to_string()));
    }

    if let Some(data) = result.data {
        if let Some(item) = data.items.first() {
            return Ok(Some(parse_realtime_kline(&data.fields, item)));
        }
    }

    Ok(None)
}

#[derive(Debug, Clone)]
pub struct RealTimeKLine {
    pub ts_code: String,
    pub name: String,
    pub pre_close: f64,
    pub open: f64,
    pub high: f64,
    pub low: f64,
    pub close: f64,
    pub vol: f64,
    pub amount: f64,
}

fn parse_realtime_kline(fields: &[String], item: &[serde_json::Value]) -> RealTimeKLine {
    let get_str = |name: &str| -> String {
        if let Some(idx) = fields.iter().position(|f| f == name) {
            item.get(idx)
                .and_then(|v| v.as_str())
                .map(|s| s.to_string())
                .unwrap_or_default()
        } else {
            String::new()
        }
    };

    let get_f64 = |name: &str| -> f64 {
        if let Some(idx) = fields.iter().position(|f| f == name) {
            item.get(idx)
                .and_then(|v| v.as_f64().or_else(|| v.as_str().and_then(|s| s.parse().ok())))
                .unwrap_or(0.0)
        } else {
            0.0
        }
    };

    RealTimeKLine {
        ts_code: get_str("ts_code"),
        name: get_str("name"),
        pre_close: get_f64("pre_close"),
        open: get_f64("open"),
        high: get_f64("high"),
        low: get_f64("low"),
        close: get_f64("close"),
        vol: get_f64("vol"),
        amount: get_f64("amount"),
    }
}

/// 获取周/月K线数据
pub async fn get_weekly_monthly_kline(
    token: &str,
    code: &str,
    freq: &str, // "week" or "month"
    start_date: Option<&str>,
    end_date: Option<&str>,
) -> Result<Vec<KLineData>, String> {
    let ts_code = convert_to_ts_code(code);

    let mut params = serde_json::json!({
        "ts_code": ts_code,
        "freq": freq
    });

    if let Some(start) = start_date {
        params["start_date"] = serde_json::json!(start);
    }
    if let Some(end) = end_date {
        params["end_date"] = serde_json::json!(end);
    }

    let request = TushareRequest {
        api_name: "stk_weekly_monthly".to_string(),
        token: token.to_string(),
        params,
        fields: "ts_code,trade_date,open,high,low,close,vol".to_string(),
    };

    let client = reqwest::Client::new();
    let response = client
        .post(TUSHARE_API_URL)
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("请求失败: {}", e))?;

    let result: TushareResponse = response
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {}", e))?;

    if result.code != 0 {
        return Err(result.msg.unwrap_or_else(|| "未知错误".to_string()));
    }

    let mut klines = Vec::new();
    if let Some(data) = result.data {
        for item in &data.items {
            klines.push(parse_kline_data(&data.fields, item));
        }
    }

    // 按日期升序排列
    klines.sort_by(|a, b| a.date.cmp(&b.date));

    Ok(klines)
}

/// 获取日K线历史数据 (使用 daily 接口)
pub async fn get_daily_kline(
    token: &str,
    code: &str,
    start_date: Option<&str>,
    end_date: Option<&str>,
) -> Result<Vec<KLineData>, String> {
    let ts_code = convert_to_ts_code(code);

    let mut params = serde_json::json!({
        "ts_code": ts_code
    });

    if let Some(start) = start_date {
        params["start_date"] = serde_json::json!(start);
    }
    if let Some(end) = end_date {
        params["end_date"] = serde_json::json!(end);
    }

    let request = TushareRequest {
        api_name: "daily".to_string(),
        token: token.to_string(),
        params,
        fields: "ts_code,trade_date,open,high,low,close,vol".to_string(),
    };

    let client = reqwest::Client::new();
    let response = client
        .post(TUSHARE_API_URL)
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("请求失败: {}", e))?;

    let result: TushareResponse = response
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {}", e))?;

    if result.code != 0 {
        return Err(result.msg.unwrap_or_else(|| "未知错误".to_string()));
    }

    let mut klines = Vec::new();
    if let Some(data) = result.data {
        for item in &data.items {
            klines.push(parse_kline_data(&data.fields, item));
        }
    }

    // 按日期升序排列
    klines.sort_by(|a, b| a.date.cmp(&b.date));

    Ok(klines)
}

fn parse_kline_data(fields: &[String], item: &[serde_json::Value]) -> KLineData {
    let get_str = |name: &str| -> String {
        if let Some(idx) = fields.iter().position(|f| f == name) {
            item.get(idx)
                .and_then(|v| v.as_str())
                .map(|s| s.to_string())
                .unwrap_or_default()
        } else {
            String::new()
        }
    };

    let get_f64 = |name: &str| -> f64 {
        if let Some(idx) = fields.iter().position(|f| f == name) {
            item.get(idx)
                .and_then(|v| v.as_f64().or_else(|| v.as_str().and_then(|s| s.parse().ok())))
                .unwrap_or(0.0)
        } else {
            0.0
        }
    };

    let trade_date = get_str("trade_date");
    // 转换日期格式: YYYYMMDD -> YYYY-MM-DD
    let date = if trade_date.len() == 8 {
        format!(
            "{}-{}-{}",
            &trade_date[0..4],
            &trade_date[4..6],
            &trade_date[6..8]
        )
    } else {
        trade_date
    };

    KLineData {
        date,
        open: get_f64("open"),
        high: get_f64("high"),
        low: get_f64("low"),
        close: get_f64("close"),
        volume: get_f64("vol"),
    }
}

/// 交易日历
#[derive(Debug, Clone)]
pub struct TradeCalendar {
    pub cal_date: String,      // 日历日期 YYYYMMDD
    pub is_open: bool,         // 是否交易
    pub pretrade_date: String, // 上一个交易日
}

/// 获取交易日历
pub async fn get_trade_calendar(
    token: &str,
    start_date: &str,
    end_date: &str,
    is_open: Option<&str>, // "0" 休市, "1" 交易
) -> Result<Vec<TradeCalendar>, String> {
    let mut params = serde_json::json!({
        "exchange": "SSE",
        "start_date": start_date,
        "end_date": end_date
    });

    if let Some(open) = is_open {
        params["is_open"] = serde_json::json!(open);
    }

    let request = TushareRequest {
        api_name: "trade_cal".to_string(),
        token: token.to_string(),
        params,
        fields: "cal_date,is_open,pretrade_date".to_string(),
    };

    let client = reqwest::Client::new();
    let response = client
        .post(TUSHARE_API_URL)
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("请求失败: {}", e))?;

    let result: TushareResponse = response
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {}", e))?;

    if result.code != 0 {
        return Err(result.msg.unwrap_or_else(|| "未知错误".to_string()));
    }

    let mut calendars = Vec::new();
    if let Some(data) = result.data {
        for item in &data.items {
            let get_str = |name: &str| -> String {
                if let Some(idx) = data.fields.iter().position(|f| f == name) {
                    item.get(idx)
                        .and_then(|v| v.as_str())
                        .map(|s| s.to_string())
                        .unwrap_or_default()
                } else {
                    String::new()
                }
            };

            let get_int = |name: &str| -> i32 {
                if let Some(idx) = data.fields.iter().position(|f| f == name) {
                    item.get(idx)
                        .and_then(|v| v.as_i64().or_else(|| v.as_str().and_then(|s| s.parse().ok())))
                        .unwrap_or(0) as i32
                } else {
                    0
                }
            };

            calendars.push(TradeCalendar {
                cal_date: get_str("cal_date"),
                is_open: get_int("is_open") == 1,
                pretrade_date: get_str("pretrade_date"),
            });
        }
    }

    // 按日期升序排列
    calendars.sort_by(|a, b| a.cal_date.cmp(&b.cal_date));

    Ok(calendars)
}

/// 获取最近N个交易日
pub async fn get_recent_trade_dates(token: &str, count: usize) -> Result<Vec<String>, String> {
    let today = chrono::Local::now();
    let end_date = today.format("%Y%m%d").to_string();
    // 往前推 count * 2 天以确保有足够的交易日
    let start = today - chrono::Duration::days((count * 2) as i64);
    let start_date = start.format("%Y%m%d").to_string();

    let calendars = get_trade_calendar(token, &start_date, &end_date, Some("1")).await?;

    // 取最近 count 个交易日
    let dates: Vec<String> = calendars
        .into_iter()
        .rev()
        .take(count)
        .map(|c| c.cal_date)
        .collect();

    Ok(dates)
}

/// 获取股票名称
pub async fn get_stock_info(token: &str, code: &str) -> Result<Option<String>, String> {
    let ts_code = convert_to_ts_code(code);

    let request = TushareRequest {
        api_name: "stock_basic".to_string(),
        token: token.to_string(),
        params: serde_json::json!({
            "ts_code": ts_code
        }),
        fields: "ts_code,name".to_string(),
    };

    let client = reqwest::Client::new();
    let response = client
        .post(TUSHARE_API_URL)
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("请求失败: {}", e))?;

    let result: TushareResponse = response
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {}", e))?;

    if result.code != 0 {
        return Err(result.msg.unwrap_or_else(|| "未知错误".to_string()));
    }

    if let Some(data) = result.data {
        if let Some(item) = data.items.first() {
            if let Some(idx) = data.fields.iter().position(|f| f == "name") {
                if let Some(name) = item.get(idx).and_then(|v| v.as_str()) {
                    return Ok(Some(name.to_string()));
                }
            }
        }
    }

    Ok(None)
}
