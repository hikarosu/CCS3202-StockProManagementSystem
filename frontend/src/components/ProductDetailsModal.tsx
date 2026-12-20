import { useNavigate } from "react-router-dom";
import { getStockStatus, type Product } from "../types/inventory";
import StatusBadge from "./StatusBadge";
import { Button, Modal } from "./ui";

export default function ProductDetailsModal({ product, onClose, onEdit }: { product: Product; onClose: () => void; onEdit: () => void }) {
  const navigate = useNavigate();
  const status = getStockStatus(product);
  const shortage = Math.max(0, product.minStockLevel - product.quantity);
  const rows: [string, React.ReactNode][] = [
    ["Product Code", <span className="font-mono">{product.productCode}</span>],
    ["Product Name", product.productName],
    ["Description", product.description],
    ["Current Quantity", product.quantity.toLocaleString()],
    ["Minimum Stock Level", product.minStockLevel.toLocaleString()],
    ["Quantity Shortage", shortage.toLocaleString()],
    ["Stock Status", <StatusBadge status={status} />],
  ];
  return (
    <Modal
      title="Product Details"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button variant="secondary" onClick={onEdit}>Edit</Button>
          <Button variant="success" onClick={() => navigate(`/stock-in?product=${product.productCode}`)}>Stock In</Button>
        </>
      }
    >
      <dl className="divide-y divide-slate-100">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-3 gap-4 py-2.5 text-sm">
            <dt className="text-slate-500">{k}</dt>
            <dd className="col-span-2 font-medium text-slate-900">{v}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
