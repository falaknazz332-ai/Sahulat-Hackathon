import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api, { errMsg } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { money } from "../utils";

export default function Wallet() {
  const { user, refreshUser } = useAuth();
  const [msg, setMsg] = useState({ type: "", text: "" });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  useEffect(() => { refreshUser().catch(() => {}); /* eslint-disable-next-line */ }, []);

  const onSubmit = async ({ amount }) => {
    setMsg({ type: "", text: "" });
    try {
      await api.post("/payments/wallet/topup", { amount: Number(amount) });
      await refreshUser();
      reset();
      setMsg({ type: "ok", text: `Added ${money(amount)} to your wallet.` });
    } catch (e) {
      setMsg({ type: "err", text: errMsg(e) });
    }
  };

  return (
    <div className="max-w-md">
      <h1 className="mb-6 text-3xl font-bold">Sahulat Wallet</h1>
      <p className="text-sm text-muted">Balance</p>
      <p className="mb-8 font-display text-5xl font-bold">{money(user.walletBalance)}</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
        <label className="label" htmlFor="amount">Add money (simulated)</label>
        <div className="flex gap-2">
          <input
            id="amount"
            type="number"
            className="input"
            placeholder="Amount in PKR"
            {...register("amount", { required: "Enter an amount", min: { value: 1, message: "Amount must be above 0" }, max: { value: 100000, message: "Maximum is PKR 100,000" } })}
          />
          <button className="btn-primary whitespace-nowrap" disabled={isSubmitting}>Add money</button>
        </div>
        {errors.amount && <p className="field-error">{errors.amount.message}</p>}
        {msg.text && <p className={`text-sm ${msg.type === "ok" ? "text-pine" : "text-danger"}`} role="status">{msg.text}</p>}
      </form>
    </div>
  );
}
