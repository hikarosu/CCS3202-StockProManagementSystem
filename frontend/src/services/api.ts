/**
 * Centralized API service.
 * Components must only talk to this module.
 *
 * Config (Vite env):
 *   VITE_API_MODE     = "mock" (default) | "real"
 *   VITE_API_BASE_URL = default "http://localhost:8080"
 *
 * In real mode the Spring Boot backend is the source of truth and failures are
 * surfaced as errors (no silent fallback to mock).
 */
import type { Product, StockMovementRequest, StockTransaction } from "../types/inventory";
import { isLowStock } from "../types/inventory";
import { isJavaInt, MAX_INT } from "../utils/validation";
import { mockProducts, mockTransactions } from "../data/mockData";

export const API_MODE: "mock" | "real" = import.meta.env.VITE_API_MODE === "real" ? "real" : "mock";
export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:8080";

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

/* ------------------------------------------------------------------ */
/* Real API implementation (Spring Boot REST)                          */
/* ------------------------------------------------------------------ */
async function http<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(`Cannot reach the server at ${API_BASE_URL}. Is the Spring Boot API running?`);
  }
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      msg = body.message || body.error || msg;
    } catch {
      /* ignore */
    }
    throw new ApiError(msg, res.status);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

const realApi = {
  getProducts: () => http<Product[]>("/api/products"),
  getProduct: (code: string) => http<Product>(`/api/products/${encodeURIComponent(code)}`),
  searchProducts: (description: string) =>
    http<Product[]>(`/api/products/search?description=${encodeURIComponent(description)}`),
  addProduct: (p: Product) => http<Product>("/api/products", { method: "POST", body: JSON.stringify(p) }),
  updateProduct: (code: string, p: Product) =>
    http<Product>(`/api/products/${encodeURIComponent(code)}`, { method: "PUT", body: JSON.stringify(p) }),
  stockIn: (r: StockMovementRequest) =>
    http<StockTransaction>("/api/stock/in", { method: "POST", body: JSON.stringify(r) }),
  stockOut: (r: StockMovementRequest) =>
    http<StockTransaction>("/api/stock/out", { method: "POST", body: JSON.stringify(r) }),
  getLowStock: () => http<Product[]>("/api/products/low-stock"),
  getTransactions: () => http<StockTransaction[]>("/api/transactions"),
};

/* ------------------------------------------------------------------ */
/* TEMPORARY mock persistence (localStorage). Replaced by real API.    */
/* ------------------------------------------------------------------ */
const LS_P = "stockpro.products.v1";
const LS_T = "stockpro.transactions.v1";

function load<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T[];
  } catch {
    /* ignore */
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
}
const save = (key: string, v: unknown) => localStorage.setItem(key, JSON.stringify(v));
const delay = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 250));

const isCount = isJavaInt;

function validateProduct(p: Product) {
  if (!p.productCode?.trim() || !p.productName?.trim() || !p.description?.trim())
    throw new ApiError("Product code, name and description are required.");
  if (!isCount(p.quantity) || !isCount(p.minStockLevel))
    throw new ApiError("Quantity and minimum stock level must be whole numbers between 0 and 2,147,483,647.");
}

function mockMove(type: "IN" | "OUT", r: StockMovementRequest): StockTransaction {
  const products = load<Product>(LS_P, mockProducts);
  const txs = load<StockTransaction>(LS_T, mockTransactions);
  const p = products.find((x) => x.productCode === r.productCode);
  if (!p) throw new ApiError(`Product ${r.productCode} not found.`);
  if (!Number.isSafeInteger(r.quantity) || r.quantity <= 0 || r.quantity > MAX_INT)
    throw new ApiError("Quantity must be a positive whole number not exceeding 2,147,483,647.");
  if (type === "IN" && p.quantity + r.quantity > MAX_INT)
    throw new ApiError("Resulting stock would exceed the maximum supported quantity (2,147,483,647).");
  if (type === "OUT" && r.quantity > p.quantity)
    throw new ApiError(`Insufficient stock. Only ${p.quantity} units available.`);
  p.quantity += type === "IN" ? r.quantity : -r.quantity;
  const tx: StockTransaction = {
    transactionId: Math.max(1000, ...txs.map((t) => t.transactionId)) + 1,
    productCode: p.productCode,
    productName: p.productName,
    type,
    quantity: r.quantity,
    transactionDate: new Date().toISOString(),
  };
  txs.push(tx);
  save(LS_P, products);
  save(LS_T, txs);
  return tx;
}

const mockApi: typeof realApi = {
  getProducts: async () => delay(load<Product>(LS_P, mockProducts)),
  getProduct: async (code) => {
    const p = load<Product>(LS_P, mockProducts).find((x) => x.productCode === code);
    if (!p) throw new ApiError(`Product ${code} not found.`, 404);
    return delay(p);
  },
  searchProducts: async (q) =>
    delay(load<Product>(LS_P, mockProducts).filter((p) => p.description.toLowerCase().includes(q.toLowerCase()))),
  addProduct: async (p) => {
    const products = load<Product>(LS_P, mockProducts);
    validateProduct(p);
    const code = p.productCode.trim().toUpperCase();
    if (products.some((x) => x.productCode === code)) throw new ApiError(`Product code ${code} already exists.`);
    const np: Product = { ...p, productCode: code, productName: p.productName.trim(), description: p.description.trim() };
    products.push(np);
    save(LS_P, products);
    if (np.quantity > 0) {
      const txs = load<StockTransaction>(LS_T, mockTransactions);
      txs.push({
        transactionId: Math.max(1000, ...txs.map((t) => t.transactionId)) + 1,
        productCode: code,
        productName: np.productName,
        type: "IN",
        quantity: np.quantity,
        transactionDate: new Date().toISOString(),
      });
      save(LS_T, txs);
    }
    return delay(np);
  },
  updateProduct: async (code, p) => {
    const products = load<Product>(LS_P, mockProducts);
    const cur = products.find((x) => x.productCode === code);
    if (!cur) throw new ApiError(`Product ${code} not found.`);
    if (!p.productName?.trim() || !p.description?.trim()) throw new ApiError("Name and description are required.");
    if (!isCount(p.minStockLevel)) throw new ApiError("Minimum stock level must be a whole number between 0 and 2,147,483,647.");
    // quantity can only change through stock movements
    cur.productName = p.productName.trim();
    cur.description = p.description.trim();
    cur.minStockLevel = p.minStockLevel;
    save(LS_P, products);
    // Historical transactions are immutable: they keep the product name recorded at the time.
    return delay({ ...cur });
  },
  stockIn: async (r) => delay(mockMove("IN", r)),
  stockOut: async (r) => delay(mockMove("OUT", r)),
  getLowStock: async () =>
    delay(load<Product>(LS_P, mockProducts).filter(isLowStock)),
  getTransactions: async () => delay([...load<StockTransaction>(LS_T, mockTransactions)]),
};

export const api = API_MODE === "real" ? realApi : mockApi;
