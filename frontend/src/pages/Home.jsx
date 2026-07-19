import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Compass, Sparkles, Map, GraduationCap, Briefcase, TrendingUp,
  ChevronDown, ArrowRight, Clock, Target,
} from "lucide-react";

const FEATURES = [
  { icon: Sparkles, title: "AI-personalized advice", text: "Every roadmap is generated fresh for your background, skills, and goals — not a generic template." },
  { icon: Map, title: "Step-by-step roadmap", text: "A clear, ordered path from where you are today to being job-ready, with realistic timeframes." },
  { icon: GraduationCap, title: "Courses & certifications", text: "Curated course and certification suggestions that actually matter for your target career." },
  { icon: Briefcase, title: "Projects & internships", text: "Portfolio project ideas and internship suggestions to make your resume stand out." },
  { icon: TrendingUp, title: "Salary & timeline estimates", text: "Realistic salary ranges and how long it typically takes to get there." },
  { icon: Target, title: "Companies to target", text: "A shortlist of companies that hire for your recommended career path." },
];

const TESTIMONIALS = [
  { name: "Ananya R.", role: "3rd year, CS", quote: "I had six tabs open comparing career paths for weeks. PathPilot gave me one clear plan in five minutes." },
  { name: "Rohit M.", role: "B.Com graduate", quote: "The project and certification suggestions were shockingly specific to what recruiters in my field actually ask for." },
  { name: "Fatima K.", role: "Final year, ECE", quote: "The step-by-step roadmap turned 'learn data science' into an actual weekly plan I could follow." },
];

