import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getWatchItemById, updateWatchItem, removeFromWatchList, getKlineByPeriod } from "../api";
import type { WatchItem, KLineData } from "../types";
import { useToast } from "../components/Toast";
import KLineChart, { MarkLine } from "../components/KLineChart";
import PageHeader from "../components/PageHeader";
import PeriodSelector, { defaultPeriods } from "../components/PeriodSelector";
import ConfirmModal from "../components/ConfirmModal";

export default function WatchDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [item, setItem] = useState<WatchItem | null>(null);
  const [klineData, setKlineData] = useState<KLineData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activePeriod, setActivePeriod] = useState("1D");
  const [form, setForm] = useState({
    buy_range_low: "",
    buy_range_high: "",
    target_price_1: "",
    target_price_2: "",
    stop_loss: "",
    note: "",
  });

  const fetchData = async () => {
    if (!id) return;
    try {
      const data = await getWatchItemById(parseInt(id));
      if (!data) {
        navigate("/watch");
        return;
      }
      setItem(data);
      setForm({
        buy_range_low: data.buy_range_low?.toString() || "",
        buy_range_high: data.buy_range_high?.toString() || "",
        target_price_1: data.target_price_1?.toString() || "",
        target_price_2: data.target_price_2?.toString() || "",
        stop_loss: data.stop_loss?.toString() || "",
        note: data.note || "",
      });

      const currentPeriod = defaultPeriods.find((p) => p.key === activePeriod) || defaultPeriods[0];
      const kline = await getKlineByPeriod(data.code, activePeriod, data.current_price, currentPeriod.days);
      setKlineData(kline);
    } catch (error) {
      console.error("Failed to fetch watch item:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, activePeriod]);

  const handleSave = async () => {
    if (!item) return;
    setSaving(true);
    try {
      await updateWatchItem(item.id, {
        buy_range_low: form.buy_range_low ? parseFloat(form.buy_range_low) : null,
        buy_range_high: form.buy_range_high ? parseFloat(form.buy_range_high) : null,
        target_price_1: form.target_price_1 ? parseFloat(form.target_price_1) : null,
        target_price_2: form.target_price_2 ? parseFloat(form.target_price_2) : null,
        stop_loss: form.stop_loss ? parseFloat(form.stop_loss) : null,
        note: form.note || null,
      });
      showToast("success", "保存成功");
      setEditing(false);
      fetchData();
    } catch (error) {
      showToast("error", "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!item) return;
    try {
      await removeFromWatchList(item.id);
      showToast("success", "已从观察池移除");
      navigate("/watch");
    } catch (error) {
      showToast("error", "删除失败");
    }
  };

  // 构建K线图标记线
  const buildMarkLines = (): MarkLine[] => {
    if (!item) return [];

    const lines: MarkLine[] = [];

    // 当前价
    lines.push({ value: item.current_price, name: "现价", color: "#848e9c" });

    // 买入区间
    if (item.buy_range_low) {
      lines.push({ value: item.buy_range_low, name: "买入下限", color: "#f0b90b" });
    }
    if (item.buy_range_high) {
      lines.push({ value: item.buy_range_high, name: "买入上限", color: "#f0b90b" });
    }

    // 目标价
    if (item.target_price_1) {
      lines.push({ value: item.target_price_1, name: "目标1", color: "#0ecb81" });
    }
    if (item.target_price_2) {
      lines.push({ value: item.target_price_2, name: "目标2", color: "#14f195" });
    }

    // 止损价
    if (item.stop_loss) {
      lines.push({ value: item.stop_loss, name: "止损", color: "#f6465d" });
    }

    return lines;
  };

  if (loading) {
    return (
      <div className="space-y-6 page-enter">
        <div className="flex justify-between items-center">
          <div>
            <div className="skeleton" style={{ width: 150, height: 28 }} />
            <div className="skeleton mt-2" style={{ width: 80, height: 16 }} />
          </div>
        </div>
        <div className="grid grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton skeleton-card" />
          ))}
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="empty-state">
        <p>观察项不存在</p>
      </div>
    );
  }

  const inBuyRange =
    item.buy_range_low && item.buy_range_high
      ? item.current_price >= item.buy_range_low && item.current_price <= item.buy_range_high
      : false;

  const headerActions = (
    <>
      <button
        onClick={() => setShowDeleteConfirm(true)}
        className="btn btn-secondary px-3 py-1.5 text-sm rounded-md text-down"
      >
        删除
      </button>
      {!editing ? (
        <button onClick={() => setEditing(true)} className="btn btn-primary px-4 py-1.5 text-sm rounded-md">
          编辑
        </button>
      ) : (
        <>
          <button
            onClick={() => {
              setEditing(false);
              setForm({
                buy_range_low: item.buy_range_low?.toString() || "",
                buy_range_high: item.buy_range_high?.toString() || "",
                target_price_1: item.target_price_1?.toString() || "",
                target_price_2: item.target_price_2?.toString() || "",
                stop_loss: item.stop_loss?.toString() || "",
                note: item.note || "",
              });
            }}
            className="btn btn-secondary px-3 py-1.5 text-sm rounded-md"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary px-4 py-1.5 text-sm rounded-md disabled:opacity-50"
          >
            {saving ? "保存中..." : "保存"}
          </button>
        </>
      )}
    </>
  );

  return (
    <div className="space-y-6 page-enter">
      <PageHeader title={item.name} subtitle={item.code} actions={headerActions} />

      {/* Price Summary Cards */}
      <div className="grid grid-cols-5 gap-4">
        <div className={`card-glow p-4 ${inBuyRange ? "card-profit" : ""}`}>
          <div className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>现价</div>
          <div className="text-xl font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
            ¥{item.current_price.toFixed(2)}
          </div>
          {inBuyRange && <div className="text-xs text-up mt-1">可买入</div>}
        </div>
        <div className="card-glow p-4">
          <div className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>买入区间</div>
          <div className="text-xl font-semibold tabular-nums" style={{ color: "var(--accent)" }}>
            {item.buy_range_low && item.buy_range_high
              ? `${item.buy_range_low.toFixed(2)}-${item.buy_range_high.toFixed(2)}`
              : "-"}
          </div>
        </div>
        <div className="card-glow p-4">
          <div className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>目标1</div>
          <div className="text-xl font-semibold tabular-nums text-up">{item.target_price_1?.toFixed(2) || "-"}</div>
        </div>
        <div className="card-glow p-4">
          <div className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>目标2</div>
          <div className="text-xl font-semibold tabular-nums text-up">{item.target_price_2?.toFixed(2) || "-"}</div>
        </div>
        <div className="card-glow p-4">
          <div className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>止损</div>
          <div className="text-xl font-semibold tabular-nums text-down">{item.stop_loss?.toFixed(2) || "-"}</div>
        </div>
      </div>

      {/* Note & Edit Form */}
      {(item.note || editing) && (
        <div className="card p-4">
          {editing ? (
            <>
              <h2 className="font-medium mb-4" style={{ color: "var(--text-primary)" }}>编辑交易计划</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>买入下限</label>
                    <input type="number" value={form.buy_range_low} onChange={(e) => setForm({ ...form, buy_range_low: e.target.value })} step="0.01" placeholder="--" className="input-pro" />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>买入上限</label>
                    <input type="number" value={form.buy_range_high} onChange={(e) => setForm({ ...form, buy_range_high: e.target.value })} step="0.01" placeholder="--" className="input-pro" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>目标1</label>
                    <input type="number" value={form.target_price_1} onChange={(e) => setForm({ ...form, target_price_1: e.target.value })} step="0.01" placeholder="--" className="input-pro" />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>目标2</label>
                    <input type="number" value={form.target_price_2} onChange={(e) => setForm({ ...form, target_price_2: e.target.value })} step="0.01" placeholder="--" className="input-pro" />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>止损</label>
                    <input type="number" value={form.stop_loss} onChange={(e) => setForm({ ...form, stop_loss: e.target.value })} step="0.01" placeholder="--" className="input-pro" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>备注</label>
                  <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={3} placeholder="关注理由、买入条件等..." className="input-pro resize-none" />
                </div>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-medium mb-3" style={{ color: "var(--text-primary)" }}>备注</h2>
              <p style={{ color: "var(--text-primary)" }}>{item.note}</p>
            </>
          )}
        </div>
      )}

      {/* K-Line Chart */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-medium" style={{ color: "var(--text-primary)" }}>K线图</h2>
          <PeriodSelector periods={defaultPeriods} active={activePeriod} onChange={setActivePeriod} />
        </div>
        <KLineChart data={klineData} markLines={buildMarkLines()} height={400} />
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <ConfirmModal
          title="确认删除"
          message={`确定要从观察池中移除 ${item.name} 吗？`}
          confirmText="删除"
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}
