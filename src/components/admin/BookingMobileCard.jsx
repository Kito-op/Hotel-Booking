// ============================================================
// Файл: src/components/admin/BookingMobileCard.jsx
// Зорилго: Гар утсан дээр захиалгыг карт хэлбэрээр харуулна.
// Хүснэгт шаардлагагүй тул дэлгэц халихгүй.
// ============================================================
import StatusBadge, { bookingStatuses } from "@/components/admin/StatusBadge"; // төлөвийн тэмдэг
import { formatPrice } from "@/lib/format"; // үнэ форматлах
import {
  Select, // төлөв солих жагсаалт
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function BookingMobileCard({ booking, busy, onStatusChange }) {
  return (
    <article className="rounded-2xl bg-card p-4 ring-1 ring-border/70">
      {/* Дээд хэсэг: код + тайлбар, зочны нэр, төлөв */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            {booking.booking_code} · захиалгын код
          </p>
          <h3 className="mt-1 truncate text-lg leading-tight">{booking.guest_name}</h3>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      {/* Үндсэн мэдээлэл: өрөө, огноо, шөнө/хүн, үнэ */}
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div className="min-w-0">
          <dt className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Өрөө</dt>
          <dd className="mt-0.5 truncate">
            {booking.room_type_name || "—"}
            {booking.room_number ? ` · №${booking.room_number}` : ""}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Огноо</dt>
          <dd className="mt-0.5">
            {booking.check_in} → {booking.check_out}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            Шөнө / хүн
          </dt>
          <dd className="mt-0.5">
            {booking.nights} шөнө · {booking.guests_count} хүн
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Нийт</dt>
          <dd className="mt-0.5 font-medium">{formatPrice(booking.total_price)}</dd>
        </div>
      </dl>

      {/* Холбоо барих мэдээлэл (байвал) */}
      {(booking.guest_phone || booking.guest_email) && (
        <p className="mt-3 break-words text-xs text-muted-foreground">
          {[booking.guest_phone, booking.guest_email].filter(Boolean).join(" · ")}
        </p>
      )}

      {/* Төлөв солих */}
      <Select
        value={booking.status}
        disabled={busy} // хадгалж байх үед идэвхгүй
        onValueChange={(value) => onStatusChange(booking, value)}
      >
        <SelectTrigger className="mt-3 h-9 w-full text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {bookingStatuses.map((status) => (
            <SelectItem key={status.value} value={status.value}>
              {status.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </article>
  );
}