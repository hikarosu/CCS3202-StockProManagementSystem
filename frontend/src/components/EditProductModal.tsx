import { useRef, useState, type FormEvent } from "react";
import { useInventory } from "../context/InventoryContext";
import type { Product } from "../types/inventory";
import { parseWholeNumber } from "../utils/validation";
import { Button, Field, inputCls, Modal } from "./ui";

export default function EditProductModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const { updateProduct, notify } = useInventory();
  const [f, setF] = useState({ productName: product.productName, description: product.description, minStockLevel: String(product.minStockLevel) });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.productName.trim()) er.productName = "Product name is required.";
    if (!f.description.trim()) er.description = "Description is required.";
    const min = parseWholeNumber(f.minStockLevel, "Minimum stock level");
    if (min.error) er.minStockLevel = min.error;
    setErrors(er);
    if (Object.keys(er).length || busy.current) return;
    busy.current = true;
    setSaving(true);
    try {
      await updateProduct(product.productCode, {
        productCode: product.productCode,
        productName: f.productName.trim(),
        description: f.description.trim(),
        quantity: product.quantity,
        minStockLevel: min.value!,
      });
      notify("success", `Product ${product.productCode} updated.`);
      onClose();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Failed to update product." });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Edit Product"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="edit-product-form" loading={saving}>Save Changes</Button>
        </>
      }
    >
      <form id="edit-product-form" onSubmit={submit} noValidate className="space-y-4">
        {errors.form && <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errors.form}</div>}
        <Field label="Product Code" hint="Product code cannot be changed.">
          <input className={inputCls} value={product.productCode} disabled readOnly />
        </Field>
        <Field label="Product Name" error={errors.productName}>
          <input autoFocus className={inputCls} value={f.productName} onChange={set("productName")} />
        </Field>
        <Field label="Description" error={errors.description}>
          <textarea rows={3} className={`${inputCls} h-auto py-2`} value={f.description} onChange={set("description")} />
        </Field>
        <Field label="Minimum Stock Level" error={errors.minStockLevel} hint="Quantity can only be changed through Stock In and Stock Out.">
          <input inputMode="numeric" className={inputCls} value={f.minStockLevel} onChange={set("minStockLevel")} />
        </Field>
      </form>
    </Modal>
  );
}
