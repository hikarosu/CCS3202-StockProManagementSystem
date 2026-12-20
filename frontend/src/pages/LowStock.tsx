import { ArrowDownToLine, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import StatusBadge from "../components/StatusBadge";
import { Card, EmptyState, ErrorBlock, LoadingBlock, td, th } from "../components/ui";
import { useInventory } from "../context/InventoryContext";
import { getShortage, getStockStatus, isLowStock } from "../types/inventory";

export default function LowStock() {
  const { products, loading, loadError, reload } = useInventory();
  const low = products.filter(isLowStock).sort((a, b) => getShortage(b) - getShortage(a));
  const out = low.filter((p) => p.quantity === 0).length;

  return (
    <>
      <Header title="Low-Stock Items" subtitle="Products with quantity below their minimum stock level." />
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="text-sm text-amber-800">Low-stock products</div>
          <div className="mt-1 text-2xl font-semibold text-amber-900">{low.length}</div>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="text-sm text-red-800">Out of stock</div>
          <div className="mt-1 text-2xl font-semibold text-red-900">{out}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-sm text-slate-500">Total units short</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900">{low.reduce((s, p) => s + getShortage(p), 0).toLocaleString()}</div>
        </div>
      </div>
      <Card flush>
        {loading && products.length === 0 ? (
          <LoadingBlock />
        ) : loadError ? (
          <ErrorBlock message={loadError} onRetry={reload} />
        ) : low.length === 0 ? (
          <EmptyState icon={<CheckCircle2 className="size-6 text-emerald-600" />} title="All products are sufficiently stocked" message="No low-stock or out-of-stock products at the moment." />
        ) : (
          <table className="w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={th}>Product Code</th>
                <th className={th}>Product Name</th>
                <th className={`${th} text-right`}>Current Qty</th>
                <th className={`${th} text-right`}>Min. Level</th>
                <th className={`${th} text-right`}>Shortage</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {low.map((p) => (
                <tr key={p.productCode} className="hover:bg-slate-50">
                  <td className={`${td} font-mono font-medium text-slate-900`}>{p.productCode}</td>
                  <td className={`${td} font-medium text-slate-900`}>{p.productName}</td>
                  <td className={`${td} text-right tabular-nums font-medium`}>{p.quantity.toLocaleString()}</td>
                  <td className={`${td} text-right tabular-nums`}>{p.minStockLevel.toLocaleString()}</td>
                  <td className={`${td} text-right tabular-nums font-semibold text-amber-600`}>{getShortage(p).toLocaleString()}</td>
                  <td className={td}><StatusBadge status={getStockStatus(p)} /></td>
                  <td className={`${td} text-right`}>
                    <Link to={`/stock-in?product=${p.productCode}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white hover:bg-emerald-700">
                      <ArrowDownToLine className="size-3.5" />Stock In
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}
