import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../features/authSlice.js";

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((state) => state.auth);
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [validation, setValidation] = useState("");
  const strength = useMemo(() => {
    const points = [
      values.password.length >= 8,
      /[A-Z]/.test(values.password),
      /[0-9]/.test(values.password),
      /[^A-Za-z0-9]/.test(values.password),
    ].filter(Boolean).length;
    return [
      "A little more length helps",
      "Getting there",
      "Looking good",
      "Strong password",
      "A very good password",
    ][points];
  }, [values.password]);

  const submit = async (event) => {
    event.preventDefault();
    setValidation("");
    if (values.name.trim().length < 2)
      return setValidation("Please enter a name of at least two characters.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      return setValidation("Please enter a valid email address.");
    if (values.password.length < 8)
      return setValidation("Use at least eight characters for your password.");
    if (values.password !== values.confirmPassword)
      return setValidation("Those passwords don’t match yet.");
    try {
      await dispatch(
        registerUser({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
        }),
      ).unwrap();
      navigate(location.state?.from || "/", { replace: true });
    } catch {
      /* The slice exposes the server's validation message. */
    }
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-14 md:px-6 md:py-20">
      <p className="text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
        A place on the list
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold">
        Make yourself at home.
      </h1>
      <p className="mt-3 text-[15px] text-ink/65">
        Create an account to keep your bag and reading history close.
      </p>
      <form onSubmit={submit} className="mt-10 space-y-6">
        <label className="block text-sm font-medium">
          Your name
          <input
            required
            minLength="2"
            maxLength="80"
            autoComplete="name"
            value={values.name}
            onChange={(event) =>
              setValues({ ...values, name: event.target.value })
            }
            className="form-input mt-2"
          />
        </label>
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
          <input
            type="password"
            autoComplete="new-password"
            minLength="8"
            required
            value={values.password}
            onChange={(event) =>
              setValues({ ...values, password: event.target.value })
            }
            className="form-input mt-2"
          />
          <span className="mt-2 block text-xs font-normal text-ink/55">
            At least 8 characters · {strength}
          </span>
        </label>
        <label className="block text-sm font-medium">
          Confirm password
          <input
            type="password"
            autoComplete="new-password"
            required
            value={values.confirmPassword}
            onChange={(event) =>
              setValues({ ...values, confirmPassword: event.target.value })
            }
            className="form-input mt-2"
          />
        </label>
        {(validation || error) && (
          <p role="alert" className="text-sm text-red-700">
            {validation || error}
          </p>
        )}
        <button disabled={loading} className="btn-primary w-full">
          {loading ? "Making room…" : "Create account"}
        </button>
      </form>
      <p className="mt-7 text-center text-sm text-ink/65">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-forest underline underline-offset-2"
        >
          Log in
        </Link>
      </p>
    </main>
  );
}
