import { ORDER_STATUSES } from "../lib/orderStatus";

const StatusBadge = ({ status, tone = "light" }) => {
  const config = ORDER_STATUSES[status] || ORDER_STATUSES.pending;
  return (
    <span className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${config[tone]}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
