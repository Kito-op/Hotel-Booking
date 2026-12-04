import { useState } from "react";
import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import { CURRENCIES, useCurrency } from "@/lib/CurrencyContext";
import { Menu, X } from "lucide-react";

const links = [
  { to: "/rooms", label: "Өрөөнүүд" },
  { to: "/my-bookings", label: "Миний захиалга" },
];

export default function SiteHeader() {
  const { user, isAuthenticated, isLoadingAuth, logout, navigateToLogin } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { currency, changeCurrency } = useCurrency();
  const isAdmin = user?.role === "admin";

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        scrolled
          ? "border-border/70 bg-background/85 backdrop-blur-md"
          : "border-transparent bg-background/40 backdrop-blur-sm"
      }`}
    >
      <div className="container-page flex h-20 items-center justify-between gap-6">
        <Link to="/" className="group flex flex-col leading-none">
          <span className="font-display text-lg tracking-[0.16em] text-foreground">
            ALTAI NOMAD
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            Зочид буудал · Улаанбаатар
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm text-foreground/75 transition-colors hover:text-primary"
              activeProps={{ className: "text-primary" }}
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              className="text-sm text-foreground/75 transition-colors hover:text-primary"
              activeProps={{ className: "text-primary" }}
            >
              Удирдлага
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <select
            value={currency}
            onChange={(event) => changeCurrency(event.target.value)}
            aria-label="Үнэ харуулах валют"
            className="hidden h-10 rounded-full border border-border bg-transparent px-3 text-sm text-foreground/80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:block"
          >
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          {!isLoadingAuth && !isAuthenticated && (
            <button
              onClick={() => navigateToLogin()}
              className="hidden h-10 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex"
            >
              Нэвтрэх
            </button>
          )}
          {!isLoadingAuth && isAuthenticated && (
            <div className="hidden items-center gap-4 sm:flex">
              <span className="max-w-[140px] truncate text-sm text-muted-foreground">
                {user?.full_name || user?.email}
              </span>
              <button
                onClick={() => logout()}
                className="text-sm text-foreground/70 underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                Гарах
              </button>
            </div>
          )}
          <button
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground md:hidden"
            aria-label="Меню"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/70 bg-background md:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            <label className="flex items-center justify-between gap-3 py-2 text-sm text-foreground/80">
              Валют
              <select
                value={currency}
                onChange={(event) => changeCurrency(event.target.value)}
                aria-label="Үнэ харуулах валют"
                className="h-9 rounded-full border border-border bg-transparent px-3 text-sm"
              >
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="py-2 text-sm text-foreground/80"
              >
                {link.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="py-2 text-sm text-foreground/80"
              >
                Удирдлага
              </Link>
            )}
            {!isLoadingAuth && !isAuthenticated && (
              <button
                onClick={() => {
                  setOpen(false);
                  navigateToLogin();
                }}
                className="mt-2 h-11 rounded-full bg-primary text-sm font-medium text-primary-foreground"
              >
                Нэвтрэх
              </button>
            )}
            {!isLoadingAuth && isAuthenticated && (
              <button
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
                className="mt-2 h-11 rounded-full border border-border text-sm"
              >
                Гарах
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}