import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { cancelBooking } from "@/lib/server-fns";
import PageShell from "@/components/site/PageShell";
import StatusBadge from "@/components/admin/StatusBadge";
import { useCurrency } from "@/lib/CurrencyContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/my-bookings")({
  component: MyBookingsPage,
  head: () => ({ meta: [{ title: "Миний захиалга — Алтай Номад" }] }),
});

function MyBookingsPage() {
  const cancel = useServerFn(cancelBooking);
  const { convert } = useCurrency();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    const page = await base44.entities.Booking.filter({}, { sort: "-check_in", limit: 50 });
    setBookings(page.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => {
      setLoading(false);
      toast.error("Захиалгуудыг уншихад алдаа гарлаа");
    });
  }, []);

  const handleCancel = async (booking) => {
    setBusyId(booking.id);
    try {
      await cancel({ data: { bookingId: booking.id } });
      setBookings((prev) =>
        prev.map((item) => (item.id === booking.id ? { ...item, status: "cancelled" } : item)),
      );
      toast.success("Захиалга цуцлагдлаа");
    } catch (error) {
      toast.error(error?.message || "Цуцлахад алдаа гарлаа");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <PageShell>
      <div className="container-page py-14 md:py-20">
        <p className="eyebrow">Миний захиалга</p>
        <h1 className="mt-3 text-4xl leading-tight">Захиалгын түүх</h1>

        {loading ? (
          <p className="mt-10 text-sm text-muted-foreground">Уншиж байна…</p>
        ) : bookings.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-card p-10 text-center ring-1 ring-border/70">
            <p className="text-sm text-muted-foreground">Танд одоогоор захиалга байхгүй.</p>
            <Button asChild className="mt-5">
              <Link to="/rooms">Өрөө үзэх</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 space-y-4">
            {bookings.map((booking) => {
              const canCancel = ["pending", "confirmed"].includes(booking.status);
              return (
                <article
                  key={booking.id}
                  className="flex flex-col gap-4 rounded-2xl bg-card p-6 ring-1 ring-border/70 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-lg">{booking.room_type_name}</h2>
                      <StatusBadge status={booking.status} />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {booking.check_in} → {booking.check_out} · {booking.nights} шөнө ·{" "}
                      {booking.guests_count} хүн
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Захиалгын код: {booking.booking_code}
                      {booking.room_number ? ` · Өрөө ${booking.room_number}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-lg font-medium">{convert(booking.total_price)}</span>
                    {canCancel && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === booking.id}
                        onClick={() => handleCancel(booking)}
                      >
                        {busyId === booking.id ? "Цуцалж байна…" : "Цуцлах"}
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </PageShell>
  );
}