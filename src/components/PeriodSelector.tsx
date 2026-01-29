export interface Period {
  key: string;
  label: string;
  days: number;
}

export interface PeriodGroup {
  name?: string;
  periods: Period[];
}

interface PeriodSelectorProps {
  groups?: PeriodGroup[];
  periods?: readonly Period[];
  active: string;
  onChange: (key: string) => void;
  size?: "sm" | "md";
}

export default function PeriodSelector({
  groups,
  periods,
  active,
  onChange,
  size = "md",
}: PeriodSelectorProps) {
  // 如果传入 periods，转换为单组
  const periodGroups: PeriodGroup[] = groups || (periods ? [{ periods: [...periods] }] : []);

  const btnClass = size === "sm" ? "period-btn-sm" : "period-btn";

  return (
    <div className="period-selector">
      {periodGroups.map((group, groupIdx) => (
        <div key={groupIdx} className="period-group">
          {group.name && <span className="period-group-label">{group.name}</span>}
          <div className="period-btn-group">
            {group.periods.map((p) => (
              <button
                key={p.key}
                className={`${btnClass} ${active === p.key ? "active" : ""}`}
                onClick={() => onChange(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// 默认周期配置
export const defaultPeriods: readonly Period[] = [
  { key: "1D", label: "日K", days: 90 },
  { key: "1W", label: "周K", days: 180 },
  { key: "1M", label: "月K", days: 365 },
] as const;

// 完整周期配置（类似币安）
export const fullPeriodGroups: PeriodGroup[] = [
  {
    name: "分时",
    periods: [
      { key: "1m", label: "1分", days: 1 },
      { key: "5m", label: "5分", days: 3 },
      { key: "15m", label: "15分", days: 7 },
      { key: "30m", label: "30分", days: 14 },
      { key: "1H", label: "1时", days: 30 },
      { key: "4H", label: "4时", days: 60 },
    ],
  },
  {
    name: "K线",
    periods: [
      { key: "1D", label: "日K", days: 90 },
      { key: "1W", label: "周K", days: 180 },
      { key: "1M", label: "月K", days: 365 },
    ],
  },
];
