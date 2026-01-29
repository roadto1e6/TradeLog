import { useState, useEffect } from "react";
import { getTrades } from "../api";
import type { Trade } from "../types";
import { TableSkeleton } from "../components/Skeleton";

function formatNum(n: number): string {
  if (Math.abs(n) >= 10000) return (n / 10000).toFixed(2) + "万";
  return n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function TradeHistory() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "buy" | "sell">("all");

  const fetchData = async () => {
    try {
      const data = await getTrades();
      setTrades(data);
    } catch (error) {
      console.error("Failed to fetch trades:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredTrades = trades.filter((t) => {
    if (filter === "all") return true;
    return t.direction === filter;
  });

  const sortedDates = [...new Set(filteredTrades.map(t => t.date))].sort((a, b) =>
    new Date(b).getTime() - new Date(a).getTime()
  );

  const groupedTrades = filteredTrades.reduce((groups, trade) => {
    const date = trade.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(trade);
    return groups;
  }, {} as Record<string, Trade[]>);

  const buyCount = trades.filter((t) => t.direction === "buy").length;
  const sellCount = trades.filter((t) => t.direction === "sell").length;

  if (loading) {
    return (
      <div className="space-y-6 page-enter">
        <div className="filter-group">
          <div className="skeleton" style={{ width: 80, height: 32, borderRadius: 6 }} />
          <div className="skeleton" style={{ width: 80, height: 32, borderRadius: 6 }} />
          <div className="skeleton" style={{ width: 80, height: 32, borderRadius: 6 }} />
        </div>
        <div className="card">
          <TableSkeleton rows={6} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 page-enter">
      {/* Filters */}
      <div className="filter-group">
        <button
          onClick={() => setFilter("all")}
          className={`filter-btn ${filter === "all" ? "active" : ""}`}
        >
          全部 ({trades.length})
        </button>
        <button
          onClick={() => setFilter("buy")}
          className={`filter-btn ${filter === "buy" ? "active" : ""}`}
          style={{
            background: filter === "buy" ? "rgba(246, 70, 93, 0.15)" : undefined,
            color: filter === "buy" ? "var(--down)" : undefined,
            borderColor: filter === "buy" ? "rgba(246, 70, 93, 0.3)" : undefined,
          }}
        >
          买入 ({buyCount})
        </button>
        <button
          onClick={() => setFilter("sell")}
          className={`filter-btn ${filter === "sell" ? "active" : ""}`}
          style={{
            background: filter === "sell" ? "rgba(14, 203, 129, 0.15)" : undefined,
            color: filter === "sell" ? "var(--up)" : undefined,
            borderColor: filter === "sell" ? "rgba(14, 203, 129, 0.3)" : undefined,
          }}
        >
          卖出 ({sellCount})
        </button>
      </div>

      {/* Trade List */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>交易记录 ({filteredTrades.length})</span>
        </div>

        {filteredTrades.length === 0 ? (
          <div className="empty-state">
            暂无交易记录
          </div>
        ) : (
          <table className="table-pro">
            <thead>
              <tr>
                <th>日期</th>
                <th className="text-center">方向</th>
                <th>名称/代码</th>
                <th className="text-right">价格</th>
                <th className="text-right">数量</th>
                <th className="text-right">金额</th>
                <th>理由</th>
                <th>情绪</th>
              </tr>
            </thead>
            <tbody>
              {sortedDates.map((date) =>
                groupedTrades[date].map((trade) => (
                  <tr key={trade.id}>
                    <td className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {trade.date}
                    </td>
                    <td className="text-center">
                      <span className={`badge ${trade.direction === "buy" ? "badge-down" : "badge-up"}`}>
                        {trade.direction === "buy" ? "买入" : "卖出"}
                      </span>
                    </td>
                    <td>
                      <div style={{ color: 'var(--text-primary)' }}>{trade.name}</div>
                      <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{trade.code}</div>
                    </td>
                    <td className="text-right tabular-nums" style={{ color: 'var(--text-primary)' }}>
                      {trade.price.toFixed(2)}
                    </td>
                    <td className="text-right tabular-nums" style={{ color: 'var(--text-primary)' }}>
                      {trade.quantity.toLocaleString()}
                    </td>
                    <td className="text-right tabular-nums" style={{ color: 'var(--text-primary)' }}>
                      ¥{formatNum(trade.price * trade.quantity)}
                    </td>
                    <td className="text-sm max-w-xs" style={{ color: 'var(--text-secondary)' }}>
                      <div className="truncate">{trade.reason || '-'}</div>
                    </td>
                    <td className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {trade.emotion || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
