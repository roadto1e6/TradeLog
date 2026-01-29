import { useState, useEffect } from "react";
import { addTrade, getStockName } from "../api";
import type { NewTrade } from "../types";
import DatePicker from "./DatePicker";

interface TradeFormProps {
  onClose: () => void;
  onSuccess: () => void;
  defaultCode?: string;
  defaultName?: string;
}

export default function TradeForm({
  onClose,
  onSuccess,
  defaultCode = "",
  defaultName = "",
}: TradeFormProps) {
  const [formData, setFormData] = useState<NewTrade>({
    date: new Date().toISOString().split("T")[0],
    code: defaultCode,
    name: defaultName,
    direction: "buy",
    price: 0,
    quantity: 0,
    reason: "",
    emotion: "",
    remark: "",
    buy_reason: "",
    target_price: undefined,
    take_profit: undefined,
    stop_loss: undefined,
    resistance: "",
    support: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStockName = async () => {
      if (formData.code.length >= 6 && !formData.name) {
        try {
          const name = await getStockName(formData.code);
          if (name) {
            setFormData((prev) => ({ ...prev, name }));
          }
        } catch (e) {
          console.error("Failed to fetch stock name:", e);
        }
      }
    };
    fetchStockName();
  }, [formData.code]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await addTrade({
        ...formData,
        target_price: formData.target_price || undefined,
        take_profit: formData.take_profit || undefined,
        stop_loss: formData.stop_loss || undefined,
      });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "添加交易失败");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? (value ? parseFloat(value) : undefined) : value,
    }));
  };

  const emotions = ["冷静", "乐观", "谨慎", "贪婪", "恐惧", "兴奋"];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content w-full max-w-lg max-h-[90vh] overflow-y-auto m-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>新增交易</h3>
          <button
            onClick={onClose}
            className="p-1 rounded transition-colors hover:bg-[var(--bg-tertiary)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && (
            <div className="p-3 rounded text-sm bg-down-soft text-down">
              {error}
            </div>
          )}

          {/* Direction Toggle */}
          <div className="flex rounded-lg overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, direction: "buy" })}
              className={`flex-1 py-2.5 text-sm font-medium transition-all ${
                formData.direction === "buy"
                  ? "bg-down text-white"
                  : ""
              }`}
              style={{
                color: formData.direction === "buy" ? undefined : 'var(--text-secondary)',
                boxShadow: formData.direction === "buy" ? '0 4px 16px var(--glow-down)' : undefined,
              }}
            >
              买入
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, direction: "sell" })}
              className={`flex-1 py-2.5 text-sm font-medium transition-all ${
                formData.direction === "sell"
                  ? "bg-up text-white"
                  : ""
              }`}
              style={{
                color: formData.direction === "sell" ? undefined : 'var(--text-secondary)',
                boxShadow: formData.direction === "sell" ? '0 4px 16px var(--glow-up)' : undefined,
              }}
            >
              卖出
            </button>
          </div>

          {/* Stock Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                股票代码 *
              </label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="600519"
                className="input-pro"
                required
              />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                股票名称 *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="贵州茅台"
                className="input-pro"
                required
              />
            </div>
          </div>

          {/* Trade Details */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                日期 *
              </label>
              <DatePicker
                value={formData.date}
                onChange={(date) => setFormData({ ...formData, date })}
                required
              />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                价格 *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price || ""}
                onChange={handleChange}
                step="0.01"
                min="0"
                placeholder="0.00"
                className="input-pro"
                required
              />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                数量 *
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity || ""}
                onChange={handleChange}
                min="0"
                step="100"
                placeholder="0"
                className="input-pro"
                required
              />
            </div>
          </div>

          {/* Trade Notes */}
          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              交易理由
            </label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              rows={2}
              placeholder="为什么进行这笔交易？"
              className="input-pro resize-none"
            />
          </div>

          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              情绪状态
            </label>
            <div className="flex flex-wrap gap-2">
              {emotions.map((emotion) => (
                <button
                  key={emotion}
                  type="button"
                  onClick={() => setFormData({ ...formData, emotion })}
                  className="px-3 py-1.5 rounded-full text-xs transition-all"
                  style={{
                    background: formData.emotion === emotion ? 'var(--accent)' : 'var(--bg-tertiary)',
                    color: formData.emotion === emotion ? 'var(--bg-primary)' : 'var(--text-secondary)',
                    boxShadow: formData.emotion === emotion ? '0 2px 8px var(--glow-accent)' : undefined,
                  }}
                >
                  {emotion}
                </button>
              ))}
            </div>
          </div>

          {/* Buy-specific fields */}
          {formData.direction === "buy" && (
            <div className="pt-4 space-y-4" style={{ borderTop: '1px solid var(--border-color)' }}>
              <h4 className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                交易计划（可选）
              </h4>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--text-tertiary)' }}>目标价</label>
                  <input
                    type="number"
                    name="target_price"
                    value={formData.target_price || ""}
                    onChange={handleChange}
                    step="0.01"
                    placeholder="--"
                    className="input-pro"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--text-tertiary)' }}>止盈价</label>
                  <input
                    type="number"
                    name="take_profit"
                    value={formData.take_profit || ""}
                    onChange={handleChange}
                    step="0.01"
                    placeholder="--"
                    className="input-pro"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--text-tertiary)' }}>止损价</label>
                  <input
                    type="number"
                    name="stop_loss"
                    value={formData.stop_loss || ""}
                    onChange={handleChange}
                    step="0.01"
                    placeholder="--"
                    className="input-pro"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  买入逻辑
                </label>
                <textarea
                  name="buy_reason"
                  value={formData.buy_reason}
                  onChange={handleChange}
                  rows={2}
                  placeholder="详细的买入逻辑和分析..."
                  className="input-pro resize-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              备注
            </label>
            <textarea
              name="remark"
              value={formData.remark}
              onChange={handleChange}
              rows={2}
              placeholder="其他备注..."
              className="input-pro resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary px-4 py-2 rounded-md text-sm font-medium"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`btn px-6 py-2 rounded-md text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed ${
                formData.direction === "buy" ? "btn-buy" : "btn-sell"
              }`}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="spinner spinner-sm" />
                  提交中...
                </span>
              ) : (
                formData.direction === "buy" ? "确认买入" : "确认卖出"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
