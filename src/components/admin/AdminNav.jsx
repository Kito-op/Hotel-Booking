// ============================================================
// Файл: src/components/admin/AdminNav.jsx
// Зорилго: Админ хэсгийн цэс. Гар утсанд хэвтээ гүйлгэдэг,
// компьютерт босоо багана хэлбэрээр харагдана.
// ============================================================
import { Link } from "@tanstack/react-router"; // доторх холбоос
import { BedDouble, CalendarCheck, LayoutDashboard, Layers } from "lucide-react"; // цэсний дүрснүүд

// Цэсний жагсаалт: зам, нэр, дүрс
const items = [
  { to: "/admin", label: "Тойм", icon: LayoutDashboard, exact: true }, // яг /admin үед идэвхжинэ
  { to: "/admin/bookings", label: "Захиалгууд", icon: CalendarCheck },
  { to: "/admin/rooms", label: "Өрөөнүүд", icon: BedDouble },
  { to: "/admin/room-types", label: "Өрөөний төрөл", icon: Layers },
];

export default function AdminNav() {
  return (
    // Гар утсанд хэвтээ гүйлгэнэ; md-ээс дээш босоо байна
    <nav className="flex gap-1 overflow-x-auto md:flex-col md:gap-1 md:overflow-visible">
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: item.exact }} // Тойм зөвхөн үндсэн замд идэвхтэй
          className="flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
          activeProps={{ className: "bg-secondary text-foreground font-medium" }} // идэвхтэй цэсний хэв
        >
          <item.icon className="h-4 w-4" strokeWidth={1.6} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}