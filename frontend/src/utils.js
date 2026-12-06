export const money = (n) => `PKR ${Number(n || 0).toLocaleString()}`;
export const dateTime = (d) =>
  d ? new Date(d).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" }) : "";
export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
export const STATUS_FLOW = ["Requested", "Accepted", "On the way", "In Progress", "Completed"];
