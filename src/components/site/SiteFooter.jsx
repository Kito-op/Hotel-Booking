import { Link } from "@tanstack/react-router";

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70 bg-secondary/50">
      <div className="container-page grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-lg tracking-[0.16em]">ALTAI NOMAD</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Улаанбаатарын төвд, тал нутгийн тайван мэдрэмжээр бүтсэн жижиг зочид
            буудал. 42 өрөө, нэг кофе бар, нэг чимээгүй хашаа.
          </p>
        </div>

        <div>
          <p className="eyebrow">Холбоо барих</p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>Сүхбаатарын талбай 3, Улаанбаатар</li>
            <li>+976 7000 0000</li>
            <li>stay@altainomad.mn</li>
          </ul>
        </div>

        <div>
          <p className="eyebrow">Холбоос</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link to="/rooms" className="text-muted-foreground transition-colors hover:text-primary">
                Өрөөнүүд
              </Link>
            </li>
            <li>
              <Link to="/my-bookings" className="text-muted-foreground transition-colors hover:text-primary">
                Миний захиалга
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Алтай Номад. Бүх эрх хуулиар хамгаалагдсан.</span>
          <span>Улаанбаатар · Монгол</span>
        </div>
      </div>
    </footer>
  );
}