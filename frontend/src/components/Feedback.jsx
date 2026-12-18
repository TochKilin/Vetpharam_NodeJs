import { Package } from "lucide-react";

export function Status({ value }) {
  const state = String(value || "—").toLowerCase();

  return (
    <span className={`status ${state}`}>{state.replaceAll("_", " ")}</span>
  );
}

export function Empty({ title, text }) {
  return (
    <div className="empty">
      <div>
        <Package size={19} />
      </div>
      <b>{title}</b>
      <span>{text}</span>
    </div>
  );
}
