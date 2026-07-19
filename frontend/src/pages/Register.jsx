import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import apiClient, { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await apiClient.post("/auth/register", form);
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
          <h1 className="text-2xl font-display font-semibold text-navy dark:text-cream mt-6">Create your account</h1>
          <p className="text-sm text-navy/60 dark:text-cream/60 mt-1">5 free roadmap generations included — no card required.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-surface-dark rounded-2xl p-7 card-shadow border border-navy/5 dark:border-cream/10 space-y-4">
          {error && (
            <div className="text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5" htmlFor="full_name">Full name</label>
            <input
              id="full_name" name="full_name" type="text" required value={form.full_name} onChange={handleChange}
              className="w-full rounded-xl border border-navy/15 dark:border-cream/15 bg-white dark:bg-surface-dark text-navy dark:text-cream px-4 py-2.5 text-sm focus:border-gold outline-none"
              placeholder="Jane Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5" htmlFor="email">Email</label>
            <input
              id="email" name="email" type="email" required value={form.email} onChange={handleChange}
              className="w-full rounded-xl border border-navy/15 dark:border-cream/15 bg-white dark:bg-surface-dark text-navy dark:text-cream px-4 py-2.5 text-sm focus:border-gold outline-none"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5" htmlFor="password">Password</label>
            <input
              id="password" name="password" type="password" required minLength={8} value={form.password} onChange={handleChange}
              className="w-full rounded-xl border border-navy/15 dark:border-cream/15 bg-white dark:bg-surface-dark text-navy dark:text-cream px-4 py-2.5 text-sm focus:border-gold outline-none"
              placeholder="At least 8 characters, with a letter and a number"
            />
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-navy text-cream font-semibold py-3 rounded-full hover:bg-navy-light transition-colors disabled:opacity-60"
          >
            <UserPlus className="w-4 h-4" /> {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-navy/60 dark:text-cream/60 mt-6">
          Already have an account? <Link to="/login" className="text-gold-dark font-medium hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
