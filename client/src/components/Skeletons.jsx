export function SkeletonCard() {
  return (
    <div className="card p-6 space-y-3">
      <div className="skeleton h-4 w-24" />
      <div className="skeleton h-8 w-16" />
      <div className="skeleton h-3 w-32" />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <tr>
      {[180, 200, 100, 90, 100, 80].map((w, i) => (
        <td key={i} className="px-4 py-3.5">
          <div className={`skeleton h-4`} style={{ width: w }} />
        </td>
      ))}
    </tr>
  );
}

export function SkeletonLeadDetail() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="skeleton h-8 w-64" />
      <div className="grid grid-cols-2 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="skeleton h-20 rounded-xl" />)}
      </div>
      <div className="skeleton h-48 rounded-xl" />
    </div>
  );
}
