// ============================================================
// Файл: src/components/admin/BookingRow.jsx
// Зорилго: Админы захиалгын хүснэгтийн НЭГ мөр (компьютер/таблет).
// Мөр бүр: код, зочин, өрөө, огноо, нийт үнэ, төлөв солих.
// ============================================================
import StatusBadge, { bookingStatuses } from "@/components/admin/StatusBadge"; // төлөвийн тэмдэг, төлвүүд
import { formatPrice } from "@/lib/format"; // үнэ форматлах
import {
  Select, // сонгох унадаг жагсаалт
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// booking: захиалгын өгөгдөл, busy: төлөв сольж байгаа эсэх
export default function BookingRow({ booking, busy, onStatusChange }) {
  return (
    <tr className="border-b border-border/50 align-top last:border-0">
      {/* 1. Код + тайлбар: "AN-XXXXX захиалгын код" */}
      <td className="px-5 py-4 whitespace-nowrap">
        <span className="text-muted-foreground">{booking.booking_code}</span>
        <span className="ml-2 text-[11px] text-muted-foreground/80">захиалгын код</span>
      </td>

      {/* 2. Зочны нэр, утас, и-мэйл */}
      <td className="px-5 py-4">
        <p>{booking.guest_name}</p>
        <p className="text-xs text-muted-foreground">{booking.guest_phone}</p>
        <p className="text-xs text-muted-foreground">{booking.guest_email}</p>
      </td>

      {/* 3. Өрөөний төрөл ба дугаар */}
      <td className="px-5 py-4">
        <p>{booking.room_type_name}</p>
        <p className="text-xs text-muted-foreground">Өрөө {booking.room_number}</p>
      </td>

      {/* 4. Ирэх → гарах огноо, шөнө ба хүний тоо */}
      <td className="px-5 py-4 text-muted-foreground">
        {booking.check_in} → {booking.check_out}
        <p className="text-xs">
          {booking.nights} шөнө · {booking.guests_count} хүн
        </p>
      </td>

      {/* 5. Нийт үнэ */}
      <td className="px-5 py-4">{formatPrice(booking.total_price)}</td>

      {/* 6. Төлөвийн тэмдэг ба төлөв солих унадаг жагсаалт */}
      <td className="px-5 py-4">
        <div className="flex flex-col gap-2">
          <StatusBadge status={booking.status} />
          <Select
            value={booking.status}
            disabled={busy} // хадгалж байх үед идэвхгүй
            onValueChange={(value) => onStatusChange(booking, value)}
          >
            <SelectTrigger className="h-8 w-[150px] text-xs">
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
        </div>
      </td>
    </tr>
  );
}