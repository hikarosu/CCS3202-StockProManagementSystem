import { BrowserRouter, Route, Routes } from "react-router-dom";
import { InventoryProvider } from "./context/InventoryContext";
import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import LowStock from "./pages/LowStock";
import Products from "./pages/Products";
import StockIn from "./pages/StockIn";
import StockOut from "./pages/StockOut";
import TransactionHistory from "./pages/TransactionHistory";

export default function App() {
  return (
    <InventoryProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<Products />} />
            <Route path="stock-in" element={<StockIn />} />
            <Route path="stock-out" element={<StockOut />} />
            <Route path="low-stock" element={<LowStock />} />
            <Route path="transactions" element={<TransactionHistory />} />
            <Route path="*" element={<Dashboard />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </InventoryProvider>
  );
}
