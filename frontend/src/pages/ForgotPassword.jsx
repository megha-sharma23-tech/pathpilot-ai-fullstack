import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import apiClient, { extractErrorMessage } from "../api/client";
import Logo from "../components/Logo";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiClient.post("/auth/forgot-password", { email });
      setSent(true);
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
          <h1 className="text-2xl font-display font-semibold text-navy dark:text-cream mt-6">Reset your password</h1>
          <p className="text-sm text-navy/60 dark:text-cream/60 mt-1">We'll send a reset link to your email.</p>
        </div>

        <div className="bg-white dark:bg-surface-dark rounded-2xl p-7 card-shadow border border-navy/5 dark:border-cream/10">
          {sent ? (
            <div className="text-sm text-navy/75 dark:text-cream/75 text-center py-4">
              If an account exists for <strong>{email}</strong>, a reset link is on its way. Check your inbox.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3">{error}</div>
              )}
              <div>
                <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5" htmlFor="email">Email</label>
                <input
                  id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-navy/15 dark:border-cream/15 bg-white dark:bg-surface-dark text-navy dark:text-cream px-4 py-2.5 text-sm focus:border-gold outline-none"
                  placeholder="you@example.com"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 bg-navy text-cream font-semibold py-3 rounded-full hover:bg-navy-light transition-colors disabled:opacity-60"
              >
                <Mail className="w-4 h-4" /> {loading ? "Sending..." : "Send reset link"}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-navy/60 dark:text-cream/60 mt-6">
          <Link to="/login" className="text-gold-dark font-medium hover:underline">Back to login</Link>
        </p>
      </div>
    </div>
  );
}
