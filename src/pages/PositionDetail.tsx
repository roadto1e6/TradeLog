import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getPositionById,
  getKlineByPeriod,
  getTrades,
  getTradeMarkers,
  updatePositionPlan,
} from "../api";
import type { PositionWithProfit, KLineData, Trade, TradeMarker } from "../types";
import { PositionDetailSkeleton } from "../components/Skeleton";
import KLineChart, { MarkLine } from "../components/KLineChart";
import PageHeader from "../components/PageHeader";
import PeriodSelector, { defaultPeriods } from "../components/PeriodSelector";

function formatNum(n: number): string {
  if (Math.abs(n) >= 10000) return (n / 10000).toFixed(2) + "万";
  return n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function PositionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [position, setPosition] = useState<PositionWithProfit | null>(null);
  const [klineData, setKlineData] = useState<KLineData[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [markers, setMarkers] = useState<TradeMarker[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPlan, setEditingPlan] = useState(false);
  const [activePeriod, setActivePeriod] = useState("1D");
  const [planForm, setPlanForm] = useState({
    target_price: "",
    take_profit: "",
    stop_loss: "",
    resistance: "",
    support: "",
    buy_reason: "",
  });

  const fetchData = async () => {
    if (!id) return;

    try {
      const posData = await getPositionById(parseInt(id));
      if (!posData) {
        navigate("/");
        return;
      }
      setPosition(posData);

      const currentPeriod = defaultPeriods.find((p) => p.key === activePeriod) || defaultPeriods[0];
      const [kline, tradesData, markersData] = await Promise.all([
        getKlineByPeriod(posData.code, activePeriod, posData.cost_price, currentPeriod.days),
        getTrades(posData.code),
        getTradeMarkers(posData.code),
      ]);

      setKlineData(kline);
      setTrades(tradesData);
      setMarkers(markersData);

      setPlanForm({
        target_price: posData.target_price?.toString() || "",
        take_profit: posData.take_profit?.toString() || "",
        stop_loss: posData.stop_loss?.toString() || "",
        resistance: posData.resistance || "",
        support: posData.support || "",
        buy_reason: posData.buy_reason || "",
      });
    } catch (error) {
      console.error("Failed to fetch position:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, activePeriod]);

  const handleSavePlan = async () => {
    if (!position) return;

    try {
      await updatePositionPlan(
        position.code,
        planForm.target_price ? parseFloat(planForm.target_price) : undefined,
        planForm.take_profit ? parseFloat(planForm.take_profit) : undefined,
        planForm.stop_loss ? parseFloat(planForm.stop_loss) : undefined,
        planForm.resistance || undefined,
        planForm.support || undefined,
        planForm.buy_reason || undefined
      );
      setEditingPlan(false);
      fetchData();
    } catch (error) {
      console.error("Failed to update plan:", error);
    }
  };

  // 构建K线图标记线
  const buildMarkLines = (): MarkLine[] => {
    if (!position) return [];

    const lines: MarkLine[] = [];

    if (position.cost_price) {
      lines.push({ value: position.cost_price, name: "成本", color: "#848e9c" });
    }
    if (position.target_price) {
      lines.push({ value: position.target_price, name: "目标", color: "#f0b90b" });
    }
    if (position.take_profit) {
      lines.push({ value: position.take_profit, name: "止盈", color: "#0ecb81" });
    }
    if (position.stop_loss) {
      lines.push({ value: position.stop_loss, name: "止损", color: "#f6465d" });
    }

    // 压力位
    if (position.resistance) {
      const levels = position.resistance.split(/[,，]/).map((s) => parseFloat(s.trim())).filter((n) => !isNaN(n));
      levels.forEach((level, idx) => {
        lines.push({ value: level, name: idx === 0 ? "压力" : "", color: "#ff9800", type: "dotted" });
      });
    }

    // 支撑位
    if (position.support) {
      const levels = position.support.split(/[,，]/).map((s) => parseFloat(s.trim())).filter((n) => !isNaN(n));
      levels.forEach((level, idx) => {
        lines.push({ value: level, name: idx === 0 ? "支撑" : "", color: "#2196f3", type: "dotted" });
      });
    }

    return lines;
  };

  if (loading) {
    return <PositionDetailSkeleton />;
  }

  if (!position) {
    return (
      <div className="empty-state">
        <p>持仓不存在</p>
      </div>
    );
  }

  const headerActions = (
    <>
      {!editingPlan ? (
        <button onClick={() => setEditingPlan(true)} className="btn btn-primary px-4 py-1.5 text-sm rounded-md">
          编辑
        </button>
      ) : (
        <>
          <button onClick={() => setEditingPlan(false)} className="btn btn-secondary px-3 py-1.5 text-sm rounded-md">
            取消
          </button>
          <button onClick={handleSavePlan} className="btn btn-primary px-4 py-1.5 text-sm rounded-md">
            保存
          </button>
        </>
      )}
    </>
  );

  return (
    <div className="space-y-6 page-enter">
      <PageHeader title={position.name} subtitle={position.code} actions={headerActions} />

      {/* Position Summary */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: "持仓数量", value: position.quantity.toLocaleString() },
          { label: "成本价", value: position.cost_price.toFixed(2) },
          { label: "现价", value: position.current_price.toFixed(2) },
          { label: "市值", value: `¥${formatNum(position.market_value)}` },
          {
            label: "浮动盈亏",
            value: `${position.profit_amount >= 0 ? "+" : ""}¥${formatNum(position.profit_amount)}`,
            subValue: `${position.profit_percent >= 0 ? "+" : ""}${position.profit_percent.toFixed(2)}%`,
            highlight: true,
            isProfit: position.profit_amount >= 0,
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className={`card-glow p-4 animate-slide-up ${item.highlight ? (item.isProfit ? "card-profit" : "card-loss") : ""}`}
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>{item.label}</div>
            <div
              className={`text-xl font-semibold tabular-nums ${item.highlight ? (item.isProfit ? "text-up" : "text-down") : ""}`}
              style={{ color: item.highlight ? undefined : "var(--text-primary)" }}
            >
              {item.value}
              {item.subValue && <span className="text-sm ml-1">({item.subValue})</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Trading Plan - Edit Form or Buy Reason */}
      {(editingPlan || position.buy_reason) && (
        <div className="card p-4">
          {editingPlan ? (
            <>
              <h2 className="font-medium mb-4" style={{ color: "var(--text-primary)" }}>编辑交易计划</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>目标价</label>
                    <input type="number" value={planForm.target_price} onChange={(e) => setPlanForm({ ...planForm, target_price: e.target.value })} step="0.01" className="input-pro" placeholder="--" />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>止盈价</label>
                    <input type="number" value={planForm.take_profit} onChange={(e) => setPlanForm({ ...planForm, take_profit: e.target.value })} step="0.01" className="input-pro" placeholder="--" />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>止损价</label>
                    <input type="number" value={planForm.stop_loss} onChange={(e) => setPlanForm({ ...planForm, stop_loss: e.target.value })} step="0.01" className="input-pro" placeholder="--" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>压力位</label>
                    <input type="text" value={planForm.resistance} onChange={(e) => setPlanForm({ ...planForm, resistance: e.target.value })} className="input-pro" placeholder="如: 1800, 1850, 1900" />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>支撑位</label>
                    <input type="text" value={planForm.support} onChange={(e) => setPlanForm({ ...planForm, support: e.target.value })} className="input-pro" placeholder="如: 1650, 1600, 1550" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>买入逻辑</label>
                  <textarea value={planForm.buy_reason} onChange={(e) => setPlanForm({ ...planForm, buy_reason: e.target.value })} rows={3} className="input-pro resize-none" placeholder="买入理由、看好逻辑等..." />
                </div>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-medium mb-3" style={{ color: "var(--text-primary)" }}>买入逻辑</h2>
              <p style={{ color: "var(--text-primary)" }}>{position.buy_reason}</p>
            </>
          )}
        </div>
      )}

      {/* Chart */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-medium" style={{ color: "var(--text-primary)" }}>K线图</h2>
          <PeriodSelector periods={defaultPeriods} active={activePeriod} onChange={setActivePeriod} />
        </div>
        <KLineChart
          data={klineData}
          markLines={buildMarkLines()}
          markers={markers}
          height={420}
        />
      </div>

      {/* Trade History */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--border-color)" }}>
          <span className="font-medium" style={{ color: "var(--text-primary)" }}>交易记录 ({trades.length})</span>
        </div>

        {trades.length === 0 ? (
          <div className="empty-state">暂无交易记录</div>
        ) : (
          <table className="table-pro">
            <thead>
              <tr>
                <th>日期</th>
                <th className="text-center">方向</th>
                <th className="text-right">价格</th>
                <th className="text-right">数量</th>
                <th>理由</th>
                <th>情绪</th>
              </tr>
            </thead>
            <tbody>
              {trades.map((trade) => (
                <tr key={trade.id}>
                  <td className="text-sm" style={{ color: "var(--text-secondary)" }}>{trade.date}</td>
                  <td className="text-center">
                    <span className={`badge ${trade.direction === "buy" ? "badge-down" : "badge-up"}`}>
                      {trade.direction === "buy" ? "买入" : "卖出"}
                    </span>
                  </td>
                  <td className="text-right text-sm tabular-nums" style={{ color: "var(--text-primary)" }}>{trade.price.toFixed(2)}</td>
                  <td className="text-right text-sm tabular-nums" style={{ color: "var(--text-primary)" }}>{trade.quantity.toLocaleString()}</td>
                  <td className="text-sm" style={{ color: "var(--text-secondary)" }}>{trade.reason || "-"}</td>
                  <td className="text-sm" style={{ color: "var(--text-secondary)" }}>{trade.emotion || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
