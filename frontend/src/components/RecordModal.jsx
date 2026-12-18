import { useEffect, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { api, send } from "../api";
function RecordModal({ modal, close, done }) {
  const [busy, setBusy] = useState(false),
    [err, setErr] = useState(""),
    [form, setForm] = useState({}),
    [choices, setChoices] = useState({ products: [], categories: [], suppliers: [], variants: [], roles: [] });
  useEffect(() => {
    Promise.allSettled([
      api("/products?limit=200"), api("/categories?limit=200"),
      api("/suppliers?limit=200"), api("/variants?limit=200"), api("/roles?limit=200"),
    ]).then((results) => {
      const list = (r) => r.status === "fulfilled" ? (Array.isArray(r.value) ? r.value : r.value?.data || []) : [];
      setChoices({ products: list(results[0]), categories: list(results[1]), suppliers: list(results[2]), variants: list(results[3]), roles: list(results[4]) });
    });
  }, []);
  const update = (k, v) => setForm({ ...form, [k]: v });
  const title =
    modal.type === "sale"
      ? "Record a sale"
      : modal.type === "purchase"
        ? "Create purchase order"
        : `Add ${modal.name?.slice(0, -1).toLowerCase()}`;
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      if (modal.type === "create") {
        const key = ({ "Team & access": "users" })[modal.name] || modal.name.toLowerCase();
        const body = { ...form };
        if (key === "users") body.role_ids = (form.role_ids || []).map(Number);
        await send("/" + key, "POST", body);
      } else if (modal.type === "sale") {
        await send("/sales", "POST", {
          ...form,
          discount: Number(form.discount || 0),
          items: [
            {
              variant_id: Number(form.variant_id),
              quantity: Number(form.quantity),
              ...(form.unit_price
                ? { unit_price: Number(form.unit_price) }
                : {}),
            },
          ],
        });
      } else {
        await send("/purchase-orders", "POST", {
          ...form,
          supplier_id: Number(form.supplier_id),
          items: [
            {
              variant_id: Number(form.variant_id),
              quantity: Number(form.quantity),
              unit_cost: Number(form.unit_cost),
            },
          ],
        });
      }
      done();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="modal-scrim"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <form className="modal" onSubmit={submit}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">VETPHARMA WORKSPACE</span>
            <h2>{title}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={close}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-fields">
          {modal.type === "create" && modal.name === "Products" ? (
            <>
              <Field
                label="Product name"
                name="name"
                update={update}
                required
              />
              <Field
                label="Product code"
                name="code"
                update={update}
                required
              />
              <Choice label="Category" name="category_id" update={update} options={choices.categories} empty="Uncategorized" />
              <Field label="Description" name="description" update={update} />
              <Toggle
                label="Requires cold storage"
                name="requires_cold_storage"
                update={update}
              />
            </>
          ) : (modal.type === "create" && modal.name === "Categories") ||
            (modal.type === "create" && modal.name === "Brands") ? (
            <>
              <Field label="Name" name="name" update={update} required />
              <Field label="Code" name="code" update={update} />
              <Field label="Description" name="description" update={update} />
            </>
          ) : modal.type === "create" && modal.name === "Variants" ? (
            <>
              <Choice label="Product" name="product_id" update={update} options={choices.products} required />
              <Field label="SKU" name="sku" update={update} />
              <Field label="Unit" name="unit" update={update} required />
              <Field label="Package label" name="package_label" update={update} required />
              <div className="two-fields"><Field label="Package size" name="package_size" update={update} type="number" required /><Field label="Reorder level" name="reorder_level" update={update} type="number" /></div>
              <div className="two-fields"><Field label="Cost price" name="cost_price" update={update} type="number" required /><Field label="Selling price" name="selling_price" update={update} type="number" required /></div>
            </>
          ) : modal.type === "create" && ["Roles", "Permissions"].includes(modal.name) ? (
            <><Field label="Name" name="name" update={update} required /><Field label="Description" name="description" update={update} /></>
          ) : modal.type === "create" && modal.name === "Team & access" ? (
            <>
              <Field label="Full name" name="full_name" update={update} required />
              <Field label="Username" name="username" update={update} required />
              <Field label="Email" name="email" update={update} type="email" required />
              <Field label="Temporary password" name="password" update={update} type="password" required />
              <MultiChoice label="Roles" name="role_ids" update={update} options={choices.roles} />
            </>
          ) : modal.type === "create" ? (
            <>
              <Field
                label="Supplier name"
                name="name"
                update={update}
                required
              />
              <Field label="Phone" name="phone" update={update} />
              <Field label="Email" name="email" update={update} type="email" />
              <Field label="Address" name="address" update={update} />
            </>
          ) : modal.type === "sale" ? (
            <>
              <Field
                label="Customer name"
                name="customer_name"
                update={update}
              />
              <Field
                label="Customer phone"
                name="customer_phone"
                update={update}
              />
              <Choice label="Product variant" name="variant_id" update={update} options={choices.variants} required />
              <div className="two-fields">
                <Field
                  label="Quantity"
                  name="quantity"
                  update={update}
                  type="number"
                  required
                />
                <Field
                  label="Unit price (optional)"
                  name="unit_price"
                  update={update}
                  type="number"
                />
              </div>
              <div className="two-fields">
                <Field
                  label="Discount"
                  name="discount"
                  update={update}
                  type="number"
                />
                <Select
                  label="Payment method"
                  name="payment_method"
                  update={update}
                  options={["CASH", "CARD", "TRANSFER"]}
                />
              </div>
              <Select
                label="Payment status"
                name="payment_status"
                update={update}
                options={["PAID", "PENDING"]}
              />
            </>
          ) : (
            <>
              <Choice label="Supplier" name="supplier_id" update={update} options={choices.suppliers} required />
              <Choice label="Product variant" name="variant_id" update={update} options={choices.variants} required />
              <div className="two-fields">
                <Field
                  label="Quantity"
                  name="quantity"
                  update={update}
                  type="number"
                  required
                />
                <Field
                  label="Unit cost"
                  name="unit_cost"
                  update={update}
                  type="number"
                  required
                />
              </div>
              <div className="two-fields">
                <Field
                  label="Order date"
                  name="order_date"
                  update={update}
                  type="date"
                />
                <Field
                  label="Expected date"
                  name="expected_date"
                  update={update}
                  type="date"
                />
              </div>
              <Field label="Note" name="note" update={update} />
            </>
          )}
        </div>
        {err && <div className="error-box">{err}</div>}
        <div className="modal-foot">
          <button type="button" className="btn btn-quiet" onClick={close}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Save record"} <ArrowUpRight size={15} />
          </button>
        </div>
      </form>
    </div>
  );
}
function Field({ label, name, update, type = "text", required = false }) {
  return (
    <label>
      {label}
      <input
        type={type}
        required={required}
        min={type === "number" ? "0" : undefined}
        step={type === "number" ? "any" : undefined}
        onChange={(e) => update(name, e.target.value)}
      />
    </label>
  );
}
function Select({ label, name, update, options }) {
  return (
    <label>
      {label}
      <select
        defaultValue={options[0]}
        onChange={(e) => update(name, e.target.value)}
      >
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}
function Choice({ label, name, update, options, required = false, empty }) {
  return (
    <label>
      {label}
      <select required={required} defaultValue="" onChange={(e) => update(name, e.target.value)}>
        <option value="">{empty || "Choose…"}</option>
        {options.map((x) => <option key={x.id} value={x.id}>{x.name || x.full_name || x.username || x.sku || x.package_label || x.id}</option>)}
      </select>
    </label>
  );
}
function MultiChoice({ label, name, update, options }) {
  const [selected, setSelected] = useState([]);
  return (
    <fieldset className="choice-list">
      <legend>{label}</legend>
      {options.map((x) => (
        <label key={x.id}>
          <input type="checkbox" checked={selected.includes(String(x.id))} onChange={(e) => {
            const next = e.target.checked ? [...selected, String(x.id)] : selected.filter((id) => id !== String(x.id));
            setSelected(next); update(name, next);
          }} /> {x.name}
        </label>
      ))}
    </fieldset>
  );
}
function Toggle({ label, name, update }) {
  return (
    <label className="toggle-label">
      {label}
      <input type="checkbox" onChange={(e) => update(name, e.target.checked)} />
    </label>
  );
}
export default RecordModal;
