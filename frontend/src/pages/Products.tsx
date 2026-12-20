import { Plus, Search, SearchX, X } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import AddProductModal from "../components/AddProductModal";
import EditProductModal from "../components/EditProductModal";
import Header from "../components/Header";
import ProductDetailsModal from "../components/ProductDetailsModal";
import ProductTable from "../components/ProductTable";
import { Button, Card, EmptyState, ErrorBlock, inputCls, LoadingBlock } from "../components/ui";
import { api, ApiError } from "../services/api";
import { useInventory } from "../context/InventoryContext";
import { getStockStatus, type Product } from "../types/inventory";

type SearchMode = "filter" | "code" | "description";
const modeLabels: Record<SearchMode, string> = {
  filter: "Filter table (code, name, description)",
  code: "Exact product code (lookup)",
  description: "Description (server search)",
};
const placeholders: Record<SearchMode, string> = {
  filter: "Filter by product code, name or description",
  code: "Enter exact product code, e.g. P001",
  description: "Search products by description",
};

export default function Products() {
  const { products, loading, loadError, reload } = useInventory();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [mode, setMode] = useState<SearchMode>("filter");
  // Results of a backend search (GET /api/products/{code} or /api/products/search)
  const [serverResults, setServerResults] = useState<Product[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [adding, setAdding] = useState(params.get("add") === "1");
  const [viewCode, setViewCode] = useState<string | null>(null);
  const [editCode, setEditCode] = useState<string | null>(null);

  useEffect(() => {
    if (params.get("add") === "1") {
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const resetServerSearch = () => {
    setServerResults(null);
    setSearchError(null);
  };

  const runServerSearch = async (e: FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (mode === "filter") return;
    if (!q) {
      resetServerSearch();
      return;
    }
    setSearching(true);
    setSearchError(null);
    try {
      if (mode === "code") {
        // Exact lookup: backend resolves the code (HashMap get).
        try {
          setServerResults([await api.getProduct(q.toUpperCase())]);
        } catch (err) {
          if (err instanceof ApiError && err.status === 404) setServerResults([]);
          else throw err;
        }
      } else {
        setServerResults(await api.searchProducts(q));
      }
    } catch (err) {
      setServerResults(null);
      setSearchError(err instanceof Error ? err.message : "Search failed.");
    } finally {
      setSearching(false);
    }
  };

  const changeMode = (m: SearchMode) => {
    setMode(m);
    setSearch("");
    resetServerSearch();
  };
  const clearAll = () => {
    setSearch("");
    setStatus("All");
    resetServerSearch();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    // Server results are shown with the latest shared values for each product.
    const base = serverResults ? serverResults.map((r) => products.find((p) => p.productCode === r.productCode) ?? r) : products;
    return base.filter((p) => {
      const matches = serverResults || mode !== "filter" || !q || p.productCode.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.productName.toLowerCase().includes(q);
      return matches && (status === "All" || getStockStatus(p) === status);
    });
  }, [products, search, status, mode, serverResults]);

  // Resolve from live data so modals always show current values
  const viewing: Product | undefined = products.find((p) => p.productCode === viewCode);
  const editing: Product | undefined = products.find((p) => p.productCode === editCode);
  const hasFilters = search !== "" || status !== "All" || serverResults !== null;

  return (
    <>
      <Header
        title="Product Management"
        subtitle="Maintain product information and monitor stock levels."
        actions={<Button onClick={() => setAdding(true)}><Plus className="size-4" />Add Product</Button>}
      />
      <Card flush>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
          <select className={`${inputCls} w-64`} value={mode} onChange={(e) => changeMode(e.target.value as SearchMode)} aria-label="Search mode">
            {(Object.keys(modeLabels) as SearchMode[]).map((m) => <option key={m} value={m}>{modeLabels[m]}</option>)}
          </select>
          <form onSubmit={runServerSearch} role="search" className="flex min-w-64 flex-1 items-center gap-2">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-2.5 size-4 text-slate-400" />
              <input
                aria-label={modeLabels[mode]}
                className={`${inputCls} pl-9 pr-9`}
                placeholder={placeholders[mode]}
                value={search}
                onChange={(e) => { setSearch(e.target.value); if (mode !== "filter" && serverResults) resetServerSearch(); }}
              />
              {search && (
                <button type="button" onClick={() => { setSearch(""); resetServerSearch(); }} aria-label="Clear search" className="absolute right-2 top-2 rounded p-0.5 text-slate-400 hover:text-slate-600">
                  <X className="size-4" />
                </button>
              )}
            </div>
            {mode !== "filter" && <Button type="submit" loading={searching} disabled={!search.trim()}>Search</Button>}
          </form>
          <select className={`${inputCls} w-40`} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by stock status">
            <option value="All">All statuses</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
          {hasFilters && <Button variant="ghost" onClick={clearAll}>Clear</Button>}
          <span className="ml-auto text-sm text-slate-500">{serverResults ? `${filtered.length} search result${filtered.length === 1 ? "" : "s"}` : `${filtered.length} of ${products.length} products`}</span>
        </div>
        {searchError && <div role="alert" className="border-b border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">{searchError}</div>}
        {loading && products.length === 0 ? (
          <LoadingBlock label="Loading products..." />
        ) : loadError ? (
          <ErrorBlock message={loadError} onRetry={reload} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-6" />}
            title="No products found"
            message={hasFilters ? "No products match your search or filter. Try different keywords." : "There are no products yet. Add your first product."}
            action={hasFilters ? <Button variant="secondary" onClick={clearAll}>Clear search & filters</Button> : <Button onClick={() => setAdding(true)}>Add Product</Button>}
          />
        ) : (
          <ProductTable products={filtered} onView={(p) => setViewCode(p.productCode)} onEdit={(p) => setEditCode(p.productCode)} />
        )}
      </Card>
      {adding && <AddProductModal onClose={() => setAdding(false)} />}
      {viewing && <ProductDetailsModal product={viewing} onClose={() => setViewCode(null)} onEdit={() => { setEditCode(viewing.productCode); setViewCode(null); }} />}
      {editing && <EditProductModal product={editing} onClose={() => setEditCode(null)} />}
    </>
  );
}
