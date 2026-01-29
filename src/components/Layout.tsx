import { useState, useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { getAccountSummary } from "../api";
import type { AccountSummary } from "../types";
import TradeForm from "./TradeForm";
import WatchForm from "./WatchForm";
import SettingsModal from "./SettingsModal";

function formatNum(n: number): string {
  if (Math.abs(n) >= 10000) return (n / 10000).toFixed(2) + "万";
  return n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function Layout() {
  const [showTradeForm, setShowTradeForm] = useState(false);
  const [showWatchForm, setShowWatchForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const location = useLocation();
  const isWatchPage = location.pathname === "/watch";
  const isPositionPage = location.pathname === "/";

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const data = await getAccountSummary();
        setSummary(data);
      } catch (error) {
        console.error("Failed to fetch account summary:", error);
      }
    };
    fetchSummary();
  }, [location.pathname]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link ${isActive ? "active" : ""}`;

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-primary)' }}>
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center h-full">
            <span className="text-lg font-bold mr-8" style={{ color: 'var(--accent)' }}>
              TradeLog
            </span>
            <nav className="flex h-full">
              <NavLink to="/" className={navLinkClass} end>持仓</NavLink>
              <NavLink to="/watch" className={navLinkClass}>观察</NavLink>
              <NavLink to="/closed" className={navLinkClass}>历史</NavLink>
              <NavLink to="/trades" className={navLinkClass}>记录</NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-6">
            {/* Account Summary Bar */}
            {summary && (
              <div className="account-bar hidden md:flex">
                <div className="account-bar-item">
                  <span className="account-bar-label">总资产</span>
                  <span className="account-bar-value" style={{ color: 'var(--text-primary)' }}>
                    ¥{formatNum(summary.total_market_value)}
                  </span>
                </div>
                <div className="account-bar-item">
                  <span className="account-bar-label">盈亏</span>
                  <span
                    className="account-bar-value"
                    style={{ color: summary.total_profit >= 0 ? 'var(--up)' : 'var(--down)' }}
                  >
                    {summary.total_profit >= 0 ? '+' : ''}
                    {formatNum(summary.total_profit)}
                    <span className="ml-1 text-xs">
                      ({summary.total_profit_percent >= 0 ? '+' : ''}
                      {summary.total_profit_percent.toFixed(2)}%)
                    </span>
                  </span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {isWatchPage && (
                <button
                  onClick={() => setShowWatchForm(true)}
                  className="btn btn-secondary px-3 py-1.5 text-sm rounded-md"
                >
                  + 添加
                </button>
              )}
              {isPositionPage && (
                <button
                  onClick={() => setShowTradeForm(true)}
                  className="btn btn-primary px-4 py-1.5 text-sm rounded-md"
                >
                  + 交易
                </button>
              )}
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 rounded-md transition-colors hover:bg-[var(--bg-tertiary)]"
                style={{ color: 'var(--text-secondary)' }}
                title="设置"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>

      {/* Modals */}
      {showTradeForm && (
        <TradeForm
          onClose={() => setShowTradeForm(false)}
          onSuccess={() => {
            setShowTradeForm(false);
            window.location.reload();
          }}
        />
      )}
      {showWatchForm && (
        <WatchForm
          onClose={() => setShowWatchForm(false)}
          onSuccess={() => {
            setShowWatchForm(false);
            window.location.reload();
          }}
        />
      )}
      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}
