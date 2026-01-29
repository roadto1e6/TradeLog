interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'title' | 'card' | 'circle';
  width?: string | number;
  height?: string | number;
}

export function Skeleton({
  className = '',
  variant = 'text',
  width,
  height
}: SkeletonProps) {
  const variantClass = {
    text: 'skeleton-text',
    title: 'skeleton-title',
    card: 'skeleton-card',
    circle: 'rounded-full',
  }[variant];

  return (
    <div
      className={`skeleton ${variantClass} ${className}`}
      style={{ width, height }}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton skeleton-card" />
        ))}
      </div>
      <div className="card p-4">
        <div className="skeleton skeleton-title mb-6" />
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4 items-center">
              <div className="skeleton" style={{ width: '15%', height: 16 }} />
              <div className="skeleton" style={{ width: '10%', height: 16 }} />
              <div className="skeleton" style={{ width: '10%', height: 16 }} />
              <div className="skeleton" style={{ width: '10%', height: 16 }} />
              <div className="skeleton" style={{ width: '12%', height: 16 }} />
              <div className="skeleton" style={{ width: '12%', height: 16 }} />
              <div className="skeleton" style={{ width: '10%', height: 24, borderRadius: 4 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PositionDetailSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <div className="skeleton" style={{ width: 150, height: 28 }} />
          <div className="skeleton mt-2" style={{ width: 80, height: 16 }} />
        </div>
        <div className="skeleton" style={{ width: 100, height: 36, borderRadius: 6 }} />
      </div>
      <div className="grid grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton skeleton-card" />
        ))}
      </div>
      <div className="card p-4">
        <div className="skeleton skeleton-title mb-4" />
        <div className="skeleton" style={{ height: 400, borderRadius: 8 }} />
      </div>
      <div className="card p-4">
        <div className="skeleton skeleton-title mb-4" />
        <div className="grid grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton" style={{ height: 16 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 items-center">
          <div className="skeleton" style={{ width: '20%', height: 16 }} />
          <div className="skeleton" style={{ width: '15%', height: 16 }} />
          <div className="skeleton" style={{ width: '15%', height: 16 }} />
          <div className="skeleton" style={{ width: '15%', height: 16 }} />
          <div className="skeleton" style={{ width: '15%', height: 16 }} />
          <div className="skeleton" style={{ width: '10%', height: 24, borderRadius: 4 }} />
        </div>
      ))}
    </div>
  );
}
