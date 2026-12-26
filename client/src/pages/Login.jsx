import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useShop } from "../context/ShopContext.jsx";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useShop();
  const [values, setValues] = useState({
    email: "",
    password: "",
    remember: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetMessage, setResetMessage] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      setError("");
      await login(values);
      // Go back to the page the user wanted, or home if there was none.
      navigate(location.state?.from || "/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-14 md:px-6 md:py-20">
      <p className="text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
        Welcome back
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold">Come on in.</h1>
      <p className="mt-3 text-[15px] text-ink/65">
        Your next good read is waiting.
      </p>
      <form onSubmit={submit} className="mt-10 space-y-6">
        <label className="block text-sm font-medium">
          Email address
          <input
            type="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={(event) =>
              setValues({ ...values, email: event.target.value })
            }
            className="form-input mt-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <span className="relative mt-2 block">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={values.password}
              onChange={(event) =>
                setValues({ ...values, password: event.target.value })
              }
              className="form-input pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-3 text-ink/50"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <label className="flex items-center gap-2 text-ink/65">
            <input
              type="checkbox"
              checked={values.remember}
              onChange={(event) =>
                setValues({ ...values, remember: event.target.checked })
              }
            />{" "}
            Remember me
          </label>
          <button
            type="button"
            onClick={() =>
              setResetMessage(
                "Reset link sent (design preview only—no email was actually sent).",
              )
            }
            className="underline underline-offset-2"
          >
            Forgot password?
          </button>
        </div>
        {resetMessage && (
          <p role="status" className="text-sm text-forest">
            {resetMessage}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button disabled={loading} className="btn-primary w-full">
          {loading ? "One moment…" : "Log in"}
        </button>
      </form>
      <p className="mt-7 text-center text-sm text-ink/65">
        New to Folio?{" "}
        <Link
          to="/register"
          className="font-semibold text-forest underline underline-offset-2"
        >
          Make an account
        </Link>
      </p>
    </main>
  );
}
