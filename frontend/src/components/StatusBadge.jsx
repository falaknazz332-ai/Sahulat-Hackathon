const STYLES = {
  Requested: "bg-saffron-wash text-[#7A5600]",
  Accepted: "bg-pine-wash text-pine",
  "On the way": "bg-pine-wash text-pine",
  "In Progress": "bg-pine text-white",
  Completed: "bg-pine text-white",
  Cancelled: "bg-danger-wash text-danger",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${STYLES[status] || "bg-line"}`}>
      {status}
    </span>
  );
}
