import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { API_MODE, api } from "../services/api";
import type { Product, StockTransaction } from "../types/inventory";

export interface Toast {
  id: number;
  kind: "success" | "error";
  message: string;
}

export type ConnectionStatus = "mock" | "checking" | "online" | "offline";

/** `refreshed: false` means the operation succeeded but reloading data failed. */
export interface MutationResult {
  refreshed: boolean;
}

interface InventoryState {
  connection: ConnectionStatus;
  /** True when a write succeeded but the follow-up refresh failed: on-screen data may be stale. */
  refreshFailed: boolean;
  products: Product[];
  transactions: StockTransaction[];
  loading: boolean;
  loadError: string | null;
  toasts: Toast[];
  reload: () => Promise<void>;
  addProduct: (p: Product) => Promise<MutationResult>;
  updateProduct: (code: string, p: Product) => Promise<MutationResult>;
  stockIn: (code: string, quantity: number) => Promise<MutationResult>;
  stockOut: (code: string, quantity: number) => Promise<MutationResult>;
  notify: (kind: Toast["kind"], message: string) => void;
  dismissToast: (id: number) => void;
}

const Ctx = createContext<InventoryState | null>(null);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [connection, setConnection] = useState<ConnectionStatus>(API_MODE === "real" ? "checking" : "mock");
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback(
    (kind: Toast["kind"], message: string) => {
      const id = nextId.current++;
      setToasts((t) => [...t, { id, kind, message }]);
      setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast],
  );

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    if (API_MODE === "real") setConnection("checking");
    try {
      const [p, t] = await Promise.all([api.getProducts(), api.getTransactions()]);
      setProducts(p);
      setTransactions(t);
      setRefreshFailed(false);
      if (API_MODE === "real") setConnection("online");
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Failed to load data.");
      if (API_MODE === "real") setConnection("offline");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Mutations: call API, then refresh shared data from the source of truth.
  const refresh = useCallback(async () => {
    const [p, t] = await Promise.all([api.getProducts(), api.getTransactions()]);
    setProducts(p);
    setTransactions(t);
  }, []);

  // Run a write, then refresh. A failed write throws (nothing happened). A failed
  // refresh after a successful write is reported without repeating the write.
  const mutate = useCallback(
    async (write: () => Promise<unknown>): Promise<MutationResult> => {
      try {
        await write();
      } catch (e) {
        if (API_MODE === "real" && e instanceof Error && e.message.startsWith("Cannot reach")) setConnection("offline");
        throw e;
      }
      try {
        await refresh();
        setRefreshFailed(false);
        if (API_MODE === "real") setConnection("online");
        return { refreshed: true };
      } catch {
        setRefreshFailed(true);
        if (API_MODE === "real") setConnection("offline");
        return { refreshed: false };
      }
    },
    [refresh],
  );

  const value = useMemo<InventoryState>(
    () => ({
      products,
      transactions,
      loading,
      loadError,
      toasts,
      reload,
      notify,
      dismissToast,
      connection,
      refreshFailed,
      addProduct: (p) => mutate(() => api.addProduct(p)),
      updateProduct: (code, p) => mutate(() => api.updateProduct(code, p)),
      stockIn: (productCode, quantity) => mutate(() => api.stockIn({ productCode, quantity })),
      stockOut: (productCode, quantity) => mutate(() => api.stockOut({ productCode, quantity })),
    }),
    [products, transactions, loading, loadError, toasts, reload, notify, dismissToast, mutate, connection, refreshFailed],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useInventory() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useInventory must be used within InventoryProvider");
  return v;
}
