import type { StockStatus } from "../types/inventory";

const styles: Record<StockStatus, string> = {
  "In Stock": "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  "Low Stock": "bg-amber-50 text-amber-700 ring-amber-600/25",
  "Out of Stock": "bg-red-50 text-red-700 ring-red-600/20",
};
const dots: Record<StockStatus, string> = {
  "In Stock": "bg-emerald-500",
  "Low Stock": "bg-amber-500",
  "Out of Stock": "bg-red-500",
};

export default function StatusBadge({ status }: { status: StockStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status]}`}>
      <span className={`size-1.5 rounded-full ${dots[status]}`} />
      {status}
    </span>
  );
}

export function TypeBadge({ type }: { type: "IN" | "OUT" }) {
  return type === "IN" ? (
    <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
      Stock In
    </span>
  ) : (
    <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-600/20">
      Stock Out
    </span>
  );
}
