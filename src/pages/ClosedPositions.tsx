import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getClosedPositions } from "../api";
import type { PositionWithProfit } from "../types";
import { DashboardSkeleton } from "../components/Skeleton";

function formatNum(n: number): string {
  if (Math.abs(n) >= 10000) return (n / 10000).toFixed(2) + "万";
  return n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function ClosedPositions() {
  const navigate = useNavigate();
  const [positions, setPositions] = useState<PositionWithProfit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getClosedPositions();
        setPositions(data);
      } catch (error) {
        console.error("Failed to fetch closed positions:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalProfit = positions.reduce((sum, p) => sum + p.profit_amount, 0);
  const winCount = positions.filter((p) => p.profit_amount > 0).length;
  const loseCount = positions.filter((p) => p.profit_amount < 0).length;
  const winRate = positions.length > 0 ? (winCount / positions.length) * 100 : 0;

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6 page-enter">
      {/* Summary Cards */}
      {positions.length > 0 && (
        <div className="grid grid-cols-4 gap-4">
          <div className={`card-glow p-4 ${totalProfit >= 0 ? 'card-profit' : 'card-loss'}`}>
            <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>历史总盈亏</div>
            <div className={`text-xl font-semibold tabular-nums ${totalProfit >= 0 ? 'text-up' : 'text-down'}`}>
              {totalProfit >= 0 ? '+' : ''}¥{formatNum(totalProfit)}
            </div>
          </div>
          <div className="card-glow p-4">
            <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>胜率</div>
            <div className="text-xl font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {winRate.toFixed(1)}%
            </div>
          </div>
          <div className="card-glow p-4">
            <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>盈利次数</div>
            <div className="text-xl font-semibold tabular-nums text-up">{winCount}</div>
          </div>
          <div className="card-glow p-4">
            <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>亏损次数</div>
            <div className="text-xl font-semibold tabular-nums text-down">{loseCount}</div>
          </div>
        </div>
      )}

      {/* Positions Table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>已清仓 ({positions.length})</span>
        </div>

        {positions.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              <path d="M9 14l2 2 4-4" />
            </svg>
            <p>暂无清仓记录</p>
          </div>
        ) : (
          <table className="table-pro">
            <thead>
              <tr>
                <th>名称/代码</th>
                <th className="text-right">成本价</th>
                <th className="text-right">盈亏</th>
                <th className="text-right">收益率</th>
                <th>买入理由</th>
                <th className="text-right">清仓时间</th>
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
                  <td className="text-right tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {pos.cost_price.toFixed(2)}
                  </td>
                  <td className={`text-right tabular-nums ${pos.profit_amount >= 0 ? 'text-up' : 'text-down'}`}>
                    {pos.profit_amount >= 0 ? '+' : ''}¥{formatNum(pos.profit_amount)}
                  </td>
                  <td className="text-right">
                    <span className={`badge ${pos.profit_percent >= 0 ? 'badge-up' : 'badge-down'}`}>
                      {pos.profit_percent >= 0 ? '+' : ''}{pos.profit_percent.toFixed(2)}%
                    </span>
                  </td>
                  <td className="text-sm max-w-xs" style={{ color: 'var(--text-secondary)' }}>
                    <div className="truncate">{pos.buy_reason || '-'}</div>
                  </td>
                  <td className="text-right text-sm" style={{ color: 'var(--text-tertiary)' }}>
                    {pos.updated_at.split(" ")[0]}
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
