import { useState, useEffect } from "react";
import { getTushareToken, setTushareToken } from "../api";
import { useToast } from "./Toast";

interface SettingsModalProps {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const { showToast } = useToast();
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const loadToken = async () => {
      const existingToken = await getTushareToken();
      if (existingToken) {
        setToken(existingToken);
        setHasToken(true);
      }
    };
    loadToken();
  }, []);

  const handleSave = async () => {
    if (!token.trim()) {
      showToast("error", "请输入 Token");
      return;
    }

    setLoading(true);
    try {
      await setTushareToken(token.trim());
      showToast("success", "Token 保存成功");
      setHasToken(true);
      onClose();
    } catch (error) {
      showToast("error", "保存失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content w-full max-w-md m-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>设置</h3>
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

        <div className="p-4 space-y-4">
          {/* Tushare Token */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Tushare Token
              </label>
              {hasToken && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-up-soft text-up">
                  已配置
                </span>
              )}
            </div>
            <p className="text-xs mb-2" style={{ color: 'var(--text-tertiary)' }}>
              用于获取实时行情数据，请在 <a href="https://tushare.pro" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">tushare.pro</a> 注册获取
            </p>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="请输入 Tushare Token"
              className="input-pro"
            />
          </div>

          {/* Info */}
          <div className="p-3 rounded-lg" style={{ background: 'var(--bg-tertiary)' }}>
            <div className="flex items-start gap-2">
              <svg className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                <p className="mb-1">配置 Token 后可获取：</p>
                <ul className="list-disc list-inside space-y-0.5" style={{ color: 'var(--text-tertiary)' }}>
                  <li>实时股价数据</li>
                  <li>日K/周K/月K历史数据</li>
                  <li>股票名称自动补全</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={onClose}
              className="btn btn-secondary px-4 py-2 rounded-md text-sm font-medium"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="btn btn-primary px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
            >
              {loading ? "保存中..." : "保存"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
