export interface Product {
  productCode: string;
  productName: string;
  description: string;
  quantity: number;
  minStockLevel: number;
}

export interface StockTransaction {
  transactionId: number;
  productCode: string;
  productName: string;
  type: "IN" | "OUT";
  quantity: number;
  transactionDate: string;
}

export interface StockMovementRequest {
  productCode: string;
  quantity: number;
}

export type StockStatus = "In Stock" | "Low Stock" | "Out of Stock";

export function getStockStatus(p: Pick<Product, "quantity" | "minStockLevel">): StockStatus {
  if (p.quantity === 0) return "Out of Stock";
  if (p.quantity < p.minStockLevel) return "Low Stock";
  return "In Stock";
}

/** A product needs attention when it is out of stock or below its minimum level. */
export function isLowStock(p: Pick<Product, "quantity" | "minStockLevel">): boolean {
  return p.quantity === 0 || p.quantity < p.minStockLevel;
}

/** Units missing to reach the minimum level; never negative. */
export function getShortage(p: Pick<Product, "quantity" | "minStockLevel">): number {
  return Math.max(0, p.minStockLevel - p.quantity);
}
