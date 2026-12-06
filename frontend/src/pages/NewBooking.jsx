import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import api, { errMsg } from "../api/axios";
import VerifiedBadge from "../components/VerifiedBadge";
import { cap, money } from "../utils";

export default function NewBooking() {
  const navigate = useNavigate();
  const [providers, setProviders] = useState([]);
  const [chosen, setChosen] = useState(null); // provider user id, or null = any provider
  const [error, setError] = useState("");
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();

  const category = watch("category");
  const area = watch("area");

  useEffect(() => {
    const params = {};
    if (category) params.category = category;
    if (area) params.area = area;
    const t = setTimeout(() => {
      api.get("/providers", { params }).then((r) => setProviders(r.data.providers)).catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [category, area]);

  const onSubmit = async (v) => {
    setError("");
    const body = { area: v.area, address: v.address, description: v.description, scheduledAt: v.scheduledAt };
    if (chosen) body.providerId = chosen;
    else { body.category = v.category; body.price = Number(v.price); }
    try {
      const { data } = await api.post("/bookings", body);
      navigate(`/bookings/${data.booking._id}`);
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="grid gap-10 md:grid-cols-5">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 md:col-span-3" noValidate>
        <h1 className="text-3xl font-bold">Book a service</h1>

        {!chosen && (
          <div>
            <label className="label" htmlFor="category">What do you need?</label>
            <input id="category" className="input" placeholder="Plumber, Electrician, Tutor..." {...register("category", { required: !chosen && "Tell us what service you need" })} />
            {errors.category && <p className="field-error">{errors.category.message}</p>}
          </div>
        )}
        <div>
          <label className="label" htmlFor="area">Area</label>
          <input id="area" className="input" placeholder="Gulshan, Clifton..." {...register("area", { required: "Enter your area" })} />
          {errors.area && <p className="field-error">{errors.area.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="address">Address</label>
          <input id="address" className="input" {...register("address", { required: "Enter the address" })} />
          {errors.address && <p className="field-error">{errors.address.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="scheduledAt">When</label>
          <input id="scheduledAt" type="datetime-local" className="input" {...register("scheduledAt", { required: "Pick a date and time" })} />
          {errors.scheduledAt && <p className="field-error">{errors.scheduledAt.message}</p>}
        </div>
        {!chosen && (
          <div>
            <label className="label" htmlFor="price">Your price (PKR)</label>
            <input id="price" type="number" min="1" className="input" {...register("price", { required: !chosen && "Enter a price", min: { value: 1, message: "Price must be above 0" } })} />
            {errors.price && <p className="field-error">{errors.price.message}</p>}
          </div>
        )}
        <div>
          <label className="label" htmlFor="description">Details (optional)</label>
          <textarea id="description" rows={3} className="input" {...register("description")} />
        </div>

        {error && <p className="rounded-md bg-danger-wash px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
        <button className="btn-primary" disabled={isSubmitting}>{isSubmitting ? "Sending..." : "Send request"}</button>
      </form>

      <aside className="md:col-span-2">
        <h2 className="text-lg font-bold">Pick a verified provider</h2>
        <p className="mb-3 text-sm text-muted">Or leave it open and any matching provider can accept.</p>
        <button
          type="button"
          onClick={() => setChosen(null)}
          className={`mb-2 w-full rounded-md border px-3 py-2 text-left text-sm ${!chosen ? "border-pine bg-pine-wash font-bold" : "border-line bg-white"}`}
        >
          Any matching provider
        </button>
        <ul className="space-y-2">
          {providers.length === 0 && <li className="text-sm text-muted">No verified providers match yet.</li>}
          {providers.map((p) => (
            <li key={p._id}>
              <button
                type="button"
                onClick={() => setChosen(p.user._id)}
                className={`w-full rounded-md border px-3 py-2 text-left ${chosen === p.user._id ? "border-pine bg-pine-wash" : "border-line bg-white"}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-bold">{p.user.name}</span>
                  <VerifiedBadge />
                </span>
                <span className="block text-sm text-muted">
                  {p.category} · {money(p.baseRate)} · {p.areas.map(cap).join(", ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
