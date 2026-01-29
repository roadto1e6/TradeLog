// 格式化金额，大数字用万为单位
export function formatMoney(value: number, showSign = false): string {
  const sign = showSign && value > 0 ? "+" : "";
  const absValue = Math.abs(value);

  if (absValue >= 10000) {
    return `${sign}${value < 0 ? "-" : ""}${(absValue / 10000).toFixed(2)}万`;
  }
  return `${sign}${value.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// 格式化百分比
export function formatPercent(value: number, showSign = true): string {
  const sign = showSign && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

// 获取盈亏颜色类名（中国股市：红涨绿跌）
export function getProfitColorClass(value: number): string {
  if (value > 0) return "text-red-500";
  if (value < 0) return "text-green-500";
  return "text-gray-400";
}

// 格式化日期
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "今天";
  if (diffDays === 1) return "昨天";
  if (diffDays < 7) return `${diffDays}天前`;

  return dateStr.split(" ")[0];
}
