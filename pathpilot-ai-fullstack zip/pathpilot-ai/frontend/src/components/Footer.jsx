import { Link } from "react-router-dom";
import { Instagram, Linkedin, Twitter, Mail, Phone } from "lucide-react";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="bg-navy text-cream/80 mt-24">
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-1">
          <div className="mb-3">
            <Logo variant="footer" />
          </div>
          <p className="text-sm text-cream/60 max-w-xs">
            A personalized, AI-generated roadmap from where you are today to the career you actually want.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-cream mb-3">Explore</h4>
          <ul className="space-y-2 text-sm text-cream/60">
            <li><Link to="/" className="hover:text-cream transition-colors">Home</Link></li>
            <li><Link to="/about" className="hover:text-cream transition-colors">About</Link></li>
            <li><Link to="/dashboard" className="hover:text-cream transition-colors">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-cream mb-3">Support</h4>
          <ul className="space-y-2 text-sm text-cream/60">
            <li><Link to="/contact" className="hover:text-cream transition-colors">Contact us</Link></li>
            <li><a href="mailto:support@pathpilot.ai" className="hover:text-cream transition-colors">support@pathpilot.ai</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-cream mb-3">Developer Contact</h4>
          <ul className="space-y-2 text-sm text-cream/60">
            <li className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <a href="mailto:sharmamegha28143@gmail.com" className="hover:text-cream transition-colors">sharmamegha28143@gmail.com</a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <a href="tel:+919610448959" className="hover:text-cream transition-colors">+91 96104 48959</a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-cream mb-3">Follow</h4>
          <div className="flex gap-3">
            <a href="#" aria-label="Twitter" className="p-2 rounded-full bg-cream/10 hover:bg-cream/20 transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="https://www.linkedin.com/in/meghasharma28143?utm_source=share_via&utm_content=profile&utm_medium=member_android" aria-label="LinkedIn" className="p-2 rounded-full bg-cream/10 hover:bg-cream/20 transition-colors">
              <Linkedin className="w-4 h-4" />
            </a>
            <a href="https://www.instagram.com/megh.aaa__?igsh=aDN6dmQza3M2enE4" aria-label="Instagram" className="p-2 rounded-full bg-cream/10 hover:bg-cream/20 transition-colors">
              <Instagram className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10 py-5 text-center text-xs text-cream/40">
        © {new Date().getFullYear()} PathPilot AI. All rights reserved.
      </div>
    </footer>
  );
}
