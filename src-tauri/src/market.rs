use crate::models::KLineData;
use rand::Rng;
use std::collections::HashMap;

pub fn get_stock_name(code: &str) -> String {
    let stock_names: HashMap<&str, &str> = HashMap::from([
        ("600519", "贵州茅台"),
        ("000858", "五粮液"),
        ("600036", "招商银行"),
        ("601318", "中国平安"),
        ("000001", "平安银行"),
        ("600000", "浦发银行"),
        ("601398", "工商银行"),
        ("600276", "恒瑞医药"),
        ("000333", "美的集团"),
        ("000651", "格力电器"),
        ("601888", "中国中免"),
        ("300750", "宁德时代"),
        ("002415", "海康威视"),
        ("600887", "伊利股份"),
        ("002594", "比亚迪"),
    ]);

    stock_names.get(code).map(|s| s.to_string()).unwrap_or_else(|| format!("股票{}", code))
}

pub fn get_current_price(code: &str, cost_price: f64) -> f64 {
    let mut rng = rand::thread_rng();

    // Generate a price based on cost_price with some random variation
    // Variation between -15% to +20%
    let variation = rng.gen_range(-0.15..0.20);
    let price = cost_price * (1.0 + variation);

    // Round to 2 decimal places
    (price * 100.0).round() / 100.0
}

pub fn generate_kline_data(code: &str, days: i32, base_price: f64) -> Vec<KLineData> {
    let mut rng = rand::thread_rng();
    let mut data = Vec::new();

    let mut price = base_price * rng.gen_range(0.8..1.0);
    let today = chrono::Local::now().date_naive();

    for i in (0..days).rev() {
        let date = today - chrono::Duration::days(i as i64);

        // Skip weekends
        if date.weekday() == chrono::Weekday::Sat || date.weekday() == chrono::Weekday::Sun {
            continue;
        }

        let date_str = date.format("%Y-%m-%d").to_string();

        // Random daily change between -5% and +5%
        let change = rng.gen_range(-0.05..0.05);
        let open = price;
        let close = price * (1.0 + change);

        let high = open.max(close) * rng.gen_range(1.0..1.03);
        let low = open.min(close) * rng.gen_range(0.97..1.0);

        let volume = rng.gen_range(10000.0..100000.0);

        data.push(KLineData {
            date: date_str,
            open: (open * 100.0).round() / 100.0,
            close: (close * 100.0).round() / 100.0,
            high: (high * 100.0).round() / 100.0,
            low: (low * 100.0).round() / 100.0,
            volume: volume.round(),
        });

        price = close;
    }

    // Ensure the last price is close to the base price
    if let Some(last) = data.last_mut() {
        let adjustment = base_price / last.close;
        for item in &mut data {
            item.open *= adjustment;
            item.close *= adjustment;
            item.high *= adjustment;
            item.low *= adjustment;
            item.open = (item.open * 100.0).round() / 100.0;
            item.close = (item.close * 100.0).round() / 100.0;
            item.high = (item.high * 100.0).round() / 100.0;
            item.low = (item.low * 100.0).round() / 100.0;
        }
    }

    data
}
