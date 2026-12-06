import { STATUS_FLOW } from "../utils";

// The route line: one stop per status, like a delivery tracker.
export default function Tracker({ status }) {
  const cancelled = status === "Cancelled";
  const current = STATUS_FLOW.indexOf(status);

  return (
    <div>
      <ol className="flex items-start">
        {STATUS_FLOW.map((s, i) => {
          const done = !cancelled && i < current;
          const now = !cancelled && i === current;
          const last = i === STATUS_FLOW.length - 1;
          return (
            <li key={s} className="relative flex-1 text-center">
              {!last && (
                <span className={`absolute left-1/2 top-3 h-0.5 w-full ${done ? "bg-pine" : "bg-line"}`} aria-hidden="true" />
              )}
              <span
                className={`relative z-10 mx-auto block h-6 w-6 rounded-full border-2 ${
                  now ? "border-saffron bg-saffron ring-4 ring-saffron/25"
                  : done ? "border-pine bg-pine"
                  : "border-line bg-white"
                }`}
              />
              <span className={`mt-2 block text-xs ${now ? "font-bold" : done ? "text-ink" : "text-muted"}`}>{s}</span>
            </li>
          );
        })}
      </ol>
      {cancelled && (
        <p className="mt-4 rounded-md bg-danger-wash px-3 py-2 text-sm text-danger">This booking was cancelled.</p>
      )}
    </div>
  );
}
