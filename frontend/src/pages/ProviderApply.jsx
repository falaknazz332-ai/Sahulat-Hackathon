import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api, { errMsg } from "../api/axios";
import StatusBadge from "../components/StatusBadge";

export default function ProviderApply() {
  const [profile, setProfile] = useState(undefined);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const load = () => api.get("/providers/me").then((r) => setProfile(r.data.provider)).catch(() => setProfile(null));
  useEffect(() => { load(); }, []);

  const onSubmit = async (v) => {
    setMsg({ type: "", text: "" });
    const form = new FormData();
    form.append("category", v.category);
    form.append("areas", v.areas);
    form.append("baseRate", v.baseRate);
    form.append("bio", v.bio || "");
    Array.from(v.documents).forEach((f) => form.append("documents", f));
    try {
      await api.post("/providers/apply", form);
      setMsg({ type: "ok", text: "Application sent. An admin will review it." });
      load();
    } catch (e) {
      setMsg({ type: "err", text: errMsg(e) });
    }
  };

  if (profile === undefined) return <p className="text-muted">Loading...</p>;
  const locked = profile && profile.status !== "rejected";

  return (
    <div className="max-w-lg">
      <h1 className="mb-4 text-3xl font-bold">My provider application</h1>

      {profile && (
        <div className="mb-6 space-y-1 rounded-md border border-line bg-white p-4 text-sm">
          <p className="flex items-center gap-2"><span className="font-bold">Status</span> <StatusBadge status={profile.status === "verified" ? "Completed" : profile.status === "rejected" ? "Cancelled" : "Requested"} /> <span className="capitalize">{profile.status}</span></p>
          {profile.rejectionReason && <p className="text-danger">Reason: {profile.rejectionReason}</p>}
          <p>{profile.category} · {profile.areas.join(", ")} · {profile.documents.length} document(s)</p>
        </div>
      )}

      {locked ? (
        <p className="text-sm text-muted">You can edit your application only if it is rejected.</p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="category">Service you offer</label>
            <input id="category" className="input" placeholder="Plumber" {...register("category", { required: "Enter your service" })} />
            {errors.category && <p className="field-error">{errors.category.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="areas">Areas you cover (separate with commas)</label>
            <input id="areas" className="input" placeholder="Gulshan, Clifton" {...register("areas", { required: "Enter at least one area" })} />
            {errors.areas && <p className="field-error">{errors.areas.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="baseRate">Your rate (PKR)</label>
            <input id="baseRate" type="number" min="1" className="input" {...register("baseRate", { required: "Enter your rate" })} />
            {errors.baseRate && <p className="field-error">{errors.baseRate.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="bio">About you (optional)</label>
            <textarea id="bio" rows={3} className="input" {...register("bio")} />
          </div>
          <div>
            <label className="label" htmlFor="documents">Documents (PDF, JPG or PNG, up to 5 files)</label>
            <input id="documents" type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="input" {...register("documents", { validate: (f) => (f && f.length > 0 && f.length <= 5) || "Attach 1 to 5 files" })} />
            {errors.documents && <p className="field-error">{errors.documents.message}</p>}
          </div>
          {msg.text && <p className={`text-sm ${msg.type === "ok" ? "text-pine" : "text-danger"}`} role="status">{msg.text}</p>}
          <button className="btn-primary" disabled={isSubmitting}>{isSubmitting ? "Uploading..." : "Send application"}</button>
        </form>
      )}
    </div>
  );
}
