import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import apiClient, { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await apiClient.post("/auth/login", form);
      await login(data.access_token);
      navigate("/dashboard");
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex justify-center">
            <Logo />
          </Link>
          <h1 className="text-2xl font-display font-semibold text-navy dark:text-cream mt-6">Welcome back</h1>
          <p className="text-sm text-navy/60 dark:text-cream/60 mt-1">Log in to continue your career roadmap.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-surface-dark rounded-2xl p-7 card-shadow border border-navy/5 dark:border-cream/10 space-y-4">
          {error && (
            <div className="text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5" htmlFor="email">Email</label>
            <input
              id="email" name="email" type="email" required value={form.email} onChange={handleChange}
              className="w-full rounded-xl border border-navy/15 dark:border-cream/15 bg-white dark:bg-surface-dark text-navy dark:text-cream px-4 py-2.5 text-sm focus:border-gold outline-none"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-sm font-medium text-navy dark:text-cream" htmlFor="password">Password</label>
              <Link to="/forgot-password" className="text-xs text-gold-dark hover:underline">Forgot password?</Link>
            </div>
            <input
              id="password" name="password" type="password" required value={form.password} onChange={handleChange}
              className="w-full rounded-xl border border-navy/15 dark:border-cream/15 bg-white dark:bg-surface-dark text-navy dark:text-cream px-4 py-2.5 text-sm focus:border-gold outline-none"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-navy text-cream font-semibold py-3 rounded-full hover:bg-navy-light transition-colors disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" /> {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="text-center text-sm text-navy/60 dark:text-cream/60 mt-6">
          Don't have an account? <Link to="/register" className="text-gold-dark font-medium hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
