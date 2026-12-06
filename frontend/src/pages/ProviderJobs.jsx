import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import BookingRow from "../components/BookingRow";
import VerifiedBadge from "../components/VerifiedBadge";
import { useNotifications } from "../context/NotificationsContext";

export default function ProviderJobs() {
  const [tab, setTab] = useState("open");
  const [jobs, setJobs] = useState(null);
  const [profile, setProfile] = useState(undefined); // undefined = loading, null = none
  const [error, setError] = useState("");
  const { statusEvent, toast } = useNotifications();

  useEffect(() => {
    api.get("/providers/me").then((r) => setProfile(r.data.provider)).catch(() => setProfile(null));
  }, []);

  // Reload on tab change, on live updates, and when a new-job alert arrives
  useEffect(() => {
    setError("");
    const params = tab === "open" ? { scope: "open" } : {};
    api.get("/bookings", { params })
      .then((r) => setJobs(r.data.bookings))
      .catch((e) => { setJobs([]); if (tab === "open") setError(errMsg(e)); });
  }, [tab, statusEvent, toast]);

  const verified = profile && profile.status === "verified";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Jobs</h1>
        {verified && <VerifiedBadge />}
      </div>

      {profile === null && (
        <p className="mb-6 rounded-md bg-saffron-wash px-4 py-3 text-sm">
          You have not applied yet. <Link to="/apply" className="font-bold underline">Send your application</Link> so an admin can verify you.
        </p>
      )}
      {profile && profile.status === "pending" && (
        <p className="mb-6 rounded-md bg-saffron-wash px-4 py-3 text-sm">Your application is waiting for admin review. You can accept jobs once you are verified.</p>
      )}
      {profile && profile.status === "rejected" && (
        <p className="mb-6 rounded-md bg-danger-wash px-4 py-3 text-sm text-danger">
          Your application was rejected: {profile.rejectionReason}. <Link to="/apply" className="font-bold underline">Apply again</Link>.
        </p>
      )}

      <div className="mb-4 flex gap-2" role="tablist">
        {[["open", "Open requests"], ["mine", "My jobs"]].map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={tab === k ? "btn-primary" : "btn-ghost"}>
            {label}
          </button>
        ))}
      </div>

      {error && <p className="mb-3 text-sm text-muted">{error}</p>}
      {!jobs && <p className="text-muted">Loading...</p>}
      {jobs && jobs.length === 0 && !error && <p className="rounded-md border border-dashed border-line p-8 text-center text-muted">No jobs here yet.</p>}
      <div className="divide-y divide-line border-y border-line">
        {jobs && jobs.map((b) => <BookingRow key={b._id} b={b} />)}
      </div>
    </div>
  );
}
