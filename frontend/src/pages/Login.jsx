import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Leaf } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, from, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success("Selamat datang");
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal masuk";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-w4v-surface px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-stone-100">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-w4v-primary text-white shadow-sm">
            <Leaf className="h-6 w-6" strokeWidth={2} />
          </div>
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone-500">Work4Village</div>
            <h1 className="text-xl font-bold text-w4v-primary">Masuk</h1>
          </div>
        </div>
        <p className="mt-2 text-sm text-stone-600">Gunakan akun admin atau pengawas. Setelah masuk, Anda diarahkan ke dasbor sesuai peran.</p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-red-100" role="alert">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-stone-600" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm text-stone-900 shadow-sm focus:border-w4v-primary focus:outline-none focus:ring-1 focus:ring-w4v-primary"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-600" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm text-stone-900 shadow-sm focus:border-w4v-primary focus:outline-none focus:ring-1 focus:ring-w4v-primary"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-w4v-primary py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? "Memproses…" : "Masuk"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-stone-500">
          <Link to="/" className="font-semibold text-w4v-primary hover:underline">
            Kembali ke beranda
          </Link>
        </p>
      </div>
    </div>
  );
}
