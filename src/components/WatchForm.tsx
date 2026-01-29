import { useState, useEffect } from "react";
import { addToWatchList, getStockName } from "../api";

interface WatchFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function WatchForm({ onClose, onSuccess }: WatchFormProps) {
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    buy_range_low: "",
    buy_range_high: "",
    target_price_1: "",
    target_price_2: "",
    stop_loss: "",
    note: "",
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
      await addToWatchList({
        code: formData.code,
        name: formData.name,
        buy_range_low: formData.buy_range_low ? parseFloat(formData.buy_range_low) : null,
        buy_range_high: formData.buy_range_high ? parseFloat(formData.buy_range_high) : null,
        target_price_1: formData.target_price_1 ? parseFloat(formData.target_price_1) : null,
        target_price_2: formData.target_price_2 ? parseFloat(formData.target_price_2) : null,
        stop_loss: formData.stop_loss ? parseFloat(formData.stop_loss) : null,
        note: formData.note || null,
      });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "添加失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content w-full max-w-lg m-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>添加到观察池</h3>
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

          {/* 股票信息 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                股票代码 *
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="如: 000333"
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
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="如: 美的集团"
                className="input-pro"
                required
              />
            </div>
          </div>

          {/* 买入区间 */}
          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              买入区间
            </label>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                value={formData.buy_range_low}
                onChange={(e) => setFormData({ ...formData, buy_range_low: e.target.value })}
                step="0.01"
                min="0"
                placeholder="下限"
                className="input-pro"
              />
              <input
                type="number"
                value={formData.buy_range_high}
                onChange={(e) => setFormData({ ...formData, buy_range_high: e.target.value })}
                step="0.01"
                min="0"
                placeholder="上限"
                className="input-pro"
              />
            </div>
          </div>

          {/* 目标价和止损 */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                第一目标价
              </label>
              <input
                type="number"
                value={formData.target_price_1}
                onChange={(e) => setFormData({ ...formData, target_price_1: e.target.value })}
                step="0.01"
                min="0"
                placeholder="--"
                className="input-pro"
              />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                第二目标价
              </label>
              <input
                type="number"
                value={formData.target_price_2}
                onChange={(e) => setFormData({ ...formData, target_price_2: e.target.value })}
                step="0.01"
                min="0"
                placeholder="--"
                className="input-pro"
              />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                止损价
              </label>
              <input
                type="number"
                value={formData.stop_loss}
                onChange={(e) => setFormData({ ...formData, stop_loss: e.target.value })}
                step="0.01"
                min="0"
                placeholder="--"
                className="input-pro"
              />
            </div>
          </div>

          {/* 备注 */}
          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              备注
            </label>
            <textarea
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              rows={3}
              placeholder="关注理由、买入条件等..."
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
              className="btn btn-primary px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="spinner spinner-sm" />
                  添加中...
                </span>
              ) : (
                "添加"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
