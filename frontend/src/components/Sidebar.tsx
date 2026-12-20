import { NavLink } from "react-router-dom";
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, History, LayoutDashboard, Package, Warehouse } from "lucide-react";
import { useInventory, type ConnectionStatus } from "../context/InventoryContext";

const items = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/products", label: "Product Management", icon: Package },
  { to: "/stock-in", label: "Stock In", icon: ArrowDownToLine },
  { to: "/stock-out", label: "Stock Out", icon: ArrowUpFromLine },
  { to: "/low-stock", label: "Low-Stock Items", icon: AlertTriangle },
  { to: "/transactions", label: "Transaction History", icon: History },
];

const statusInfo: Record<ConnectionStatus, { dot: string; label: string }> = {
  mock: { dot: "bg-amber-400", label: "Mock data (local storage)" },
  checking: { dot: "bg-slate-400 animate-pulse", label: "Checking API connection..." },
  online: { dot: "bg-emerald-400", label: "API reachable" },
  offline: { dot: "bg-red-400", label: "API unreachable" },
};

export default function Sidebar() {
  const { connection, reload } = useInventory();
  const info = statusInfo[connection];
  return (
    <aside className="flex w-56 xl:w-64 shrink-0 flex-col bg-slate-900 text-slate-300">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white">
          <Warehouse className="size-5" />
        </div>
        <div className="leading-tight">
          <div className="text-base font-semibold text-white">StockPro</div>
          <div className="text-[11px] text-slate-400">Inventory & Warehouse</div>
        </div>
      </div>
      <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-4">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Icon className="size-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 px-5 py-4 text-xs text-slate-400">
        <div className="font-medium text-slate-300">StockPro Sdn. Bhd.</div>
        <div className="mt-1 flex items-center gap-1.5" role="status">
          <span className={`size-1.5 shrink-0 rounded-full ${info.dot}`} />
          {info.label}
        </div>
        {connection === "offline" && (
          <button onClick={() => void reload()} className="mt-1.5 text-blue-300 underline hover:text-white">
            Retry connection
          </button>
        )}
      </div>
    </aside>
  );
}
