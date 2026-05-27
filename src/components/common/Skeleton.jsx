export const SkeletonCard = () => (
  <div className="card animate-pulse">
    <div className="flex items-center gap-4">
      <div className="skeleton w-14 h-14 rounded-xl" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-7 w-16 rounded" />
      </div>
    </div>
  </div>
);

export const SkeletonRow = () => (
  <tr>
    {Array.from({ length: 6 }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <div className="skeleton h-4 rounded" style={{ width: `${60 + Math.random() * 40}%` }} />
      </td>
    ))}
  </tr>
);

export const SkeletonText = ({ lines = 3 }) => (
  <div className="space-y-2">
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className="skeleton h-4 rounded" style={{ width: `${50 + Math.random() * 50}%` }} />
    ))}
  </div>
);

export default function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} />;
}
