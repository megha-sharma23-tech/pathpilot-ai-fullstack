import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Menu, X, Moon, Sun } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import Logo from "./Logo";
import Avatar from "./Avatar";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const ThemeButton = (
    <button
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="w-9 h-9 rounded-full border border-navy/15 dark:border-cream/15 flex items-center justify-center text-navy dark:text-cream hover:border-gold transition-colors shrink-0"
    >
      {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 bg-cream/90 dark:bg-bgdark/90 backdrop-blur border-b border-navy/10 dark:border-cream/10">
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/">
          <Logo />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="text-sm font-medium text-navy/80 dark:text-cream/80 hover:text-navy dark:hover:text-cream transition-colors">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-navy/80 dark:text-cream/80 hover:text-navy dark:hover:text-cream transition-colors">
                Dashboard
              </Link>
              {ThemeButton}
              <Link to="/account" aria-label="Account settings">
                <Avatar name={user.full_name} avatarUrl={user.avatar_url} />
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm font-semibold px-4 py-2 rounded-full border border-navy/15 dark:border-cream/15 dark:text-cream hover:border-navy/30 dark:hover:border-cream/30 transition-colors"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              {ThemeButton}
              <Link to="/login" className="text-sm font-medium text-navy/80 dark:text-cream/80 hover:text-navy dark:hover:text-cream transition-colors">
                Log in
              </Link>
              <Link
                to="/register"
                className="text-sm font-semibold px-4 py-2 rounded-full bg-navy text-cream hover:bg-navy-light transition-colors"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <div className="md:hidden flex items-center gap-2">
          {ThemeButton}
          <button className="dark:text-cream" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="md:hidden px-6 pb-4 flex flex-col gap-3 border-t border-navy/10 dark:border-cream/10 dark:text-cream">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="py-1 text-sm font-medium" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/dashboard" className="py-1 text-sm font-medium" onClick={() => setOpen(false)}>
                Dashboard
              </Link>
              <Link to="/account" className="py-1 text-sm font-medium flex items-center gap-2" onClick={() => setOpen(false)}>
                <Avatar name={user.full_name} avatarUrl={user.avatar_url} /> Account
              </Link>
              <button onClick={handleLogout} className="py-1 text-sm font-semibold text-left">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="py-1 text-sm font-medium" onClick={() => setOpen(false)}>
                Log in
              </Link>
              <Link to="/register" className="py-1 text-sm font-semibold" onClick={() => setOpen(false)}>
                Get started
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
