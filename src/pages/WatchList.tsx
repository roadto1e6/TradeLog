import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getWatchList, removeFromWatchList } from "../api";
import type { WatchItem } from "../types";
import { TableSkeleton } from "../components/Skeleton";
import { useToast } from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";

export default function WatchList() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [watchList, setWatchList] = useState<WatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchData = async () => {
    try {
      const data = await getWatchList();
      setWatchList(data);
    } catch (error) {
      console.error("Failed to fetch watch list:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await removeFromWatchList(deleteId);
      showToast("success", "已从观察池移除");
      fetchData();
    } catch (error) {
      showToast("error", "删除失败");
    } finally {
      setDeleteId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 page-enter">
        <div className="card">
          <TableSkeleton rows={5} />
        </div>
      </div>
    );
  }

  const formatRange = (low: number | null, high: number | null) => {
    if (low && high) return `${low.toFixed(2)} - ${high.toFixed(2)}`;
    if (low) return `${low.toFixed(2)} -`;
    if (high) return `- ${high.toFixed(2)}`;
    return "-";
  };

  const itemToDelete = watchList.find(w => w.id === deleteId);

  return (
    <div className="space-y-6 page-enter">
      {/* Watch List Table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>观察池 ({watchList.length})</span>
        </div>

        {watchList.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <p>暂无观察股票</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-pro">
              <thead>
                <tr>
                  <th>名称/代码</th>
                  <th className="text-right">现价</th>
                  <th className="text-right">买入区间</th>
                  <th className="text-right">目标1</th>
                  <th className="text-right">目标2</th>
                  <th className="text-right">止损</th>
                  <th>备注</th>
                  <th className="text-center">操作</th>
                </tr>
              </thead>
              <tbody>
                {watchList.map((item) => {
                  const inBuyRange = item.buy_range_low && item.buy_range_high
                    ? item.current_price >= item.buy_range_low && item.current_price <= item.buy_range_high
                    : false;

                  return (
                    <tr
                      key={item.id}
                      onClick={() => navigate(`/watch/${item.id}`)}
                      className="cursor-pointer"
                    >
                      <td>
                        <div style={{ color: 'var(--text-primary)' }}>{item.name}</div>
                        <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{item.code}</div>
                      </td>
                      <td className="text-right">
                        <span
                          className={`tabular-nums font-medium ${inBuyRange ? 'text-up' : ''}`}
                          style={{ color: inBuyRange ? undefined : 'var(--text-primary)' }}
                        >
                          {item.current_price.toFixed(2)}
                        </span>
                        {inBuyRange && (
                          <div className="text-xs text-up">可买入</div>
                        )}
                      </td>
                      <td className="text-right tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        {formatRange(item.buy_range_low, item.buy_range_high)}
                      </td>
                      <td className="text-right tabular-nums text-up">
                        {item.target_price_1?.toFixed(2) || "-"}
                      </td>
                      <td className="text-right tabular-nums text-up">
                        {item.target_price_2?.toFixed(2) || "-"}
                      </td>
                      <td className="text-right tabular-nums text-down">
                        {item.stop_loss?.toFixed(2) || "-"}
                      </td>
                      <td className="text-sm max-w-[150px]" style={{ color: 'var(--text-secondary)' }}>
                        <div className="truncate">{item.note || '-'}</div>
                      </td>
                      <td className="text-center">
                        <button
                          onClick={(e) => handleDelete(item.id, e)}
                          className="p-1.5 rounded transition-colors hover:bg-[var(--bg-tertiary)]"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && itemToDelete && (
        <ConfirmModal
          title="确认删除"
          message={`确定要从观察池中移除 ${itemToDelete.name} 吗？`}
          confirmText="删除"
          onConfirm={confirmDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
