import { useEffect, useState } from "react";
import { useLocation, useParams, useNavigate, Link } from "react-router-dom";
import {
  Sparkles, Target, BookOpen, Award, FolderKanban, Briefcase,
  FileText, MessageSquare, Clock, DollarSign, Building2, ListChecks,
  Download, ArrowLeft, RefreshCw, Check,
} from "lucide-react";
import apiClient, { extractErrorMessage } from "../api/client";
import LoadingSpinner from "../components/LoadingSpinner";
import Card from "../components/Card";

export default function RoadmapResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const { roadmapId } = useParams();

  const [id, setId] = useState(location.state?.id || roadmapId || null);
  const [result, setResult] = useState(location.state?.result || null);
  const [requestData, setRequestData] = useState(location.state?.request || null);
  const [label, setLabel] = useState(null);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [loading, setLoading] = useState(!location.state?.result);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // If we arrived via /roadmap/:id (e.g. from the dashboard) rather than
    // fresh generation state, fetch the saved roadmap from the API.
    if (result || !roadmapId) return;

    apiClient
      .get(`/roadmap/${roadmapId}`)
      .then(({ data }) => {
        setResult(data.result);
        setRequestData(data.request);
        setId(data.id);
        setLabel(data.label);
        setCompletedSteps(data.completed_steps || []);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [roadmapId, result]);

  const handleDownloadPdf = async () => {
    if (!id) return;
    try {
      const response = await apiClient.get(`/roadmap/${id}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "PathPilot_Roadmap.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const toggleStep = async (stepNumber) => {
    if (!id) return;
    const idx = stepNumber - 1;
    const updated = completedSteps.includes(idx)
      ? completedSteps.filter((i) => i !== idx)
      : [...completedSteps, idx];
    setCompletedSteps(updated);
    try {
      await apiClient.patch(`/roadmap/${id}`, { completed_steps: updated });
    } catch {
      // Non-critical — revert on failure
      setCompletedSteps(completedSteps);
    }
  };

  const handleRegenerate = async () => {
    if (!requestData) return;
    setRegenerating(true);
    setError("");
    try {
      const { data } = await apiClient.post("/roadmap/generate", requestData);
      navigate("/roadmap/result", { state: { id: data.id, result: data.result, request: requestData } });
      // Force a reload of local state since we're already on this route
      setResult(data.result);
      setId(data.id);
      setCompletedSteps([]);
      setLabel(null);
    } catch (err) {
      if (err?.response?.status === 402) {
        setError("You've used all free attempts. Go to the roadmap form to complete payment for another generation.");
      } else {
        setError(extractErrorMessage(err));
      }
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading your roadmap..." />;
  if (error && !result) return <p className="text-center text-red-600 py-20">{error}</p>;
  if (!result) return <p className="text-center text-navy/60 dark:text-cream/60 py-20">No roadmap found.</p>;

  const totalSteps = result.learning_roadmap.length;
  const donePct = totalSteps ? Math.round((completedSteps.length / totalSteps) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-6 py-14">
      <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-navy/60 dark:text-cream/60 hover:text-navy dark:hover:text-cream mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to dashboard
      </Link>

      {error && (
        <div className="text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-6">{error}</div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide uppercase text-gold-dark bg-gold/15 px-3 py-1.5 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Your AI Career Roadmap
          </div>
          <h1 className="text-3xl font-display font-semibold text-navy dark:text-cream">{label || result.recommended_career}</h1>
        </div>
        <div className="flex gap-3 flex-wrap">
          {requestData && (
            <button
              onClick={handleRegenerate}
              disabled={regenerating}
              className="inline-flex items-center gap-2 border border-navy/15 dark:border-cream/20 text-navy dark:text-cream font-semibold px-5 py-3 rounded-full hover:border-gold transition-colors shrink-0 disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${regenerating ? "animate-spin" : ""}`} /> {regenerating ? "Regenerating..." : "Regenerate"}
            </button>
          )}
          {id && (
            <button
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 bg-navy text-cream font-semibold px-5 py-3 rounded-full hover:bg-navy-light transition-colors shrink-0"
            >
              <Download className="w-4 h-4" /> Download PDF
            </button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        <Card icon={Target} title="Why this career suits you" className="md:col-span-2">
          <p>{result.why_this_career_suits_you}</p>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        <Card icon={ListChecks} title="Other career options considered">
          <ul className="list-disc list-inside space-y-1">
            {result.best_career_options.map((opt) => <li key={opt}>{opt}</li>)}
          </ul>
        </Card>
        <Card icon={Sparkles} title="Skills to learn">
          <ul className="list-disc list-inside space-y-1">
            {result.skills_to_learn.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </Card>
      </div>

      <Card icon={BookOpen} title="Step-by-step learning roadmap" className="mb-5">
        {id && (
          <div className="mb-5">
            <div className="flex justify-between text-xs font-semibold text-navy/60 dark:text-cream/60 mb-1.5">
              <span>Progress</span>
              <span>{completedSteps.length}/{totalSteps} done</span>
            </div>
            <div className="h-2 rounded-full bg-navy/10 dark:bg-cream/10 overflow-hidden">
              <div className="h-full bg-mint rounded-full transition-all" style={{ width: `${donePct}%` }} />
            </div>
          </div>
        )}
        <div className="space-y-4">
          {result.learning_roadmap.map((step) => {
            const isDone = completedSteps.includes(step.step_number - 1);
            return (
              <div key={step.step_number} className="flex gap-4">
                {id ? (
                  <button
                    onClick={() => toggleStep(step.step_number)}
                    aria-label={isDone ? "Mark step incomplete" : "Mark step complete"}
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 border-2 transition-colors ${
                      isDone ? "bg-mint border-mint text-white" : "border-navy/20 dark:border-cream/25 text-transparent"
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-gold/15 text-gold-dark font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {step.step_number}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className={`font-medium text-navy dark:text-cream ${isDone ? "line-through opacity-60" : ""}`}>{step.title}</h4>
                    <span className="text-xs text-navy/40 dark:text-cream/40">({step.estimated_duration})</span>
                  </div>
                  <p className="text-sm text-navy/60 dark:text-cream/60">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        <Card icon={BookOpen} title="Best courses">
          <ul className="list-disc list-inside space-y-1">
            {result.best_courses.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </Card>
        <Card icon={Award} title="Best certifications">
          <ul className="list-disc list-inside space-y-1">
            {result.best_certifications.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        <Card icon={FolderKanban} title="Portfolio projects to build">
          <ul className="list-disc list-inside space-y-1">
            {result.portfolio_projects.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </Card>
        <Card icon={Briefcase} title="Internship suggestions">
          <ul className="list-disc list-inside space-y-1">
            {result.internship_suggestions.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        <Card icon={FileText} title="Resume tips">
          <ul className="list-disc list-inside space-y-1">
            {result.resume_tips.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </Card>
        <Card icon={MessageSquare} title="Interview preparation tips">
          <ul className="list-disc list-inside space-y-1">
            {result.interview_preparation_tips.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-5 mb-5">
        <Card icon={Clock} title="Estimated timeline">
          <p>{result.estimated_timeline}</p>
        </Card>
        <Card icon={DollarSign} title="Salary estimate">
          <p>{result.salary_estimate}</p>
        </Card>
        <Card icon={Building2} title="Companies to target">
          <ul className="list-disc list-inside space-y-1">
            {result.companies_to_target.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </Card>
      </div>

      <Card icon={ListChecks} title="What should I do today?" className="mb-5">
        <ul className="list-disc list-inside space-y-1">
          {result.what_to_do_today.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </Card>

      <div className="bg-navy rounded-2xl p-7 text-cream/90">
        <div className="path-divider w-20 mb-4" />
        <p className="font-display text-lg leading-relaxed">{result.final_motivational_advice}</p>
      </div>
    </div>
  );
}
