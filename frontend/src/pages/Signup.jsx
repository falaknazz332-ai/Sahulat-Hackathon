import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth, homeFor } from "../context/AuthContext";
import { errMsg } from "../api/axios";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues: { role: "customer" } });
  const role = watch("role");

  const onSubmit = async (values) => {
    setError("");
    try {
      const user = await signup(values);
      navigate(user.role === "provider" ? "/apply" : homeFor(user.role));
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm space-y-4" noValidate>
        <h1 className="text-3xl font-bold">Create your account</h1>

        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" className="input" {...register("name", { required: "Enter your name" })} />
          {errors.name && <p className="field-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" {...register("email", { required: "Enter your email" })} />
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="input"
            {...register("password", { required: "Choose a password", minLength: { value: 8, message: "Use at least 8 characters" } })}
          />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>

        <fieldset>
          <legend className="label">I want to</legend>
          <div className="space-y-1.5 text-sm">
            <label className="flex items-center gap-2"><input type="radio" value="customer" {...register("role")} /> Book services</label>
            <label className="flex items-center gap-2"><input type="radio" value="provider" {...register("role")} /> Offer services</label>
            <label className="flex items-center gap-2"><input type="radio" value="admin" {...register("role")} /> Manage the marketplace (invite code needed)</label>
          </div>
        </fieldset>

        {role === "admin" && (
          <div>
            <label className="label" htmlFor="inviteCode">Invite code</label>
            <input id="inviteCode" className="input" {...register("inviteCode", { required: "Enter your invite code" })} />
            {errors.inviteCode && <p className="field-error">{errors.inviteCode.message}</p>}
          </div>
        )}

        {error && <p className="rounded-md bg-danger-wash px-3 py-2 text-sm text-danger" role="alert">{error}</p>}

        <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? "Creating account..." : "Create account"}</button>
        <p className="text-sm">
          Already have an account? <Link to="/login" className="font-bold text-pine underline">Log in</Link>
        </p>
      </form>
    </div>
  );
}
