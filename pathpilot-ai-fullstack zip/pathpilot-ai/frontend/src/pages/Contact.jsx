import { useState } from "react";
import { Mail, Instagram, Linkedin, Twitter, Send, MessageCircle, Phone } from "lucide-react";
import apiClient, { extractErrorMessage } from "../api/client";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiClient.post("/contact", form);
      setSent(true);
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-20">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide uppercase text-gold-dark bg-gold/15 px-3 py-1.5 rounded-full mb-4">
          <MessageCircle className="w-3.5 h-3.5" /> Get in touch
        </div>
        <h1 className="text-4xl font-display font-semibold text-navy dark:text-cream">We'd love to hear from you</h1>
        <p className="text-navy/60 dark:text-cream/60 mt-2">Questions, feedback, or partnership ideas — send them our way.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 bg-white dark:bg-surface-dark rounded-2xl p-7 card-shadow border border-navy/5 dark:border-cream/10">
          {sent ? (
            <div className="text-center py-10">
              <Send className="w-8 h-8 text-gold mx-auto mb-3" />
              <p className="text-navy/70 dark:text-cream/70">Thanks for reaching out! We'll get back to you soon.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3">{error}</div>
              )}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5" htmlFor="name">Name</label>
                  <input
                    id="name" name="name" required value={form.name} onChange={handleChange}
                    className="w-full rounded-xl border border-navy/15 dark:border-cream/15 bg-white dark:bg-surface-dark text-navy dark:text-cream px-4 py-2.5 text-sm focus:border-gold outline-none"
                    placeholder="Your name"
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
              </div>
              <div>
                <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5" htmlFor="message">Message</label>
                <textarea
                  id="message" name="message" required rows={5} value={form.message} onChange={handleChange}
                  className="w-full rounded-xl border border-navy/15 dark:border-cream/15 bg-white dark:bg-surface-dark text-navy dark:text-cream px-4 py-2.5 text-sm focus:border-gold outline-none"
                  placeholder="How can we help?"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="inline-flex items-center gap-2 bg-navy text-cream font-semibold px-6 py-3 rounded-full hover:bg-navy-light transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4" /> {loading ? "Sending..." : "Send message"}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-cream dark:bg-surface-dark rounded-2xl p-6 border border-navy/5 dark:border-cream/10">
            <Mail className="w-5 h-5 text-gold-dark mb-2" />
            <p className="text-sm font-medium text-navy dark:text-cream">Email us</p>
            <a href="mailto:support@pathpilot.ai" className="text-sm text-navy/60 dark:text-cream/60 hover:text-navy dark:hover:text-cream">support@pathpilot.ai</a>
          </div>

          <div className="bg-cream dark:bg-surface-dark rounded-2xl p-6 border border-navy/5 dark:border-cream/10">
            <p className="text-sm font-medium text-navy dark:text-cream mb-2">Developer contact</p>
            <a href="mailto:sharmamegha28143@gmail.com" className="flex items-center gap-2 text-sm text-navy/60 dark:text-cream/60 hover:text-navy dark:hover:text-cream mb-1.5">
              <Mail className="w-3.5 h-3.5 shrink-0" /> sharmamegha28143@gmail.com
            </a>
            <a href="tel:+919610448959" className="flex items-center gap-2 text-sm text-navy/60 dark:text-cream/60 hover:text-navy dark:hover:text-cream">
              <Phone className="w-3.5 h-3.5 shrink-0" /> +91 96104 48959
            </a>
          </div>

          <div className="bg-cream dark:bg-surface-dark rounded-2xl p-6 border border-navy/5 dark:border-cream/10">
            <p className="text-sm font-medium text-navy dark:text-cream mb-3">Follow us</p>
            <div className="flex gap-3">
              <a href="#" aria-label="Twitter" className="p-2 rounded-full bg-navy/5 dark:bg-cream/10 hover:bg-navy/10 dark:hover:bg-cream/20 transition-colors">
                <Twitter className="w-4 h-4 text-navy dark:text-cream" />
              </a>
              <a href="#" aria-label="LinkedIn" className="p-2 rounded-full bg-navy/5 dark:bg-cream/10 hover:bg-navy/10 dark:hover:bg-cream/20 transition-colors">
                <Linkedin className="w-4 h-4 text-navy dark:text-cream" />
              </a>
              <a href="#" aria-label="Instagram" className="p-2 rounded-full bg-navy/5 dark:bg-cream/10 hover:bg-navy/10 dark:hover:bg-cream/20 transition-colors">
                <Instagram className="w-4 h-4 text-navy dark:text-cream" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
