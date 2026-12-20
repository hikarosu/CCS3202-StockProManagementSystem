import { History, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import Header from "../components/Header";
import { TypeBadge } from "../components/StatusBadge";
import { Button, Card, EmptyState, ErrorBlock, formatDateTime, inputCls, LoadingBlock, td, th } from "../components/ui";
import { useInventory } from "../context/InventoryContext";

export default function TransactionHistory() {
  const { transactions, loading, loadError, reload } = useInventory();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const f = from ? new Date(from + "T00:00:00").getTime() : -Infinity;
    const t = to ? new Date(to + "T23:59:59.999").getTime() : Infinity;
    return transactions
      .filter((x) => {
        const time = new Date(x.transactionDate).getTime();
        return (
          (!q || x.productCode.toLowerCase().includes(q) || x.productName.toLowerCase().includes(q)) &&
          (type === "ALL" || x.type === type) &&
          time >= f &&
          time <= t
        );
      })
      .sort((a, b) => +new Date(b.transactionDate) - +new Date(a.transactionDate) || b.transactionId - a.transactionId);
  }, [transactions, search, type, from, to]);

  const dirty = search || type !== "ALL" || from || to;
  const clear = () => { setSearch(""); setType("ALL"); setFrom(""); setTo(""); };
  const rangeInvalid = from && to && from > to;

  return (
    <>
      <Header title="Transaction History" subtitle="Read-only record of all stock movements, most recent first." />
      <Card flush>
        <div className="flex flex-wrap items-end gap-3 border-b border-slate-200 p-4">
          <div className="relative w-72">
            <Search className="absolute left-3 top-2.5 size-4 text-slate-400" />
            <input className={`${inputCls} pl-9 pr-9`} placeholder="Search by product code or name" value={search} onChange={(e) => setSearch(e.target.value)} />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-2 top-2 rounded p-0.5 text-slate-400 hover:text-slate-600"><X className="size-4" /></button>
            )}
          </div>
          <select className={`${inputCls} w-36`} value={type} onChange={(e) => setType(e.target.value)} aria-label="Transaction type">
            <option value="ALL">All types</option>
            <option value="IN">Stock In</option>
            <option value="OUT">Stock Out</option>
          </select>
          <div className="flex items-center gap-2">
            <input type="date" className={`${inputCls} w-40`} value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
            <span className="text-sm text-slate-400">to</span>
            <input type="date" className={`${inputCls} w-40`} value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
          </div>
          <Button variant="secondary" onClick={clear} disabled={!dirty}>Clear Filters</Button>
          <span className="ml-auto text-sm text-slate-500">{rows.length} of {transactions.length} records</span>
        </div>
        {rangeInvalid && <div className="bg-amber-50 px-4 py-2 text-sm text-amber-800">The start date is after the end date.</div>}
        {loading && transactions.length === 0 ? (
          <LoadingBlock label="Loading transactions..." />
        ) : loadError ? (
          <ErrorBlock message={loadError} onRetry={reload} />
        ) : rows.length === 0 ? (
          <EmptyState icon={<History className="size-6" />} title="No transactions found" message="No stock movements match the current filters." action={dirty ? <Button variant="secondary" onClick={clear}>Clear Filters</Button> : undefined} />
        ) : (
          <table className="w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={th}>Transaction ID</th>
                <th className={th}>Product Code</th>
                <th className={th}>Product Name</th>
                <th className={th}>Type</th>
                <th className={`${th} text-right`}>Quantity</th>
                <th className={th}>Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((t) => (
                <tr key={t.transactionId} className="hover:bg-slate-50">
                  <td className={`${td} font-mono`}>#{t.transactionId}</td>
                  <td className={`${td} font-mono font-medium text-slate-900`}>{t.productCode}</td>
                  <td className={`${td} font-medium text-slate-900`}>{t.productName}</td>
                  <td className={td}><TypeBadge type={t.type} /></td>
                  <td className={`${td} text-right font-semibold tabular-nums ${t.type === "IN" ? "text-emerald-600" : "text-red-600"}`}>{t.type === "IN" ? "+" : "-"}{t.quantity.toLocaleString()}</td>
                  <td className={`${td} whitespace-nowrap text-slate-500`}>{formatDateTime(t.transactionDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}
