// ============================================================
// Файл: src/routes/_authed/admin.jsx
// Зорилго: Админ хэсгийн үндсэн бүтэц (layout).
// Зөвхөн admin эрхтэй хэрэглэгч нэвтэрнэ. Дээд толгой, хажуугийн
// цэс болон доторх хуудсуудыг (Outlet) нэг дор угсарч харуулна.
// ============================================================
import { Outlet, createFileRoute, Link } from "@tanstack/react-router"; // чиглүүлэгч, доторх хуудас
import { useAuth } from "@/lib/AuthContext"; // нэвтрэлтийн мэдээлэл
import AdminNav from "@/components/admin/AdminNav"; // админ цэс
import { Button } from "@/components/ui/button"; // товчны компонент
import { ArrowLeft, LogOut } from "lucide-react"; // дүрснүүд

// Маршрут бүртгэл: /admin замд AdminLayout компонент ажиллана
export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout, // харуулах компонент
  head: () => ({ meta: [{ title: "Удирдлага — Алтай Номад" }] }), // таб-ны гарчиг
});

function AdminLayout() {
  // Нэвтэрсэн хэрэглэгчийн мэдээллийг context-оос авна
  const { user } = Route.useRouteContext();
  // Системээс гарах функц
  const { logout } = useAuth();

  // Хэрэв хэрэглэгч admin биш бол хандах эрхгүй мэдэгдэл харуулна
  if (user?.role !== "admin") {
    return (
      <div className="container-page flex min-h-screen flex-col items-center justify-center text-center">
        <h1 className="text-3xl">Хандах эрх байхгүй</h1>
        <p className="mt-3 max-w-sm text-sm text-muted-foreground">
          Энэ хэсэг зөвхөн буудлын удирдлагын ажилтнуудад нээлттэй.
        </p>
        <Button asChild className="mt-6">
          <Link to="/">Нүүр хуудас</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Дээд толгой: буцах холбоос, буудлын нэр, хэрэглэгч, гарах */}
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 text-sm text-foreground/70 hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            <span className="font-display text-base tracking-[0.16em] text-foreground">
              ALTAI NOMAD
            </span>
          </Link>
          <div className="flex items-center gap-4">
            {/* Хэрэглэгчийн нэр эсвэл и-мэйл */}
            <span className="hidden max-w-[180px] truncate text-sm text-muted-foreground sm:inline">
              {user?.full_name || user?.email}
            </span>
            <button
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 text-sm text-foreground/70 transition-colors hover:text-primary"
            >
              <LogOut className="h-3.5 w-3.5" /> Гарах
            </button>
          </div>
        </div>
      </header>

      {/* Үндсэн хэсэг: зүүн талд цэс, баруун талд доторх хуудас */}
      <div className="container-page grid grid-cols-1 gap-8 py-10 md:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="min-w-0 md:border-r md:border-border/70 md:pr-4">
          <AdminNav />
        </aside>
        <div className="min-w-0">
          {/* Доторх хуудсууд (Тойм, Захиалгууд, Өрөөнүүд…) энд харагдана */}
          <Outlet />
        </div>
      </div>
    </div>
  );
}