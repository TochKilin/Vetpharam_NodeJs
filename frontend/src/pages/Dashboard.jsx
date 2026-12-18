import { useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Boxes,
  ChevronRight,
  Clock3,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { api, date, money } from "../api";
import { Empty, Status } from "../components/Feedback";
function Dashboard({ refresh, onNavigate }) {
  const [data, setData] = useState({
      stock: [],
      sales: [],
      pos: [],
      low: [],
      exp: [],
    }),
    [error, setError] = useState("");
  useEffect(() => {
    Promise.allSettled([
      api("/stock/summary"),
      api("/sales"),
      api("/purchase-orders"),
      api("/stock/low"),
      api("/stock/expiring?days=90"),
    ]).then((r) => {
      setData({
        stock: r[0].status === "fulfilled" ? r[0].value : [],
        sales: r[1].status === "fulfilled" ? r[1].value : [],
        pos: r[2].status === "fulfilled" ? r[2].value : [],
        low: r[3].status === "fulfilled" ? r[3].value : [],
        exp: r[4].status === "fulfilled" ? r[4].value : [],
      });
      if (r.every((x) => x.status === "rejected"))
        setError(
          "Could not load your data. Check that the API is running and your account has access.",
        );
    });
  }, [refresh]);
  const revenue = data.sales
      .filter((x) => x.payment_status !== "VOIDED")
      .reduce((s, x) => s + Number(x.total_amount || 0), 0),
    available = data.stock.reduce((s, x) => s + Number(x.available || 0), 0),
    count = data.stock.length;
  const recent = [
    ...data.sales.slice(0, 4).map((x) => ({
      kind: "sale",
      name: x.invoice_number || `Sale #${x.id}`,
      meta: x.customer_name || "Walk-in customer",
      value: x.total_amount,
      when: x.sale_date,
      status: x.payment_status,
    })),
    ...data.pos.slice(0, 3).map((x) => ({
      kind: "po",
      name: x.po_number || `PO #${x.id}`,
      meta: x.supplier_name || "Supplier order",
      value: x.total_amount,
      when: x.order_date,
      status: x.status,
    })),
  ]
    .sort((a, b) => new Date(b.when) - new Date(a.when))
    .slice(0, 5);
  return (
    <>
      <div className="date-banner">
        <div className="date-icon">
          <Clock3 size={17} />
        </div>
        <span>
          <b>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </b>
          <small>Here’s your pharmacy at a glance.</small>
        </span>
        <button onClick={() => onNavigate("Inventory")}>
          View inventory <ArrowUpRight size={14} />
        </button>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="section-title">
        <div>
          <h2>Today at a glance</h2>
          <p>Your operations, all in one view.</p>
        </div>
        <span className="live-label">
          <i /> LIVE DATA
        </span>
      </div>
      <div className="stats-grid">
        <Stat
          title="Available stock"
          value={available.toLocaleString()}
          unit="units"
          icon={Boxes}
          color="green"
          note={`${count} active variants`}
          onClick={() => onNavigate("Inventory")}
        />
        <Stat
          title="Sales recorded"
          value={data.sales.length.toString()}
          unit="orders"
          icon={ShoppingBag}
          color="blue"
          note={`${money(revenue)} total value`}
          onClick={() => onNavigate("Sales")}
        />
        <Stat
          title="Low stock alerts"
          value={data.low.length.toString()}
          unit="items"
          icon={TrendingUp}
          color="amber"
          note={
            data.low.length
              ? "Needs your attention"
              : "Everything looks stocked"
          }
          onClick={() => onNavigate("Inventory")}
        />
        <Stat
          title="Expiring soon"
          value={data.exp.length.toString()}
          unit="batches"
          icon={Clock3}
          color="rose"
          note="Within the next 90 days"
          onClick={() => onNavigate("Inventory")}
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent activity</h3>
              <p>Your latest sales and purchase orders</p>
            </div>
            <button className="text-button" onClick={() => onNavigate("Sales")}>
              View all <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="activity-list">
            {recent.length ? (
              recent.map((r, i) => (
                <div className="activity-row" key={i}>
                  <div className={`activity-icon ${r.kind}`}>
                    <span>
                      {r.kind === "sale" ? (
                        <ShoppingBag size={16} />
                      ) : (
                        <ArrowDownToLine size={16} />
                      )}
                    </span>
                  </div>
                  <div className="activity-info">
                    <b>{r.name}</b>
                    <span>
                      {r.meta} <i /> {date(r.when)}
                    </span>
                  </div>
                  <div className="activity-end">
                    <b>{money(r.value)}</b>
                    <Status value={r.status} />
                  </div>
                </div>
              ))
            ) : (
              <Empty
                title="No recent activity"
                text="Sales and purchase orders will appear here."
              />
            )}
          </div>
          <button className="panel-footer" onClick={() => onNavigate("Sales")}>
            See all activity <ArrowUpRight size={14} />
          </button>
        </section>
        <section className="panel attention-panel">
          <div className="panel-heading">
            <div>
              <h3>Needs attention</h3>
              <p>Small things that need a closer look</p>
            </div>
            <div className="attention-count">
              {data.low.length + data.exp.length}
            </div>
          </div>
          {data.low.length === 0 && data.exp.length === 0 ? (
            <div className="all-clear">
              <div>
                <ShieldCheck size={22} />
              </div>
              <b>All clear for now</b>
              <p>No low stock or expiring batches to review.</p>
            </div>
          ) : (
            <div className="alerts">
              {data.low.slice(0, 3).map((x) => (
                <button
                  className="alert-row"
                  key={x.id}
                  onClick={() => onNavigate("Inventory")}
                >
                  <span className="alert-symbol amber">
                    <Boxes size={15} />
                  </span>
                  <span>
                    <b>{x.product}</b>
                    <small>
                      {x.package_label} · {x.available} remaining
                    </small>
                  </span>
                  <ChevronRight size={15} />
                </button>
              ))}
              {data.exp.slice(0, 3).map((x) => (
                <button
                  className="alert-row"
                  key={"e" + x.id}
                  onClick={() => onNavigate("Inventory")}
                >
                  <span className="alert-symbol rose">
                    <Clock3 size={15} />
                  </span>
                  <span>
                    <b>{x.product}</b>
                    <small>
                      Expires {date(x.expiry_date)} · {x.quantity_on_hand} units
                    </small>
                  </span>
                  <ChevronRight size={15} />
                </button>
              ))}
            </div>
          )}
          <button
            className="panel-footer"
            onClick={() => onNavigate("Inventory")}
          >
            Review inventory <ArrowUpRight size={14} />
          </button>
        </section>
      </div>
      <div className="bottom-note">
        <span>
          <Sparkles size={14} />
        </span>
        <p>
          <b>A little reminder:</b> Your stock counts include available,
          unexpired batches only. Check expiring batches before your next order.
        </p>
        <button onClick={() => onNavigate("Inventory")}>
          Review stock <ArrowUpRight size={14} />
        </button>
      </div>
    </>
  );
}
function Stat({ title, value, unit, icon: Icon, color, note, onClick }) {
  return (
    <button className="stat-card" onClick={onClick}>
      <div className="stat-top">
        <span>{title}</span>
        <span className={`stat-icon ${color}`}>
          <Icon size={17} />
        </span>
      </div>
      <div className="stat-value">
        {value}
        <span>{unit}</span>
      </div>
      <div className="stat-note">
        {note}
        <ArrowUpRight size={13} />
      </div>
    </button>
  );
}
export default Dashboard;
