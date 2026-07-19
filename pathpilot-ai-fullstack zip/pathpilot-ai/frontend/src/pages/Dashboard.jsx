import { useEffect, useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Sparkles, FileText, ArrowRight, Compass, Pencil, Trash2 } from "lucide-react";
import apiClient, { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient
      .get("/roadmap/history")
      .then(({ data }) => setRoadmaps(data))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const freeRemaining = user?.free_attempts_remaining ?? 0;

  const insights = useMemo(() => {
    const counts = {};
    roadmaps.forEach((r) => {
      counts[r.recommended_career] = (counts[r.recommended_career] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [roadmaps]);
  const maxCount = insights.length ? insights[0].count : 1;

  const handleRename = async (e, roadmap) => {
    e.preventDefault();
    e.stopPropagation();
    const newName = window.prompt("Rename this roadmap:", roadmap.label || roadmap.recommended_career);
    if (newName === null) return;
    const trimmed = newName.trim();
    try {
      const { data } = await apiClient.patch(`/roadmap/${roadmap.id}`, { label: trimmed || null });
      setRoadmaps((prev) => prev.map((r) => (r.id === roadmap.id ? { ...r, label: data.label } : r)));
    } catch (err) {
      alert(extractErrorMessage(err));
    }
  };

  const handleDelete = async (e, roadmap) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = window.confirm(`Delete the roadmap "${roadmap.label || roadmap.recommended_career}"? This can't be undone.`);
    if (!ok) return;
    try {
      await apiClient.delete(`/roadmap/${roadmap.id}`);
      setRoadmaps((prev) => prev.filter((r) => r.id !== roadmap.id));
    } catch (err) {
      alert(extractErrorMessage(err));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-14">
      <div className="mb-10">
        <h1 className="text-3xl font-display font-semibold text-navy dark:text-cream">Welcome back, {user?.full_name?.split(" ")[0]} 👋</h1>
        <p className="text-navy/60 dark:text-cream/60 mt-1">Here's where your career roadmaps live.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-6 mb-10">
        <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 card-shadow border border-navy/5 dark:border-cream/10">
          <p className="text-xs uppercase tracking-wide text-navy/40 dark:text-cream/40 font-semibold mb-1">Free attempts remaining</p>
          <p className="text-3xl font-display font-semibold text-navy dark:text-cream">{freeRemaining}</p>
          <p className="text-xs text-navy/50 dark:text-cream/50 mt-1">of 5 total free generations</p>
        </div>
        <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 card-shadow border border-navy/5 dark:border-cream/10">
          <p className="text-xs uppercase tracking-wide text-navy/40 dark:text-cream/40 font-semibold mb-1">Roadmaps generated</p>
          <p className="text-3xl font-display font-semibold text-navy dark:text-cream">{user?.attempts_used ?? 0}</p>
        </div>
        <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 card-shadow border border-navy/5 dark:border-cream/10">
          <p className="text-xs uppercase tracking-wide text-navy/40 dark:text-cream/40 font-semibold mb-1">Subscription status</p>
          <p className="text-lg font-semibold text-navy dark:text-cream">
            {freeRemaining > 0 ? (
              <span className="text-mint">Free tier active</span>
            ) : (
              <span className="text-gold-dark">Pay-per-roadmap (₹10)</span>
            )}
          </p>
        </div>
      </div>

      <Link
        to="/roadmap/new"
        className="inline-flex items-center gap-2 bg-navy text-cream font-semibold px-6 py-3.5 rounded-full hover:bg-navy-light transition-colors mb-12"
      >
        <Sparkles className="w-4 h-4" /> Generate new roadmap <ArrowRight className="w-4 h-4" />
      </Link>

      {insights.length > 0 && (
        <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 card-shadow border border-navy/5 dark:border-cream/10 mb-10">
          <h3 className="font-display font-semibold text-navy dark:text-cream mb-4">Insights: your most recommended careers</h3>
          <div className="space-y-2.5">
            {insights.map((i) => (
              <div key={i.label} className="flex items-center gap-3 text-sm">
                <div className="w-36 shrink-0 truncate text-navy/60 dark:text-cream/60" title={i.label}>{i.label}</div>
                <div className="flex-1 h-2.5 rounded-full bg-navy/10 dark:bg-cream/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gold" style={{ width: `${(i.count / maxCount) * 100}%` }} />
                </div>
                <div className="w-6 text-right font-semibold text-navy dark:text-cream">{i.count}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 className="text-xl font-display font-semibold text-navy dark:text-cream mb-5">Your roadmaps</h2>

      {loading && <LoadingSpinner label="Loading your roadmaps..." />}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && roadmaps.length === 0 && (
        <div className="bg-white dark:bg-surface-dark rounded-2xl p-10 text-center card-shadow border border-navy/5 dark:border-cream/10">
          <Compass className="w-8 h-8 text-gold mx-auto mb-3" />
          <p className="text-navy/60 dark:text-cream/60 text-sm">You haven't generated a roadmap yet. Your first one is free.</p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {roadmaps.map((r) => {
          const completedCount = (r.completed_steps || []).length;
          return (
            <div
              key={r.id}
              onClick={() => navigate(`/roadmap/${r.id}`)}
              className="bg-white dark:bg-surface-dark rounded-2xl p-6 card-shadow border border-navy/5 dark:border-cream/10 hover:border-gold/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-gold-dark shrink-0" />
                  <span className="text-xs text-navy/40 dark:text-cream/40 truncate">{new Date(r.created_at).toLocaleDateString()}</span>
                  {r.was_paid && <span className="text-[10px] bg-gold/15 text-gold-dark px-2 py-0.5 rounded-full font-semibold shrink-0">PAID</span>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => handleRename(e, r)}
                    aria-label="Rename roadmap"
                    className="w-7 h-7 rounded-full border border-navy/10 dark:border-cream/15 flex items-center justify-center text-navy/50 dark:text-cream/50 hover:border-gold hover:text-gold-dark transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleDelete(e, r)}
                    aria-label="Delete roadmap"
                    className="w-7 h-7 rounded-full border border-navy/10 dark:border-cream/15 flex items-center justify-center text-navy/50 dark:text-cream/50 hover:border-red-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="font-display font-semibold text-navy dark:text-cream mb-1">{r.label || r.recommended_career}</h3>
              <p className="text-xs text-navy/50 dark:text-cream/50">
                Goal: {r.dream_career}
                {completedCount > 0 && ` · ${completedCount} step${completedCount === 1 ? "" : "s"} done`}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