const FAQS = [
  { q: "Is PathPilot AI free to use?", a: "Yes — every new account gets 5 free roadmap generations. After that, each additional roadmap costs just ₹10." },
  { q: "How personalized is the roadmap really?", a: "The AI factors in your education, current skills, interests, dream career, available study time, and more — no two roadmaps are identical." },
  { q: "Can I download my roadmap?", a: "Yes, every generated roadmap can be downloaded as a professionally formatted PDF from your dashboard." },
  { q: "Can I generate more than one roadmap?", a: "Absolutely. Many students explore a few different directions before settling on one — your full history is saved in your dashboard." },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-navy/10 dark:border-cream/10 py-4">
      <button
        className="w-full flex items-center justify-between text-left"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span className="font-medium text-navy dark:text-cream">{q}</span>
        <ChevronDown className={`w-5 h-5 text-slate-custom dark:text-slate-darkmode shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="mt-3 text-sm text-navy/70 dark:text-cream/70 leading-relaxed">{a}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-cream">
        <div
          className="absolute inset-0 opacity-[0.06] bg-path-dots"
          style={{ backgroundSize: "22px 22px" }}
          aria-hidden="true"
        />
        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-24 md:pt-28 md:pb-32 grid md:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide uppercase text-gold bg-gold/10 px-3 py-1.5 rounded-full mb-6">
              <Compass className="w-3.5 h-3.5" />
              AI Career Roadmap Generator
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-semibold leading-tight mb-6">
              Confused about your career?<br />
              <span className="text-gold">Get a plan, not just advice.</span>
            </h1>
            <p className="text-cream/70 text-lg mb-8 max-w-lg">
              Tell PathPilot AI about yourself once. Get a personalized, step-by-step roadmap:
              skills to learn, courses, projects, certifications, and a realistic timeline to your dream career.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 bg-gold text-navy font-semibold px-6 py-3.5 rounded-full hover:bg-gold-light transition-colors"
              >
                Build my roadmap <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 border border-cream/25 px-6 py-3.5 rounded-full hover:bg-cream/5 transition-colors"
              >
                How it works
              </Link>
            </div>
            <p className="text-xs text-cream/40 mt-5">5 free roadmap generations included. No credit card required.</p>
          </div>

          <div className="relative animate-fade-up" style={{ animationDelay: "120ms" }}>
            <div className="bg-cream/5 border border-cream/10 rounded-3xl p-6 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-4 text-xs text-cream/50">
                <Clock className="w-3.5 h-3.5" /> Estimated timeline: 8–10 months
              </div>
              <div className="space-y-3">
                {["Learn Python & SQL fundamentals", "Build 2 portfolio data projects", "Earn a data analytics certification", "Apply to internships"].map((step, i) => (
                  <div key={step} className="flex items-center gap-3 bg-cream/5 rounded-xl px-4 py-3">
                    <span className="w-6 h-6 rounded-full bg-gold text-navy text-xs font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-sm text-cream/85">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="max-w-xl mb-12">
          <h2 className="text-3xl font-semibold text-navy dark:text-cream mb-3">Everything you need to plan your career</h2>
          <p className="text-navy/60 dark:text-cream/60">One form. One AI-generated plan covering every question you've been putting off.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-white dark:bg-surface-dark rounded-2xl p-6 card-shadow border border-navy/5 dark:border-cream/10">
              <div className="w-10 h-10 rounded-full bg-gold/15 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-gold-dark" />
              </div>
              <h3 className="font-display font-semibold text-navy dark:text-cream mb-2">{title}</h3>
              <p className="text-sm text-navy/60 dark:text-cream/60 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits / how it works */}
      <section className="bg-white dark:bg-bgdark border-y border-navy/5 dark:border-cream/10">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-14 items-center">
          <div>
            <h2 className="text-3xl font-semibold text-navy dark:text-cream mb-5">From confusion to a clear plan in minutes</h2>
            <div className="space-y-6">
              {[
                ["Tell us about you", "Education, skills, interests, and goals — a short form, not an essay."],
                ["AI analyzes your profile", "Claude reviews your background against real job-market patterns."],
                ["Get your roadmap", "A complete plan: skills, courses, projects, timeline, and salary estimate."],
                ["Download & track progress", "Save it as a PDF, revisit it anytime from your dashboard."],
              ].map(([title, text], i) => (
                <div key={title} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full border-2 border-gold text-gold-dark font-semibold text-sm flex items-center justify-center shrink-0">
                    {i + 1}
                  </div>
                  <div>
                    <h4 className="font-medium text-navy dark:text-cream">{title}</h4>
                    <p className="text-sm text-navy/60 dark:text-cream/60">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-cream dark:bg-surface-dark rounded-3xl p-8 border border-navy/5 dark:border-cream/10">
            <div className="path-divider w-24 mb-6" />
            <p className="text-navy/80 dark:text-cream/80 text-lg font-display leading-relaxed">
              "The best time to plan your career was a year ago. The second best time is with a clear roadmap in front of you today."
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-semibold text-navy dark:text-cream mb-10 text-center">Students who found their path</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map(({ name, role, quote }) => (
            <div key={name} className="bg-white dark:bg-surface-dark rounded-2xl p-6 card-shadow border border-navy/5 dark:border-cream/10">
              <p className="text-sm text-navy/75 dark:text-cream/75 leading-relaxed mb-5">"{quote}"</p>
              <div className="text-sm">
                <span className="font-semibold text-navy dark:text-cream">{name}</span>
                <span className="text-navy/40 dark:text-cream/40"> · {role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-semibold text-navy dark:text-cream mb-8 text-center">Frequently asked questions</h2>
        <div>
          {FAQS.map((f) => <FaqItem key={f.q} {...f} />)}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="bg-navy rounded-3xl px-8 py-14 text-center text-cream">
          <h2 className="text-3xl font-semibold mb-3">Stop guessing. Start planning.</h2>
          <p className="text-cream/60 mb-8 max-w-md mx-auto">Your first roadmap is free — takes about 3 minutes to generate.</p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-gold text-navy font-semibold px-7 py-3.5 rounded-full hover:bg-gold-light transition-colors"
          >
            Build my roadmap <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
