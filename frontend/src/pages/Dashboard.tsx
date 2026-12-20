import { AlertTriangle, ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, Boxes, Package, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import StatusBadge, { TypeBadge } from "../components/StatusBadge";
import { Card, EmptyState, ErrorBlock, formatDateTime, LoadingBlock, td, th } from "../components/ui";
import { useInventory } from "../context/InventoryContext";
import { getShortage, getStockStatus, isLowStock } from "../types/inventory";

function Stat({ label, value, icon, tone }: { label: string; value: number; icon: ReactNode; tone: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{label}</span>
        <span className={`flex size-9 items-center justify-center rounded-lg ${tone}`}>{icon}</span>
      </div>
      <div className="mt-3 text-3xl font-semibold tabular-nums text-slate-900">{value.toLocaleString()}</div>
    </div>
  );
}

const quick = "inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors";

export default function Dashboard() {
  const { products, transactions, loading, loadError, reload } = useInventory();
  const low = products.filter(isLowStock).sort((a, b) => getShortage(b) - getShortage(a));
  const recent = [...transactions].sort((a, b) => +new Date(b.transactionDate) - +new Date(a.transactionDate) || b.transactionId - a.transactionId).slice(0, 7);
  const units = products.reduce((s, p) => s + p.quantity, 0);

  return (
    <>
      <Header
        title="Inventory Dashboard"
        subtitle="Overview of current warehouse inventory status."
        actions={
          <>
            <Link to="/products?add=1" className={`${quick} bg-blue-600 text-white hover:bg-blue-700`}><Plus className="size-4" />Add Product</Link>
            <Link to="/stock-in" className={`${quick} bg-emerald-600 text-white hover:bg-emerald-700`}><ArrowDownToLine className="size-4" />Stock In</Link>
            <Link to="/stock-out" className={`${quick} bg-red-600 text-white hover:bg-red-700`}><ArrowUpFromLine className="size-4" />Stock Out</Link>
          </>
        }
      />
      {loading && products.length === 0 ? (
        <Card><LoadingBlock /></Card>
      ) : loadError ? (
        <Card><ErrorBlock message={loadError} onRetry={reload} /></Card>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
            <Stat label="Total Products" value={products.length} icon={<Package className="size-5" />} tone="bg-blue-50 text-blue-600" />
            <Stat label="Total Stock Units" value={units} icon={<Boxes className="size-5" />} tone="bg-slate-100 text-slate-600" />
            <Stat label="Low-Stock Products" value={low.length} icon={<AlertTriangle className="size-5" />} tone="bg-amber-50 text-amber-600" />
            <Stat label="Total Stock Movements" value={transactions.length} icon={<ArrowLeftRight className="size-5" />} tone="bg-emerald-50 text-emerald-600" />
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
            <Card title="Recent Stock Movements" className="xl:col-span-3 self-start" flush action={<Link to="/transactions" className="text-sm font-medium text-blue-600 hover:text-blue-700">View all</Link>}>
              {recent.length === 0 ? (
                <EmptyState icon={<ArrowLeftRight className="size-6" />} title="No stock movements" message="Recorded movements will appear here." />
              ) : (
                <table className="w-full">
                  <thead className="border-b border-slate-200 bg-slate-50">
                    <tr>
                      <th className={th}>Product</th>
                      <th className={th}>Type</th>
                      <th className={`${th} text-right`}>Qty</th>
                      <th className={th}>Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recent.map((t) => (
                      <tr key={t.transactionId}>
                        <td className={td}><div className="font-medium text-slate-900">{t.productName}</div><div className="font-mono text-xs text-slate-500">{t.productCode}</div></td>
                        <td className={td}><TypeBadge type={t.type} /></td>
                        <td className={`${td} text-right font-semibold tabular-nums ${t.type === "IN" ? "text-emerald-600" : "text-red-600"}`}>{t.type === "IN" ? "+" : "-"}{t.quantity.toLocaleString()}</td>
                        <td className={`${td} whitespace-nowrap text-slate-500`}>{formatDateTime(t.transactionDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
            <Card title="Low-Stock Products" className="xl:col-span-2 self-start" flush action={<Link to="/low-stock" className="text-sm font-medium text-blue-600 hover:text-blue-700">View all</Link>}>
              {low.length === 0 ? (
                <EmptyState icon={<Package className="size-6" />} title="All stocked" message="No products are below minimum level." />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {low.slice(0, 6).map((p) => (
                    <li key={p.productCode} className="flex items-center justify-between gap-3 px-5 py-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-slate-900">{p.productName}</div>
                        <div className="text-xs text-slate-500"><span className="font-mono">{p.productCode}</span> · {p.quantity} / {p.minStockLevel} units</div>
                      </div>
                      <StatusBadge status={getStockStatus(p)} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      )}
    </>
  );
}
