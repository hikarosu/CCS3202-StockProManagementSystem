import type { Product, StockTransaction } from "../types/inventory";

export const mockProducts: Product[] = [
  { productCode: "P001", productName: "Cardboard Box Small", description: "Single-wall carton 30x20x20 cm", quantity: 520, minStockLevel: 200 },
  { productCode: "P002", productName: "Cardboard Box Medium", description: "Single-wall carton 45x30x30 cm", quantity: 340, minStockLevel: 150 },
  { productCode: "P003", productName: "Cardboard Box Large", description: "Double-wall carton 60x40x40 cm", quantity: 85, minStockLevel: 100 },
  { productCode: "P004", productName: "Packing Tape Clear", description: "Clear OPP tape 48mm x 100m", quantity: 640, minStockLevel: 250 },
  { productCode: "P005", productName: "Packing Tape Brown", description: "Brown OPP tape 48mm x 100m", quantity: 40, minStockLevel: 120 },
  { productCode: "P006", productName: "Bubble Wrap Roll", description: "Air bubble roll 1m x 100m", quantity: 75, minStockLevel: 40 },
  { productCode: "P007", productName: "Shipping Labels A6", description: "Thermal labels 100x150mm, 500 per roll", quantity: 0, minStockLevel: 60 },
  { productCode: "P008", productName: "Storage Bin Medium", description: "Stackable plastic bin 30 L", quantity: 130, minStockLevel: 50 },
  { productCode: "P009", productName: "Storage Bin Large", description: "Stackable plastic bin 60 L", quantity: 28, minStockLevel: 40 },
  { productCode: "P010", productName: "Stretch Film Roll", description: "Pallet wrap 500mm x 300m", quantity: 210, minStockLevel: 80 },
  { productCode: "P011", productName: "Foam Corner Protectors", description: "EPE foam corners, pack of 100", quantity: 95, minStockLevel: 60 },
  { productCode: "P012", productName: "Poly Mailer Bags", description: "Self-seal courier bags 32x42 cm, pack of 100", quantity: 18, minStockLevel: 50 },
];

const d = (daysAgo: number, h: number, m: number) => {
  const dt = new Date();
  dt.setDate(dt.getDate() - daysAgo);
  dt.setHours(h, m, 0, 0);
  return dt.toISOString();
};

const t = (id: number, code: string, type: "IN" | "OUT", quantity: number, date: string): StockTransaction => ({
  transactionId: id,
  productCode: code,
  productName: mockProducts.find((p) => p.productCode === code)!.productName,
  type,
  quantity,
  transactionDate: date,
});

export const mockTransactions: StockTransaction[] = [
  t(1001, "P001", "IN", 600, d(14, 9, 15)),
  t(1002, "P004", "IN", 800, d(13, 10, 30)),
  t(1003, "P007", "IN", 150, d(12, 14, 5)),
  t(1004, "P003", "IN", 200, d(11, 11, 20)),
  t(1005, "P001", "OUT", 80, d(9, 13, 45)),
  t(1006, "P005", "OUT", 110, d(8, 9, 50)),
  t(1007, "P007", "OUT", 150, d(6, 15, 10)),
  t(1008, "P012", "OUT", 32, d(5, 10, 0)),
  t(1009, "P009", "OUT", 12, d(3, 16, 25)),
  t(1010, "P004", "OUT", 160, d(2, 8, 40)),
  t(1011, "P010", "IN", 100, d(1, 9, 30)),
  t(1012, "P003", "OUT", 115, d(1, 14, 15)),
];
