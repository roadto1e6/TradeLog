mod commands;
mod db;
mod market;
mod models;
mod tushare;

use commands::AppState;
use db::Database;
use std::sync::Mutex;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let app_dir = app.path().app_data_dir().unwrap_or_else(|_| std::path::PathBuf::from("."));
            std::fs::create_dir_all(&app_dir).ok();

            let db_path = app_dir.join("tradelog.db");
            let db = Database::new(db_path.to_str().unwrap()).expect("Failed to initialize database");

            // 尝试从环境变量读取 Tushare Token
            let tushare_token = std::env::var("TUSHARE_TOKEN").ok();

            app.manage(AppState {
                db: Mutex::new(db),
                tushare_token: Mutex::new(tushare_token),
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_positions,
            commands::get_position,
            commands::get_position_by_id,
            commands::add_trade,
            commands::get_trades,
            commands::get_stock_name,
            commands::get_kline_data,
            commands::get_current_price,
            commands::get_trade_markers,
            commands::get_account_summary,
            commands::update_position_plan,
            // Tushare API
            commands::set_tushare_token,
            commands::get_tushare_token,
            commands::fetch_realtime_price,
            commands::fetch_daily_kline,
            commands::fetch_weekly_kline,
            commands::fetch_monthly_kline,
            commands::fetch_stock_name,
            commands::fetch_trade_calendar,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
