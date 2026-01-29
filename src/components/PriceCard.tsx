interface PriceCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  variant?: "default" | "profit" | "loss" | "up" | "down" | "accent";
  highlight?: boolean;
  badge?: string;
}

export default function PriceCard({
  label,
  value,
  subValue,
  variant = "default",
  highlight = false,
  badge,
}: PriceCardProps) {
  const getValueColor = () => {
    switch (variant) {
      case "profit":
      case "up":
        return "var(--up)";
      case "loss":
      case "down":
        return "var(--down)";
      case "accent":
        return "var(--accent)";
      default:
        return "var(--text-primary)";
    }
  };

  const getCardClass = () => {
    if (!highlight) return "card-glow p-4";
    if (variant === "profit" || variant === "up") return "card-glow p-4 card-profit";
    if (variant === "loss" || variant === "down") return "card-glow p-4 card-loss";
    return "card-glow p-4";
  };

  return (
    <div className={getCardClass()}>
      <div className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
        {label}
      </div>
      <div
        className="text-xl font-semibold tabular-nums"
        style={{ color: getValueColor() }}
      >
        {typeof value === "number" ? value.toFixed(2) : value}
        {subValue && <span className="text-sm ml-1">({subValue})</span>}
      </div>
      {badge && <div className="text-xs mt-1 text-up">{badge}</div>}
    </div>
  );
}
