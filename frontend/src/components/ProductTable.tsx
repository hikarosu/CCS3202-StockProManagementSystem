import { Eye, Pencil } from "lucide-react";
import { getStockStatus, type Product } from "../types/inventory";
import StatusBadge from "./StatusBadge";
import { td, th } from "./ui";

interface Props {
  products: Product[];
  onView: (p: Product) => void;
  onEdit: (p: Product) => void;
}

export default function ProductTable({ products, onView, onEdit }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            <th className={th}>Product Code</th>
            <th className={th}>Product Name</th>
            <th className={th}>Description</th>
            <th className={`${th} text-right`}>Quantity</th>
            <th className={`${th} text-right`}>Min. Level</th>
            <th className={th}>Stock Status</th>
            <th className={`${th} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((p) => (
            <tr key={p.productCode} className="hover:bg-slate-50">
              <td className={`${td} font-mono font-medium text-slate-900`}>{p.productCode}</td>
              <td className={`${td} font-medium text-slate-900`}>{p.productName}</td>
              <td className={`${td} max-w-[14rem] truncate text-slate-500 xl:max-w-xs`} title={p.description}>{p.description}</td>
              <td className={`${td} text-right tabular-nums font-medium`}>{p.quantity.toLocaleString()}</td>
              <td className={`${td} text-right tabular-nums`}>{p.minStockLevel.toLocaleString()}</td>
              <td className={td}><StatusBadge status={getStockStatus(p)} /></td>
              <td className={`${td} text-right`}>
                <div className="inline-flex gap-1">
                  <button onClick={() => onView(p)} title="View details" aria-label={`View ${p.productCode}`} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600">
                    <Eye className="size-4" />
                  </button>
                  <button onClick={() => onEdit(p)} title="Edit product" aria-label={`Edit ${p.productCode}`} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600">
                    <Pencil className="size-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
