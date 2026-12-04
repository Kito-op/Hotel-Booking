// ============================================================
// Файл: src/routes/__root.jsx
// Зорилго: Аппын үндсэн HTML баримт (document) болон бүх нийтийн
// нийлүүлэгчид (Auth, Currency). Энд байгаа meta/font бүх хуудсанд
// үйлчилнэ. Хуудас бүрийн гарчиг өөрийн route дээрээ тодорхойлогдоно.
// ============================================================
import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router"; // маршрутын үндэс
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary"; // алдааны дэлгэц
import { NotFound } from "@/components/NotFound"; // 404 дэлгэц
import { Toaster } from "@/components/ui/sonner"; // мэдэгдлийн цонх
import { AuthProvider } from "@/lib/AuthContext"; // нэвтрэлтийн төлөв
import { CurrencyProvider } from "@/lib/CurrencyContext"; // валютын төлөв
import { Base44Scripts } from "base44:document"; // платформын скриптүүд
import appCss from "@/index.css?url"; // үндсэн CSS

export const Route = createRootRoute({
  // Хуудас бүрийн head() энэ суурь дээр нэмэгдэнэ
  head: () => ({
    meta: [
      { charSet: "utf-8" }, // тэмдэгтийн кодчилол
      { name: "viewport", content: "width=device-width, initial-scale=1" }, // гар утны тохиргоо
      { title: "Алтай Номад — Зочид буудал" }, // анхны гарчиг
      {
        name: "description",
        content:
          "Улаанбаатарын төвд, тал нутгийн дулаан мэдрэмжээр бүтсэн зочид буудал. Өрөөгөө сонгоод онлайнаар захиалаарай.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss }, // Tailwind CSS
      { rel: "preconnect", href: "https://fonts.googleapis.com" }, // фонт хурдан ачаалах
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Playfair+Display:wght@400;500;600&display=swap",
      },
    ],
  }),
  errorComponent: DefaultCatchBoundary, // алдаа гарвал харуулах
  notFoundComponent: () => <NotFound />, // олдоогүй хуудас
  shellComponent: RootDocument, // <html> бүтэц
  component: RootComponent, // доторх агуулга
});

// Бүх нийтийн нийлүүлэгчид (auth, валют) болон доторх хуудас
function RootComponent() {
  return (
    <AuthProvider>
      <CurrencyProvider>
        <Outlet />
        <Toaster />
      </CurrencyProvider>
    </AuthProvider>
  );
}

// HTML баримт: <html> эндээс үүснэ (index.html файл байхгүй)
function RootDocument({ children }) {
  return (
    <html lang="mn">
      <head>
        <HeadContent />
      </head>
      {/* data-react-root: preview холболт үүнийг ашиглана */}
      <body data-react-root="true">
        {children}
        <Base44Scripts />
        <Scripts />
      </body>
    </html>
  );
}