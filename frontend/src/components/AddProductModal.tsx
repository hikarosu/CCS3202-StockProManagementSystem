import { useRef, useState, type FormEvent } from "react";
import { useInventory } from "../context/InventoryContext";
import { parseWholeNumber } from "../utils/validation";
import { Button, Field, inputCls, Modal } from "./ui";

export default function AddProductModal({ onClose }: { onClose: () => void }) {
  const { products, addProduct, notify } = useInventory();
  const [f, setF] = useState({ productCode: "", productName: "", description: "", quantity: "0", minStockLevel: "0" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    const code = f.productCode.trim().toUpperCase();
    if (!code) er.productCode = "Product code is required.";
    else if (products.some((p) => p.productCode.toUpperCase() === code)) er.productCode = `Product code ${code} already exists.`;
    if (!f.productName.trim()) er.productName = "Product name is required.";
    if (!f.description.trim()) er.description = "Description is required.";
    const qty = parseWholeNumber(f.quantity, "Initial quantity");
    const min = parseWholeNumber(f.minStockLevel, "Minimum stock level");
    if (qty.error) er.quantity = qty.error;
    if (min.error) er.minStockLevel = min.error;
    setErrors(er);
    if (Object.keys(er).length || busy.current) return;
    busy.current = true;
    setSaving(true);
    try {
      await addProduct({
        productCode: code,
        productName: f.productName.trim(),
        description: f.description.trim(),
        quantity: qty.value!,
        minStockLevel: min.value!,
      });
      notify("success", `Product ${code} added successfully.`);
      onClose();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Failed to add product." });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Add Product"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="add-product-form" loading={saving}>Save Product</Button>
        </>
      }
    >
      <form id="add-product-form" onSubmit={submit} noValidate className="space-y-4">
        {errors.form && <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errors.form}</div>}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Product Code" error={errors.productCode}>
            <input autoFocus maxLength={30} className={inputCls} value={f.productCode} onChange={set("productCode")} placeholder="e.g. P013" />
          </Field>
          <Field label="Product Name" error={errors.productName}>
            <input className={inputCls} value={f.productName} onChange={set("productName")} />
          </Field>
        </div>
        <Field label="Description" error={errors.description}>
          <textarea rows={3} className={`${inputCls} h-auto py-2`} value={f.description} onChange={set("description")} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Initial Quantity" error={errors.quantity} hint="A positive amount is recorded as Stock In.">
            <input inputMode="numeric" className={inputCls} value={f.quantity} onChange={set("quantity")} />
          </Field>
          <Field label="Minimum Stock Level" error={errors.minStockLevel}>
            <input inputMode="numeric" className={inputCls} value={f.minStockLevel} onChange={set("minStockLevel")} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
