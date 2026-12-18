import { useEffect, useState } from "react";
import { api, send } from "../api";
import { X } from "lucide-react";

const endpoint = { Sales: "sales", Purchases: "purchase-orders", Variants: "variants", "Team & access": "users", Roles: "roles", Permissions: "permissions", Products: "products", Categories: "categories", Brands: "brands", Suppliers: "suppliers" };
const fields = {
  Products: ["code", "name", "category_id", "description", "display_no", "requires_cold_storage", "status"],
  Variants: ["product_id", "sku", "unit", "package_label", "package_size", "cost_price", "selling_price", "reorder_level", "status"],
  Categories: ["code", "name", "description", "status"], Brands: ["code", "name", "description", "status"],
  Suppliers: ["name", "phone", "email", "address", "status"],
  Permissions: ["name", "description", "status"],
};
function RecordDetails({ kind, row, close, done }) {
  const [data, setData] = useState(row), [options, setOptions] = useState([]), [error, setError] = useState(""), [busy, setBusy] = useState(false), [receiving, setReceiving] = useState(false), [editing, setEditing] = useState(false), [batchForms, setBatchForms] = useState({});
  useEffect(() => {
    const key = endpoint[kind];
    if (!key) return;
    const url = kind === "Roles" ? `/roles/${row.id}/permissions` : `/${key}/${row.id}`;
    api(url).then((r) => setData(kind === "Roles" ? { permission_ids: r.map((x) => x.id) } : r)).catch((e) => setError(e.message));
    if (kind === "Variants") api(`/variants/${row.id}/price-history`).then((history) => setData((prev) => ({ ...prev, price_history: history }))).catch(() => {});
    if (kind === "Roles") api("/permissions?limit=200").then((r) => setOptions(r.data || [])).catch(() => {});
    if (kind === "Team & access") api("/roles?limit=200").then((r) => setOptions(r.data || [])).catch(() => {});
  }, [kind, row.id]);
  const act = async (path, method, body) => {
    setBusy(true); setError("");
    try { await send(path, method, body); done(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  const toggleChoice = (key, id, checked) => {
    const current = (data[key] || []).map((x) => String(typeof x === "object" ? x.id : x));
    const next = checked ? [...new Set([...current, String(id)])] : current.filter((x) => x !== String(id));
    setData({ ...data, [key]: next });
  };
  const setBatch = (id, key, value) => setBatchForms({ ...batchForms, [id]: { ...batchForms[id], [key]: value } });
  const title = kind === "Roles" ? "Role permissions" : `${kind} details`;
  const saveEdit = () => {
    const body = Object.fromEntries((fields[kind] || []).filter((key) => data[key] !== undefined).map((key) => [key, data[key]]));
    act(`/${endpoint[kind]}/${row.id}`, "PUT", body);
  };
  return <div className="modal-scrim" onMouseDown={(e) => e.target === e.currentTarget && close()}>
    <section className="modal detail-modal">
      <header className="modal-head"><div><span className="eyebrow">VETPHARMA WORKSPACE</span><h2>{title}</h2></div><button className="icon-btn" onClick={close}><X size={18} /></button></header>
      {error && <div className="error-box">{error}</div>}
      {kind === "Roles" ? <div className="detail-choices"><b>Permissions for {row.name}</b>{options.map((x) => <label key={x.id}><input type="checkbox" checked={(data.permission_ids || []).some((id) => String(id) === String(x.id))} onChange={(e) => toggleChoice("permission_ids", x.id, e.target.checked)} /> {x.name}</label>)}<button className="btn btn-primary" disabled={busy} onClick={() => act(`/roles/${row.id}/permissions`, "PUT", { permission_ids: (data.permission_ids || []).map(Number) })}>Save permissions</button></div>
      : kind === "Team & access" ? <div className="detail-choices"><b>Roles for {row.username}</b>{options.map((x) => <label key={x.id}><input type="checkbox" checked={(data.roles || []).some((r) => String(typeof r === "object" ? r.id : r) === String(x.id))} onChange={(e) => toggleChoice("roles", x.id, e.target.checked)} /> {x.name}</label>)}<button className="btn btn-primary" disabled={busy} onClick={() => act(`/users/${row.id}/roles`, "PUT", { role_ids: (data.roles || []).map((x) => Number(typeof x === "object" ? x.id : x)) })}>Save roles</button></div>
      : <>
        {editing && fields[kind] ? <div className="detail-edit">{fields[kind].map((key) => <label key={key}>{key.replaceAll("_", " ")}{typeof data[key] === "boolean" ? <input type="checkbox" checked={!!data[key]} onChange={(e) => setData({ ...data, [key]: e.target.checked })} /> : <input type={key === "status" ? "checkbox" : ["category_id", "product_id", "display_no", "package_size", "cost_price", "selling_price", "reorder_level"].includes(key) ? "number" : key === "email" ? "email" : "text"} checked={key === "status" ? !!data[key] : undefined} value={key === "status" ? undefined : data[key] ?? ""} onChange={(e) => setData({ ...data, [key]: key === "status" ? e.target.checked : ["category_id", "product_id", "display_no", "package_size", "cost_price", "selling_price", "reorder_level"].includes(key) ? Number(e.target.value) : e.target.value })} />}</label>)}<button className="btn btn-primary" disabled={busy} onClick={saveEdit}>Save changes</button><button className="btn btn-quiet" onClick={() => { setData(row); setEditing(false); }}>Discard</button></div> : <div className="detail-grid">{Object.entries(data || {}).filter(([k, v]) => !["items", "profile", "password"].includes(k) && (typeof v !== "object" || v === null)).map(([k, v]) => <div key={k}><small>{k.replaceAll("_", " ")}</small><b>{v == null || v === "" ? "-" : String(v)}</b></div>)}</div>}
        {kind === "Purchases" && data.items && <div className="detail-items"><b>Order items</b>{data.items.map((it) => <div key={it.id}>{it.variant_id} · {it.quantity} units · Item #{it.id}</div>)}</div>}
        {kind === "Sales" && data.items && <div className="detail-items"><b>Sale items</b>{data.items.map((it) => <div key={it.id}>{it.product_name} · {it.package_label} · {it.quantity} units · {it.batch_number}</div>)}</div>}
        {kind === "Variants" && <div className="detail-items"><b>Price history</b>{(data.price_history || []).map((x) => <div key={x.id}>{x.price} · {x.effective_from}</div>)}</div>}
        {kind === "Purchases" && data.status === "PENDING" && <div className="detail-items"><button className="btn btn-quiet" onClick={() => setReceiving(!receiving)}>{receiving ? "Close receiving form" : "Receive goods"}</button>{receiving && <>
          <p>Enter a batch number and expiry date for every order item.</p>{(data.items || []).map((it) => <div className="batch-entry" key={it.id}><b>Item #{it.id} · Variant {it.variant_id} · Qty {it.quantity}</b><input placeholder="Batch number" required value={batchForms[it.id]?.batch_number || ""} onChange={(e) => setBatch(it.id, "batch_number", e.target.value)} /><input type="date" required value={batchForms[it.id]?.expiry_date || ""} onChange={(e) => setBatch(it.id, "expiry_date", e.target.value)} /><input type="date" aria-label="Manufacture date" value={batchForms[it.id]?.manufacture_date || ""} onChange={(e) => setBatch(it.id, "manufacture_date", e.target.value)} /></div>)}
          <button className="btn btn-primary" disabled={busy} onClick={() => act(`/purchase-orders/${row.id}/receive`, "POST", { batches: (data.items || []).map((it) => ({ item_id: it.id, ...batchForms[it.id] })) })}>Confirm receipt</button>
        </>}</div>}
      </>}
      <footer className="modal-foot">{fields[kind] && !editing && <button className="btn btn-quiet" onClick={() => setEditing(true)}>Edit</button>}{endpoint[kind] && (fields[kind] || kind === "Team & access") && <button className="btn btn-quiet" disabled={busy} onClick={() => { if (window.confirm(`Deactivate ${kind.toLowerCase()} #${row.id}?`)) act(`/${endpoint[kind]}/${row.id}`, "DELETE", {}); }}>Deactivate</button>}{kind === "Sales" && data.payment_status !== "VOIDED" && <button className="btn btn-quiet" disabled={busy} onClick={() => act(`/sales/${row.id}/void`, "POST", {})}>Void sale</button>}{kind === "Purchases" && data.status === "PENDING" && <button className="btn btn-quiet" disabled={busy} onClick={() => act(`/purchase-orders/${row.id}/cancel`, "POST", {})}>Cancel order</button>}<button className="btn btn-quiet" onClick={close}>Close</button></footer>
    </section>
  </div>;
}
export default RecordDetails;
