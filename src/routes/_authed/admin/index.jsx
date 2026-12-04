// ============================================================
// Файл: src/routes/_authed/admin/index.jsx
// Зорилго: Админы "Тойм" хуудас — захиалгын статистик, товч
// холбоосууд болон сүүлийн захиалгуудын жагсаалт.
// ============================================================
import { useEffect, useState } from "react"; // төлөв, амьдралын цикл
import { createFileRoute, Link } from "@tanstack/react-router"; // маршрут, холбоос
import { base44 } from "@/api/base44Client"; // өгөгдлийн сан
import StatusBadge from "@/components/admin/StatusBadge"; // төлөвийн тэмдэг
import { formatPrice } from "@/lib/format"; // үнэ форматлах
import { toast } from "sonner"; // мэдэгдэл

// Маршрут: /admin (Тойм)
export const Route = createFileRoute("/_authed/admin/")({
  component: AdminOverview, // харуулах компонент
  head: () => ({ meta: [{ title: "Тойм — Удирдлага" }] }), // таб-ны гарчиг
});

function AdminOverview() {
  const [stats, setStats] = useState(null); // захиалгын нэгдсэн тоо, өрөөний тоо
  const [recent, setRecent] = useState([]); // сүүлийн 6 захиалга

  // Хуудас ачаалагдах үед өгөгдлийг зэрэг татна
  useEffect(() => {
    (async () => {
      try {
        const [aggregate, rooms, recentPage] = await Promise.all([
          // Төлөв тус бүрийн тоо ба нийт үнийн дүн
          base44.entities.Booking.aggregate({ groupBy: "status", sum: ["total_price"] }),
          // Бүх өрөө (зөвхөн тоог ашиглана)
          base44.entities.Room.list(),
          // Хамгийн сүүлийн 6 захиалга
          base44.entities.Booking.filter({}, { sort: "-created_date", limit: 6 }),
        ]);
        setStats({
          rows: aggregate.rows ?? [],
          rooms: Array.isArray(rooms) ? rooms.length : rooms?.items?.length ?? 0,
        });
        setRecent(recentPage.items ?? []);
      } catch (error) {
        toast.error("Мэдээлэл уншихад алдаа гарлаа");
      }
    })();
  }, []);

  const rows = stats?.rows ?? []; // төлвөөр бүлэглэсэн мөрүүд
  const countOf = (status) => rows.find((row) => row.status === status)?.count ?? 0; // тухайн төлөвийн тоо
  const totalBookings = rows.reduce((sum, row) => sum + (row.count ?? 0), 0); // бүх захиалга
  const revenue = rows
    .filter((row) => row.status !== "cancelled") // цуцлагдсаныг орхино
    .reduce((sum, row) => sum + (row.sum_total_price ?? 0), 0);

  // Дээд талын 4 тоон карт
  const cards = [
    { label: "Нийт захиалга", value: totalBookings },
    { label: "Хүлээгдэж буй", value: countOf("pending") },
    { label: "Баталгаажсан", value: countOf("confirmed") },
    { label: "Нийт орлого", value: formatPrice(revenue) },
  ];

  return (
    <div>
      <h1 className="text-3xl">Тойм</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Өнөөдрийн байдлаар буудлын захиалга, өрөөний мэдээлэл.
      </p>

      {/* Тоон картууд: утга ачаалагдах хүртэл "…" харуулна */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl bg-card p-5 ring-1 ring-border/70">
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
              {card.label}
            </p>
            <p className="mt-3 text-2xl font-medium">
              {stats ? card.value : "…"}
            </p>
          </div>
        ))}
      </div>

      {/* Хурдан холбоосууд */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link
          to="/admin/bookings"
          className="rounded-2xl bg-card p-5 ring-1 ring-border/70 transition-colors hover:ring-primary/40"
        >
          <p className="text-sm font-medium">Захиалга удирдах</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Төлөв солих, баталгаажуулах, ирсэн/гарсан бүртгэх
          </p>
        </Link>
        <Link
          to="/admin/rooms"
          className="rounded-2xl bg-card p-5 ring-1 ring-border/70 transition-colors hover:ring-primary/40"
        >
          <p className="text-sm font-medium">Өрөөний бүртгэл</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {stats ? `${stats.rooms} өрөө бүртгэлтэй` : "Уншиж байна…"}
          </p>
        </Link>
      </div>

      <h2 className="mt-10 text-xl">Сүүлийн захиалгууд</h2>
      {/* Кодын тайлбар: код ямар утгатай болохыг тайлбарлана */}
      <p className="mt-1 text-xs text-muted-foreground">
        Код нь AN-XXXXX хэлбэртэй захиалгын дугаар.
      </p>

      {/* Компьютер/таблет: хүснэгт (хэвтээ гүйлгэнэ) */}
      <div className="mt-4 hidden overflow-x-auto rounded-2xl bg-card ring-1 ring-border/70 md:block">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border/70 text-left text-xs uppercase tracking-[0.12em] text-muted-foreground">
              <th className="px-5 py-3 font-normal">Код</th>
              <th className="px-5 py-3 font-normal">Зочин</th>
              <th className="px-5 py-3 font-normal">Өрөө</th>
              <th className="px-5 py-3 font-normal">Огноо</th>
              <th className="px-5 py-3 font-normal">Төлөв</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((booking) => (
              <tr key={booking.id} className="border-b border-border/50 last:border-0">
                <td className="px-5 py-3 whitespace-nowrap">
                  <span className="text-muted-foreground">{booking.booking_code}</span>
                  <span className="ml-2 text-[11px] text-muted-foreground/80">захиалгын код</span>
                </td>
                <td className="px-5 py-3">{booking.guest_name}</td>
                <td className="px-5 py-3">{booking.room_type_name}</td>
                <td className="px-5 py-3 text-muted-foreground">
                  {booking.check_in} → {booking.check_out}
                </td>
                <td className="px-5 py-3">
                  <StatusBadge status={booking.status} />
                </td>
              </tr>
            ))}
            {recent.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">
                  Захиалга алга.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Гар утас: мөр бүр тусдаа карт болно (халилт гарахгүй) */}
      <div className="mt-4 grid gap-2 md:hidden">
        {recent.map((booking) => (
          <article key={booking.id} className="rounded-2xl bg-card p-4 ring-1 ring-border/70">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  {booking.booking_code} · захиалгын код
                </p>
                <p className="mt-1 truncate text-sm font-medium">{booking.guest_name}</p>
              </div>
              <StatusBadge status={booking.status} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {booking.room_type_name || "—"} · {booking.check_in} → {booking.check_out}
            </p>
          </article>
        ))}
        {recent.length === 0 && (
          <p className="rounded-2xl bg-card px-5 py-10 text-center text-sm text-muted-foreground ring-1 ring-border/70">
            Захиалга алга.
          </p>
        )}
      </div>
    </div>
  );
}