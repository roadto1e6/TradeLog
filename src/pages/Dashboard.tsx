import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getHoldingPositions, getAccountSummary } from "../api";
import type { PositionWithProfit, AccountSummary } from "../types";
import { DashboardSkeleton } from "../components/Skeleton";

function formatNum(n: number): string {
  if (Math.abs(n) >= 10000) return (n / 10000).toFixed(2) + "万";
  return n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [positions, setPositions] = useState<PositionWithProfit[]>([]);
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [positionsData, summaryData] = await Promise.all([
          getHoldingPositions(),
          getAccountSummary(),
        ]);
        setPositions(positionsData);
        setSummary(summaryData);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6 page-enter">
      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-4 gap-4">
          <div className="card-glow p-4">
            <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>总资产</div>
            <div className="text-xl font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
              ¥{formatNum(summary.total_market_value)}
            </div>
          </div>
          <div className="card-glow p-4">
            <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>持仓成本</div>
            <div className="text-xl font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
              ¥{formatNum(summary.total_cost)}
            </div>
          </div>
          <div className={`card-glow p-4 ${summary.total_profit >= 0 ? 'card-profit' : 'card-loss'}`}>
            <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>浮动盈亏</div>
            <div className={`text-xl font-semibold tabular-nums ${summary.total_profit >= 0 ? 'text-up' : 'text-down'}`}>
              {summary.total_profit >= 0 ? '+' : ''}¥{formatNum(summary.total_profit)}
            </div>
          </div>
          <div className={`card-glow p-4 ${summary.total_profit_percent >= 0 ? 'card-profit' : 'card-loss'}`}>
            <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>收益率</div>
            <div className={`text-xl font-semibold tabular-nums ${summary.total_profit_percent >= 0 ? 'text-up' : 'text-down'}`}>
              {summary.total_profit_percent >= 0 ? '+' : ''}{summary.total_profit_percent.toFixed(2)}%
            </div>
          </div>
        </div>
      )}

      {/* Positions Table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
            持仓 ({positions.length})
          </span>
        </div>

        {positions.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M20 12V8H6a2 2 0 01-2-2c0-1.1.9-2 2-2h12v4" />
              <path d="M4 6v12c0 1.1.9 2 2 2h14v-4" />
              <path d="M18 12a2 2 0 00-2 2c0 1.1.9 2 2 2h4v-4h-4z" />
            </svg>
            <p>暂无持仓</p>
          </div>
        ) : (
          <table className="table-pro">
            <thead>
              <tr>
                <th>名称/代码</th>
                <th className="text-right">数量</th>
                <th className="text-right">成本</th>
                <th className="text-right">现价</th>
                <th className="text-right">市值</th>
                <th className="text-right">盈亏</th>
                <th className="text-right">涨跌幅</th>
              </tr>
            </thead>
            <tbody>
              {positions.map((pos) => (
                <tr
                  key={pos.id}
                  onClick={() => navigate(`/position/${pos.id}`)}
                  className="cursor-pointer"
                >
                  <td>
                    <div style={{ color: 'var(--text-primary)' }}>{pos.name}</div>
                    <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{pos.code}</div>
                  </td>
                  <td className="text-right tabular-nums" style={{ color: 'var(--text-primary)' }}>
                    {pos.quantity.toLocaleString()}
                  </td>
                  <td className="text-right tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {pos.cost_price.toFixed(2)}
                  </td>
                  <td className="text-right tabular-nums" style={{ color: 'var(--text-primary)' }}>
                    {pos.current_price.toFixed(2)}
                  </td>
                  <td className="text-right tabular-nums" style={{ color: 'var(--text-primary)' }}>
                    ¥{formatNum(pos.market_value)}
                  </td>
                  <td className={`text-right tabular-nums ${pos.profit_amount >= 0 ? 'text-up' : 'text-down'}`}>
                    {pos.profit_amount >= 0 ? '+' : ''}¥{formatNum(pos.profit_amount)}
                  </td>
                  <td className="text-right">
                    <span className={`badge ${pos.profit_percent >= 0 ? 'badge-up' : 'badge-down'}`}>
                      {pos.profit_percent >= 0 ? '+' : ''}{pos.profit_percent.toFixed(2)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
