import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ChevronLeft,
  ChevronRight,
  Package,
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  Plus,
} from "lucide-react";
import { api, date, money } from "../api";
import { paths } from "../config/navigation";
import { Empty, Status } from "../components/Feedback";
import RecordDetails from "../components/RecordDetails";
const columns = {
  Inventory: [
    ["product", "Product"],
    ["package_label", "Package"],
    ["sku", "SKU"],
    ["available", "Available"],
    ["expired", "Expired"],
    ["reorder_level", "Reorder at"],
  ],
  StockBatches: [["id", "Batch ID"], ["batch_number", "Batch"], ["variant_id", "Variant"], ["expiry_date", "Expires"], ["quantity_on_hand", "On hand"], ["supplier_id", "Supplier"]],
  StockMovements: [["id", "ID"], ["variant_id", "Variant"], ["batch_id", "Batch"], ["type", "Type"], ["quantity", "Quantity"], ["reason", "Reason"]],
  Products: [
    ["code", "Code"],
    ["name", "Product"],
    ["category_id", "Category"],
    ["status", "Status"],
  ],
  Variants: [
    ["id", "ID"], ["product_id", "Product ID"], ["sku", "SKU"],
    ["package_label", "Package"], ["selling_price", "Price"],
    ["reorder_level", "Reorder at"], ["status", "Status"],
  ],
  Sales: [
    ["invoice_number", "Invoice"],
    ["customer_name", "Customer"],
    ["sale_date", "Date"],
    ["total_amount", "Total"],
    ["payment_status", "Status"],
  ],
  Purchases: [
    ["po_number", "Order"],
    ["supplier_name", "Supplier"],
    ["order_date", "Date"],
    ["total_amount", "Total"],
    ["status", "Status"],
  ],
  Categories: [
    ["code", "Code"],
    ["name", "Name"],
    ["description", "Description"],
    ["status", "Status"],
  ],
  Brands: [
    ["code", "Code"],
    ["name", "Name"],
    ["description", "Description"],
    ["status", "Status"],
  ],
  Suppliers: [
    ["name", "Supplier"],
    ["phone", "Phone"],
    ["email", "Email"],
    ["address", "Address"],
    ["status", "Status"],
  ],
  "Team & access": [
    ["username", "Username"],
    ["full_name", "Name"],
    ["email", "Email"],
    ["status", "Status"],
    ["roles", "Roles"],
  ],
  Roles: [["name", "Role"], ["description", "Description"], ["status", "Status"]],
  Permissions: [["name", "Permission"], ["description", "Description"], ["status", "Status"]],
};
function RecordsPage({
  name,
  search,
  setSearch,
  notify,
  onCreate,
  onSale,
  onPurchase,
}) {
  const [rows, setRows] = useState([]),
    [categories, setCategories] = useState([]),
    [busy, setBusy] = useState(true),
    [error, setError] = useState(""),
    [page, setPage] = useState(1),
    [detail, setDetail] = useState(null),
    [stockView, setStockView] = useState("summary"),
    [adjustment, setAdjustment] = useState(null),
    [adjustForm, setAdjustForm] = useState({ quantity: "", reason: "" });
  const path = paths[name];
  const requestPath = name === "Inventory" ? `${path}/${stockView}` : path;
  useEffect(() => {
    if (!path) return;
    setBusy(true);
    setError("");
    api(
      requestPath + (name === "Inventory" ? (stockView === "expiring" ? "?days=90" : "") : `?page=${page}&limit=20&q=${encodeURIComponent(search)}`),
    )
      .then((r) => setRows(Array.isArray(r) ? r : r?.data || []))
      .catch((e) => setError(e.message))
      .finally(() => setBusy(false));
  }, [requestPath, stockView, page, search]);
  useEffect(() => {
    if (name !== "Products") return;
    api("/categories?limit=200")
      .then((r) => setCategories(Array.isArray(r) ? r : r?.data || []))
      .catch(() => setCategories([]));
  }, [name]);
  const cols = name === "Inventory" ? (stockView === "batches" ? columns.StockBatches : stockView === "movements" ? columns.StockMovements : columns.Inventory) : columns[name] || [];
  const filtered = useMemo(
    () =>
      rows.filter(
        (x) =>
          !search ||
          Object.values(x).some((v) =>
            String(v ?? "")
              .toLowerCase()
              .includes(search.toLowerCase()),
          ),
      ),
    [rows, search],
  );
  const exportCsv = () => {
    const csv = [cols.map(([, label]) => label), ...filtered.map((row) => cols.map(([key]) => row[key] ?? ""))]
      .map((line) => line.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name.toLowerCase().replaceAll(" ", "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={`Search ${name.toLowerCase()}…`}
          />
          <kbd>⌘ K</kbd>
        </div>
        <div className="toolbar-actions">
          <button
            className="btn btn-quiet"
            onClick={() => notify("Filters are available through search")}
          >
            <SlidersHorizontal size={15} /> Filters
          </button>
          {["Products", "Variants", "Categories", "Brands", "Suppliers", "Team & access", "Roles", "Permissions"].includes(name) && (
            <button className="btn btn-primary" onClick={onCreate}>
              <Plus size={15} /> Add new
            </button>
          )}
          {name === "Sales" && (
            <button className="btn btn-primary" onClick={onSale}>
              <Plus size={15} /> New sale
            </button>
          )}
          {name === "Purchases" && (
            <button className="btn btn-primary" onClick={onPurchase}>
              <Plus size={15} /> New purchase
            </button>
          )}
        </div>
      </div>
      {name === "Inventory" && <div className="stock-tabs">{[["summary", "Stock levels"], ["low", "Low stock"], ["expiring", "Expiring"], ["batches", "Batches"], ["movements", "Movements"]].map(([id, label]) => <button key={id} className={stockView === id ? "active" : ""} onClick={() => { setStockView(id); setPage(1); }}>{label}</button>)}</div>}
      {error ? (
        <div className="error-box">
          {error}
          <button onClick={() => location.reload()}>Retry</button>
        </div>
      ) : (
        <section className="panel table-panel">
          <div className="table-top">
            <div>
              <b>{name === "Inventory" ? "Stock levels" : name}</b>
              <span>
                {filtered.length} {name.toLowerCase()} in this view
              </span>
            </div>
            <button
              className="icon-btn"
              title="Export visible rows as CSV"
              onClick={exportCsv}
            >
              <ArrowDownToLine size={16} />
            </button>
          </div>
          {busy ? (
            <div className="loading">
              <span /> Loading your {name.toLowerCase()}…
            </div>
          ) : filtered.length === 0 ? (
            <Empty
              title={`No ${name.toLowerCase()} found`}
              text="Try changing your search or add a new record."
            />
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    {cols.map((c) => (
                      <th key={c[0]}>{c[1]}</th>
                    ))}
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row, i) => (
                    <tr key={row.id || i}>
                      {cols.map(([key, label]) => (
                        <td key={key}>
          {key === "status" || key === "payment_status" ? (
                            <Status
                              value={
                                row[key] === true
                                  ? "Active"
                                  : row[key] === false
                                    ? "Inactive"
                                    : row[key]
                              }
                            />
                          ) : key.includes("date") ? (
                            date(row[key])
                          ) : name === "Products" && key === "category_id" ? (
                            categories.find((category) => String(category.id) === String(row.category_id))?.name || "—"
                          ) : key === "total_amount" ? (
                            money(row[key])
                          ) : key === "available" ? (
                            <span className="stock-pill">{row[key]}</span>
                          ) : (
                            (row[key] ?? "—")
                          )}
                        </td>
                      ))}
                      <td>{name === "Inventory" && stockView === "batches" ? <button className="text-button" onClick={() => { setAdjustment(row); setAdjustForm({ quantity: "", reason: "" }); }}>Adjust</button> : <button className="icon-btn row-more" title="Open details" onClick={() => setDetail(row)}>···</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="table-pagination">
            <span>
              Showing{" "}
              <b>
                {filtered.length ? 1 : 0}–{filtered.length}
              </b>{" "}
              of <b>{filtered.length}</b> records
            </span>
            <div>
              <button
                className="icon-btn"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <span className="page-current">{page}</span>
              <button
                className="icon-btn"
                disabled={rows.length < 20}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>
      )}
      {detail && <RecordDetails kind={name} row={detail} close={() => setDetail(null)} done={() => { setDetail(null); api(requestPath + (name === "Inventory" && stockView === "expiring" ? "?days=90" : "")).then((r) => setRows(Array.isArray(r) ? r : r?.data || [])).catch(() => {}); }} />}
      {adjustment && <div className="modal-scrim"><form className="modal" onSubmit={async (e) => { e.preventDefault(); try { await api("/stock/adjust", { method: "POST", body: JSON.stringify({ batch_id: adjustment.id, quantity: Number(adjustForm.quantity), reason: adjustForm.reason }) }); setAdjustment(null); api(requestPath).then(setRows); } catch (e) { setError(e.message); } }}><div className="modal-head"><div><span className="eyebrow">INVENTORY</span><h2>Adjust stock · {adjustment.batch_number}</h2></div><button type="button" className="icon-btn" onClick={() => setAdjustment(null)}>×</button></div><div className="modal-fields"><label>Quantity change (negative to remove)<input type="number" step="1" required value={adjustForm.quantity} onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })} /></label><label>Reason<input value={adjustForm.reason} onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })} /></label></div><div className="modal-foot"><button type="button" className="btn btn-quiet" onClick={() => setAdjustment(null)}>Cancel</button><button className="btn btn-primary">Save adjustment</button></div></form></div>}
    </>
  );
}
export default RecordsPage;
