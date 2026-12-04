// ============================================================
// Файл: src/routes/_authed/admin/bookings.jsx
// Зорилго: Бүх захиалгын жагсаалт. Төлөвөөр шүүх, төлөв солих.
// Гар утсанд карт, компьютерт хүснэгт хэлбэрээр харуулна.
// ============================================================
import { useEffect, useState } from "react"; // төлөв ба амьдралын цикл
import { createFileRoute } from "@tanstack/react-router"; // маршрут
import { base44 } from "@/api/base44Client"; // өгөгдлийн сан
import { bookingStatuses } from "@/components/admin/StatusBadge"; // бүх боломжит төлөв
import BookingRow from "@/components/admin/BookingRow"; // хүснэгтийн нэг мөр
import BookingMobileCard from "@/components/admin/BookingMobileCard"; // гар утасны карт
import { toast } from "sonner"; // мэдэгдэл

// Маршрут: /admin/bookings
export const Route = createFileRoute("/_authed/admin/bookings")({
  component: AdminBookings,
  head: () => ({ meta: [{ title: "Захиалгууд — Удирдлага" }] }),
});

function AdminBookings() {
  const [bookings, setBookings] = useState([]); // бүх захиалга
  const [loading, setLoading] = useState(true); // ачаалж байгаа эсэх
  const [filter, setFilter] = useState("all"); // сонгосон төлөвийн шүүлт
  const [busyId, setBusyId] = useState(null); // төлөв сольж байгаа захиалгын id

  // Хуудас ачаалагдах үед хамгийн сүүлийн 200 захиалгыг татна
  useEffect(() => {
    (async () => {
      try {
        const page = await base44.entities.Booking.filter({}, { sort: "-check_in", limit: 200 });
        setBookings(page.items ?? []);
      } catch (error) {
        toast.error("Захиалгуудыг уншихад алдаа гарлаа");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Захиалгын төлөвийг солих
  const handleStatus = async (booking, status) => {
    setBusyId(booking.id); // товчийг түр идэвхгүй болгоно
    try {
      await base44.entities.Booking.update(booking.id, { status }); // санд хадгална
      setBookings((prev) =>
        prev.map((item) => (item.id === booking.id ? { ...item, status } : item)), // дэлгэц дээр шинэчилнэ
      );
      toast.success("Захиалгын төлөв шинэчлэгдлээ");
    } catch (error) {
      toast.error(error?.message || "Төлөв солиход алдаа гарлаа");
    } finally {
      setBusyId(null);
    }
  };

  // Шүүлтэд тохирох захиалгууд
  const visible = filter === "all" ? bookings : bookings.filter((item) => item.status === filter);

  return (
    <div>
      <h1 className="text-3xl">Захиалгууд</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Зочны захиалгыг хянаж, төлөвийг нь өөрчилнө үү.
      </p>
      {/* Кодын товч тайлбар */}
      <p className="mt-1 text-xs text-muted-foreground">
        Захиалгын код нь AN-XXXXX хэлбэртэй: AN — Алтай Номад, дараах тэмдэгтүүд нь захиалгын дугаар.
      </p>

      {/* Төлөвөөр шүүх товчнууд, тоотой нь хамт */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
            filter === "all"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-foreground/70 hover:border-primary"
          }`}
        >
          Бүгд · {bookings.length}
        </button>
        {bookingStatuses.map((status) => {
          const count = bookings.filter((item) => item.status === status.value).length;
          return (
            <button
              key={status.value}
              onClick={() => setFilter(status.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                filter === status.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-foreground/70 hover:border-primary"
              }`}
            >
              {status.label} · {count}
            </button>
          );
        })}
      </div>

      {/* Компьютер/таблет: хүснэгт, багана цөөн үед хэвтээ гүйлгэнэ */}
      <div className="mt-5 hidden overflow-x-auto rounded-2xl bg-card ring-1 ring-border/70 md:block">
        <table className="w-full min-w-[880px] text-sm">
          <thead>
            <tr className="border-b border-border/70 text-left text-xs uppercase tracking-[0.12em] text-muted-foreground">
              <th className="px-5 py-3 font-normal">Код</th>
              <th className="px-5 py-3 font-normal">Зочин</th>
              <th className="px-5 py-3 font-normal">Өрөө</th>
              <th className="px-5 py-3 font-normal">Огноо</th>
              <th className="px-5 py-3 font-normal">Нийт</th>
              <th className="px-5 py-3 font-normal">Төлөв</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((booking) => (
              <BookingRow
                key={booking.id}
                booking={booking}
                busy={busyId === booking.id}
                onStatusChange={handleStatus}
              />
            ))}
            {!loading && visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                  Захиалга олдсонгүй.
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                  Уншиж байна…
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Гар утас: захиалга бүр тусдаа карт */}
      <div className="mt-5 grid gap-3 md:hidden">
        {visible.map((booking) => (
          <BookingMobileCard
            key={booking.id}
            booking={booking}
            busy={busyId === booking.id}
            onStatusChange={handleStatus}
          />
        ))}
        {!loading && visible.length === 0 && (
          <p className="rounded-2xl bg-card px-5 py-10 text-center text-sm text-muted-foreground ring-1 ring-border/70">
            Захиалга олдсонгүй.
          </p>
        )}
        {loading && (
          <p className="rounded-2xl bg-card px-5 py-10 text-center text-sm text-muted-foreground ring-1 ring-border/70">
            Уншиж байна…
          </p>
        )}
      </div>
    </div>
  );
}