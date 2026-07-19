import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, AlertCircle, CheckCircle2 } from "lucide-react";
import apiClient, { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";

const EMPTY_FORM = {
  full_name: "",
  age: "",
  country: "",
  education: "",
  college: "",
  current_semester_or_year: "",
  skills_known: "",
  programming_languages: "",
  interests: "",
  dream_career: "",
  preferred_industry: "",
  expected_salary: "",
  preferred_work_style: "Remote",
  english_level: "",
  daily_study_time_hours: "",
  career_goal: "",
};

const DRAFT_KEY = "pathpilot_roadmap_draft";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function toCsvList(value) {
  return value.split(",").map((s) => s.trim()).filter(Boolean);
}

export default function RoadmapForm() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentStage, setPaymentStage] = useState(null); // null | "opening" | "processing" | "success"
  const draftTimer = useRef(null);

  // Restore a saved draft on mount, so a refresh mid-form doesn't lose answers
  useEffect(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) {
      try {
        setForm((f) => ({ ...f, ...JSON.parse(saved) }));
      } catch {
        // ignore corrupted draft
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };
    setForm(updated);
    setErrors((errs) => ({ ...errs, [name]: undefined }));

    clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(updated));
    }, 500);
  };

  const validate = () => {
    const errs = {};
    if (form.full_name.trim().length < 2) errs.full_name = "Enter your full name.";
    const age = Number(form.age);
    if (!age || age < 14 || age > 80) errs.age = "Enter a valid age between 14 and 80.";
    if (form.country.trim().length < 2) errs.country = "Enter your country.";
    if (form.education.trim().length < 2) errs.education = "Enter your education level.";
    if (form.dream_career.trim().length < 2) errs.dream_career = "Tell us your dream career.";
    if (form.english_level.trim().length < 2) errs.english_level = "Enter your English proficiency level.";
    const hours = Number(form.daily_study_time_hours);
    if (form.daily_study_time_hours === "" || hours < 0 || hours > 16) errs.daily_study_time_hours = "Enter hours between 0 and 16.";
    if (form.career_goal.trim().length < 2) errs.career_goal = "Tell us your career goal.";
    return errs;
  };

  const buildPayload = () => ({
    full_name: form.full_name.trim(),
    age: Number(form.age),
    country: form.country.trim(),
    education: form.education.trim(),
    college: form.college.trim() || null,
    current_semester_or_year: form.current_semester_or_year.trim() || null,
    skills_known: toCsvList(form.skills_known),
    programming_languages: toCsvList(form.programming_languages),
    interests: toCsvList(form.interests),
    dream_career: form.dream_career.trim(),
    preferred_industry: form.preferred_industry.trim() || null,
    expected_salary: form.expected_salary.trim() || null,
    preferred_work_style: form.preferred_work_style,
    english_level: form.english_level.trim(),
    daily_study_time_hours: Number(form.daily_study_time_hours),
    career_goal: form.career_goal.trim(),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    const payload = buildPayload();

    try {
      const { data } = await apiClient.post("/roadmap/generate", payload);
      localStorage.removeItem(DRAFT_KEY);
      await refreshUser();
      navigate("/roadmap/result", { state: { id: data.id, result: data.result, request: payload } });
    } catch (err) {
      if (err?.response?.status === 402) {
        await handlePaymentRequired(err.response.data.detail, payload);
      } else {
        setSubmitError(extractErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentRequired = async (order, payload) => {
    setPaymentStage("opening");
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      setSubmitError("Could not load the payment gateway. Please check your connection and try again.");
      setPaymentStage(null);
      return;
    }

    const options = {
      key: order.razorpay_key_id,
      amount: order.amount_paise,
      currency: order.currency,
      name: "PathPilot AI",
      description: "Career roadmap generation",
      order_id: order.order_id,
      handler: async (response) => {
        setPaymentStage("processing");
        try {
          const { data } = await apiClient.post("/roadmap/generate/confirm-payment", {
            roadmap_request: payload,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          setPaymentStage("success");
          localStorage.removeItem(DRAFT_KEY);
          await refreshUser();
          setTimeout(() => {
            navigate("/roadmap/result", { state: { id: data.id, result: data.result, request: payload } });
          }, 900);
        } catch (err) {
          setSubmitError(extractErrorMessage(err));
          setPaymentStage(null);
        }
      },
      modal: {
        ondismiss: () => setPaymentStage(null),
      },
      theme: { color: "#161A33" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const inputClass = (field) =>
    `w-full rounded-xl border px-4 py-2.5 text-sm outline-none focus:border-gold bg-white dark:bg-surface-dark text-navy dark:text-cream ${
      errors[field] ? "border-red-400" : "border-navy/15 dark:border-cream/15"
    }`;

  if (paymentStage === "opening") {
    return <LoadingSpinner fullScreen label="Waiting for payment confirmation..." />;
  }
  if (paymentStage === "processing") {
    return <LoadingSpinner fullScreen label="Processing your payment..." />;
  }
  if (paymentStage === "success") {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <CheckCircle2 className="w-14 h-14 text-mint" />
        <p className="text-sm text-navy dark:text-cream font-medium">Payment successful — generating your roadmap...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-14">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide uppercase text-gold-dark bg-gold/15 px-3 py-1.5 rounded-full mb-4">
          <Sparkles className="w-3.5 h-3.5" /> Career Roadmap Form
        </div>
        <h1 className="text-3xl font-display font-semibold text-navy dark:text-cream">Tell us about yourself</h1>
        <p className="text-navy/60 dark:text-cream/60 mt-1">The more specific you are, the more personalized your roadmap will be.</p>
      </div>

      {submitError && (
        <div className="flex items-start gap-2 text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-6">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-surface-dark rounded-2xl p-7 card-shadow border border-navy/5 dark:border-cream/10 space-y-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Full name" error={errors.full_name}>
            <input name="full_name" value={form.full_name} onChange={handleChange} className={inputClass("full_name")} placeholder="Jane Doe" />
          </Field>
          <Field label="Age" error={errors.age}>
            <input name="age" type="number" min="14" max="80" step="1" value={form.age} onChange={handleChange} className={inputClass("age")} placeholder="20" />
          </Field>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Country" error={errors.country}>
            <input name="country" value={form.country} onChange={handleChange} className={inputClass("country")} placeholder="India" />
          </Field>
          <Field label="Education" error={errors.education}>
            <input name="education" value={form.education} onChange={handleChange} className={inputClass("education")} placeholder="B.Tech Computer Science" />
          </Field>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="College (optional)">
            <input name="college" value={form.college} onChange={handleChange} className={inputClass("college")} placeholder="ABC Institute of Technology" />
          </Field>
          <Field label="Current semester/year (optional)">
            <input name="current_semester_or_year" value={form.current_semester_or_year} onChange={handleChange} className={inputClass("current_semester_or_year")} placeholder="3rd year" />
          </Field>
        </div>

        <Field label="Skills known (comma-separated, optional)">
          <input name="skills_known" value={form.skills_known} onChange={handleChange} className={inputClass("skills_known")} placeholder="Excel, Communication, Figma" />
        </Field>

        <Field label="Programming languages known (comma-separated, optional)">
          <input name="programming_languages" value={form.programming_languages} onChange={handleChange} className={inputClass("programming_languages")} placeholder="Python, JavaScript" />
        </Field>

        <Field label="Interests (comma-separated, optional)">
          <input name="interests" value={form.interests} onChange={handleChange} className={inputClass("interests")} placeholder="AI, Design, Finance" />
        </Field>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Dream career" error={errors.dream_career}>
            <input name="dream_career" value={form.dream_career} onChange={handleChange} className={inputClass("dream_career")} placeholder="Data Scientist" />
          </Field>
          <Field label="Preferred industry (optional)">
            <input name="preferred_industry" value={form.preferred_industry} onChange={handleChange} className={inputClass("preferred_industry")} placeholder="Fintech" />
          </Field>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Expected salary (optional)">
            <input name="expected_salary" value={form.expected_salary} onChange={handleChange} className={inputClass("expected_salary")} placeholder="₹8–12 LPA" />
          </Field>
          <Field label="Preferred work style">
            <select name="preferred_work_style" value={form.preferred_work_style} onChange={handleChange} className={inputClass("preferred_work_style")}>
              <option>Remote</option>
              <option>Hybrid</option>
              <option>Office</option>
            </select>
          </Field>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="English level" error={errors.english_level}>
            <input name="english_level" value={form.english_level} onChange={handleChange} className={inputClass("english_level")} placeholder="Intermediate / Fluent" />
          </Field>
          <Field label="Daily study time (hours)" error={errors.daily_study_time_hours}>
            <input name="daily_study_time_hours" type="number" min="0" max="16" step="0.5" value={form.daily_study_time_hours} onChange={handleChange} className={inputClass("daily_study_time_hours")} placeholder="2" />
          </Field>
        </div>

        <Field label="Career goal" error={errors.career_goal}>
          <textarea name="career_goal" value={form.career_goal} onChange={handleChange} rows={3} className={inputClass("career_goal")} placeholder="What do you want your career to look like in 5 years?" />
        </Field>

        <button
          type="submit" disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 bg-navy text-cream font-semibold py-3.5 rounded-full hover:bg-navy-light transition-colors disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" /> {loading ? "Generating your roadmap..." : "Generate my roadmap"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
