import { Sparkles, Target, Eye, ShieldCheck } from "lucide-react";

export default function About() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-20">
      <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide uppercase text-gold-dark bg-gold/15 px-3 py-1.5 rounded-full mb-6">
        <Sparkles className="w-3.5 h-3.5" /> About PathPilot AI
      </div>
      <h1 className="text-4xl font-display font-semibold text-navy dark:text-cream mb-6">Why we built this</h1>
      <p className="text-navy/70 dark:text-cream/70 leading-relaxed mb-8">
        Every year, millions of students reach the same fork in the road: which career, which skills,
        which certifications actually matter. Most end up piecing together an answer from scattered
        blog posts, YouTube videos, and conflicting opinions from relatives. PathPilot AI exists to
        replace that scramble with one clear, personalized plan.
      </p>

      <div className="grid sm:grid-cols-2 gap-6 mb-12">
        <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 card-shadow border border-navy/5 dark:border-cream/10">
          <Target className="w-6 h-6 text-gold-dark mb-3" />
          <h3 className="font-display font-semibold text-navy dark:text-cream mb-2">Our mission</h3>
          <p className="text-sm text-navy/60 dark:text-cream/60 leading-relaxed">
            Give every student access to the kind of personalized career guidance that used to require
            an expensive counselor — generated in minutes, grounded in their real background.
          </p>
        </div>
        <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 card-shadow border border-navy/5 dark:border-cream/10">
          <Eye className="w-6 h-6 text-gold-dark mb-3" />
          <h3 className="font-display font-semibold text-navy dark:text-cream mb-2">Our vision</h3>
          <p className="text-sm text-navy/60 dark:text-cream/60 leading-relaxed">
            A world where "what should I do with my life" has a concrete, actionable answer —
            not just more questions.
          </p>
        </div>
      </div>

      <h2 className="text-2xl font-display font-semibold text-navy dark:text-cream mb-4">How the AI generates your roadmap</h2>
      <p className="text-navy/70 dark:text-cream/70 leading-relaxed mb-4">
        When you fill out the career roadmap form, PathPilot AI sends your profile — education,
        current skills, interests, dream career, available study time, and goals — to Claude,
        Anthropic's AI model. The model draws on patterns from real career paths and current job-market
        expectations to recommend a best-fit career, then builds out a full plan around it: skills,
        courses, certifications, portfolio projects, and a realistic timeline.
      </p>
      <p className="text-navy/70 dark:text-cream/70 leading-relaxed mb-12">
        No two roadmaps are the same, because no two profiles are the same. The plan you get is built
        specifically around what you told us.
      </p>

      <div className="bg-navy rounded-2xl p-7 text-cream/85">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-5 h-5 text-gold" />
          <h3 className="font-display font-semibold text-cream">Privacy</h3>
        </div>
        <p className="text-sm leading-relaxed text-cream/70">
          Your profile information is used only to generate your roadmap and is stored securely so you
          can revisit past roadmaps from your dashboard. We never sell your data, and you can request
          deletion of your account and data at any time by contacting support.
        </p>
      </div>
    </div>
  );
}
