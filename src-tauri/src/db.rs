use rusqlite::{Connection, Result, params};
use std::sync::Mutex;
use crate::models::{Position, Trade, NewTrade};

pub struct Database {
    conn: Mutex<Connection>,
}

impl Database {
    pub fn new(path: &str) -> Result<Self> {
        let conn = Connection::open(path)?;
        let db = Database {
            conn: Mutex::new(conn),
        };
        db.init_tables()?;
        Ok(db)
    }

    fn init_tables(&self) -> Result<()> {
        let conn = self.conn.lock().unwrap();

        conn.execute(
            "CREATE TABLE IF NOT EXISTS positions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT NOT NULL UNIQUE,
                name TEXT NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 0,
                cost_price REAL NOT NULL DEFAULT 0,
                buy_reason TEXT,
                target_price REAL,
                take_profit REAL,
                stop_loss REAL,
                resistance TEXT,
                support TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )",
            [],
        )?;

        conn.execute(
            "CREATE TABLE IF NOT EXISTS trades (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                date TEXT NOT NULL,
                code TEXT NOT NULL,
                name TEXT NOT NULL,
                direction TEXT NOT NULL,
                price REAL NOT NULL,
                quantity INTEGER NOT NULL,
                reason TEXT,
                emotion TEXT,
                remark TEXT,
                created_at TEXT NOT NULL
            )",
            [],
        )?;

        Ok(())
    }

    pub fn get_positions(&self) -> Result<Vec<Position>> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, code, name, quantity, cost_price, buy_reason,
                    target_price, take_profit, stop_loss, resistance, support,
                    created_at, updated_at
             FROM positions ORDER BY updated_at DESC"
        )?;

        let positions = stmt.query_map([], |row| {
            Ok(Position {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                quantity: row.get(3)?,
                cost_price: row.get(4)?,
                buy_reason: row.get(5)?,
                target_price: row.get(6)?,
                take_profit: row.get(7)?,
                stop_loss: row.get(8)?,
                resistance: row.get(9)?,
                support: row.get(10)?,
                created_at: row.get(11)?,
                updated_at: row.get(12)?,
            })
        })?.collect::<Result<Vec<_>>>()?;

        Ok(positions)
    }

    pub fn get_position(&self, code: &str) -> Result<Option<Position>> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, code, name, quantity, cost_price, buy_reason,
                    target_price, take_profit, stop_loss, resistance, support,
                    created_at, updated_at
             FROM positions WHERE code = ?"
        )?;

        let mut rows = stmt.query(params![code])?;

        if let Some(row) = rows.next()? {
            Ok(Some(Position {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                quantity: row.get(3)?,
                cost_price: row.get(4)?,
                buy_reason: row.get(5)?,
                target_price: row.get(6)?,
                take_profit: row.get(7)?,
                stop_loss: row.get(8)?,
                resistance: row.get(9)?,
                support: row.get(10)?,
                created_at: row.get(11)?,
                updated_at: row.get(12)?,
            }))
        } else {
            Ok(None)
        }
    }

    pub fn get_position_by_id(&self, id: i64) -> Result<Option<Position>> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, code, name, quantity, cost_price, buy_reason,
                    target_price, take_profit, stop_loss, resistance, support,
                    created_at, updated_at
             FROM positions WHERE id = ?"
        )?;

        let mut rows = stmt.query(params![id])?;

        if let Some(row) = rows.next()? {
            Ok(Some(Position {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                quantity: row.get(3)?,
                cost_price: row.get(4)?,
                buy_reason: row.get(5)?,
                target_price: row.get(6)?,
                take_profit: row.get(7)?,
                stop_loss: row.get(8)?,
                resistance: row.get(9)?,
                support: row.get(10)?,
                created_at: row.get(11)?,
                updated_at: row.get(12)?,
            }))
        } else {
            Ok(None)
        }
    }

    pub fn add_trade(&self, trade: &NewTrade) -> Result<i64> {
        let conn = self.conn.lock().unwrap();
        let now = chrono::Local::now().format("%Y-%m-%d %H:%M:%S").to_string();

        // Insert trade record
        conn.execute(
            "INSERT INTO trades (date, code, name, direction, price, quantity, reason, emotion, remark, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            params![
                trade.date,
                trade.code,
                trade.name,
                trade.direction,
                trade.price,
                trade.quantity,
                trade.reason,
                trade.emotion,
                trade.remark,
                now
            ],
        )?;

        let trade_id = conn.last_insert_rowid();

        // Update position
        let existing: Option<(i32, f64)> = {
            let mut stmt = conn.prepare("SELECT quantity, cost_price FROM positions WHERE code = ?")?;
            let mut rows = stmt.query(params![trade.code])?;
            if let Some(row) = rows.next()? {
                Some((row.get(0)?, row.get(1)?))
            } else {
                None
            }
        };

        if trade.direction == "buy" {
            if let Some((old_qty, old_cost)) = existing {
                // Update existing position
                let new_qty = old_qty + trade.quantity;
                let new_cost = if new_qty > 0 {
                    (old_qty as f64 * old_cost + trade.quantity as f64 * trade.price) / new_qty as f64
                } else {
                    0.0
                };

                conn.execute(
                    "UPDATE positions SET quantity = ?, cost_price = ?,
                     buy_reason = COALESCE(?, buy_reason),
                     target_price = COALESCE(?, target_price),
                     take_profit = COALESCE(?, take_profit),
                     stop_loss = COALESCE(?, stop_loss),
                     resistance = COALESCE(?, resistance),
                     support = COALESCE(?, support),
                     updated_at = ?
                     WHERE code = ?",
                    params![
                        new_qty,
                        new_cost,
                        trade.buy_reason,
                        trade.target_price,
                        trade.take_profit,
                        trade.stop_loss,
                        trade.resistance,
                        trade.support,
                        now,
                        trade.code
                    ],
                )?;
            } else {
                // Create new position
                conn.execute(
                    "INSERT INTO positions (code, name, quantity, cost_price, buy_reason,
                     target_price, take_profit, stop_loss, resistance, support, created_at, updated_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    params![
                        trade.code,
                        trade.name,
                        trade.quantity,
                        trade.price,
                        trade.buy_reason,
                        trade.target_price,
                        trade.take_profit,
                        trade.stop_loss,
                        trade.resistance,
                        trade.support,
                        now,
                        now
                    ],
                )?;
            }
        } else if trade.direction == "sell" {
            if let Some((old_qty, _old_cost)) = existing {
                let new_qty = old_qty - trade.quantity;
                let new_qty = if new_qty < 0 { 0 } else { new_qty };

                conn.execute(
                    "UPDATE positions SET quantity = ?, updated_at = ? WHERE code = ?",
                    params![new_qty, now, trade.code],
                )?;
            }
        }

        Ok(trade_id)
    }

    pub fn get_trades(&self, code: Option<&str>) -> Result<Vec<Trade>> {
        let conn = self.conn.lock().unwrap();

        let trades = if let Some(code) = code {
            let mut stmt = conn.prepare(
                "SELECT id, date, code, name, direction, price, quantity, reason, emotion, remark, created_at
                 FROM trades WHERE code = ? ORDER BY date DESC, id DESC"
            )?;

            stmt.query_map(params![code], |row| {
                Ok(Trade {
                    id: row.get(0)?,
                    date: row.get(1)?,
                    code: row.get(2)?,
                    name: row.get(3)?,
                    direction: row.get(4)?,
                    price: row.get(5)?,
                    quantity: row.get(6)?,
                    reason: row.get(7)?,
                    emotion: row.get(8)?,
                    remark: row.get(9)?,
                    created_at: row.get(10)?,
                })
            })?.collect::<Result<Vec<_>>>()?
        } else {
            let mut stmt = conn.prepare(
                "SELECT id, date, code, name, direction, price, quantity, reason, emotion, remark, created_at
                 FROM trades ORDER BY date DESC, id DESC"
            )?;

            stmt.query_map([], |row| {
                Ok(Trade {
                    id: row.get(0)?,
                    date: row.get(1)?,
                    code: row.get(2)?,
                    name: row.get(3)?,
                    direction: row.get(4)?,
                    price: row.get(5)?,
                    quantity: row.get(6)?,
                    reason: row.get(7)?,
                    emotion: row.get(8)?,
                    remark: row.get(9)?,
                    created_at: row.get(10)?,
                })
            })?.collect::<Result<Vec<_>>>()?
        };

        Ok(trades)
    }

    pub fn update_position_plan(&self, code: &str, target_price: Option<f64>,
                                 take_profit: Option<f64>, stop_loss: Option<f64>,
                                 resistance: Option<&str>, support: Option<&str>,
                                 buy_reason: Option<&str>) -> Result<()> {
        let conn = self.conn.lock().unwrap();
        let now = chrono::Local::now().format("%Y-%m-%d %H:%M:%S").to_string();

        conn.execute(
            "UPDATE positions SET
             target_price = COALESCE(?, target_price),
             take_profit = COALESCE(?, take_profit),
             stop_loss = COALESCE(?, stop_loss),
             resistance = COALESCE(?, resistance),
             support = COALESCE(?, support),
             buy_reason = COALESCE(?, buy_reason),
             updated_at = ?
             WHERE code = ?",
            params![target_price, take_profit, stop_loss, resistance, support, buy_reason, now, code],
        )?;

        Ok(())
    }
}
