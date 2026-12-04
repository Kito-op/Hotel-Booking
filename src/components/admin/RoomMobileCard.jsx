// ============================================================
// Файл: src/components/admin/RoomMobileCard.jsx
// Зорилго: Гар утсан дээр өрөөний мэдээллийг карт хэлбэрээр
// харуулна — дугаар, төрөл, давхар, төлөв, засах/устгах.
// ============================================================
import StatusBadge from "@/components/admin/StatusBadge"; // өрөөний төлөвийн тэмдэг
import { Button } from "@/components/ui/button"; // товч

export default function RoomMobileCard({ room, typeName, onEdit, onDelete }) {
  return (
    <article className="rounded-2xl bg-card p-4 ring-1 ring-border/70">
      {/* Дээд хэсэг: өрөөний дугаар, төрлийн нэр, төлөв */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Өрөө №{room.room_number}
          </p>
          <h3 className="mt-1 truncate text-lg leading-tight">{typeName}</h3>
        </div>
        <StatusBadge status={room.status} kind="room" />
      </div>

      {/* Давхар */}
      <p className="mt-2 text-sm text-muted-foreground">Давхар: {room.floor ?? "—"}</p>

      {/* Үйлдлүүд */}
      <div className="mt-3 flex gap-2 border-t border-border/60 pt-3">
        <Button variant="ghost" size="sm" onClick={onEdit}>
          Засах
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelete}>
          Устгах
        </Button>
      </div>
    </article>
  );
}