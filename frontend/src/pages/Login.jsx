import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth, homeFor } from "../context/AuthContext";
import { errMsg } from "../api/axios";

const DEMO = [
  ["Customer", "customer@sahulat.test"],
  ["Provider", "provider@sahulat.test"],
  ["Admin", "admin@sahulat.test"],
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async ({ email, password }) => {
    setError("");
    try {
      const user = await login(email, password);
      navigate(homeFor(user.role));
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="flex flex-col justify-end bg-pine p-8 text-white md:p-14">
        <p className="font-display text-5xl font-bold leading-tight">
          Book it.<br />Track it.<br />Done.
        </p>
        <p className="mt-4 max-w-sm text-white/75">
          Plumbers, electricians, doctors and tutors, booked and paid for in one place. Follow every job live.
        </p>
        <p className="mt-10 font-display text-2xl font-bold">
          Sahulat <span className="ml-1 text-lg font-medium text-saffron">سہولت</span>
        </p>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm space-y-4" noValidate>
          <h1 className="text-3xl font-bold">Log in</h1>

          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" className="input" {...register("email", { required: "Enter your email" })} />
            {errors.email && <p className="field-error">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" className="input" {...register("password", { required: "Enter your password" })} />
            {errors.password && <p className="field-error">{errors.password.message}</p>}
          </div>

          {error && <p className="rounded-md bg-danger-wash px-3 py-2 text-sm text-danger" role="alert">{error}</p>}

          <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? "Logging in..." : "Log in"}</button>

          <div className="text-sm text-muted">
            <p className="mb-1.5">Fill in a demo email:</p>
            <div className="flex gap-2">
              {DEMO.map(([label, email]) => (
                <button type="button" key={email} onClick={() => setValue("email", email)} className="btn-ghost px-3 py-1 text-xs">
                  {label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm">
            New here? <Link to="/signup" className="font-bold text-pine underline">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
