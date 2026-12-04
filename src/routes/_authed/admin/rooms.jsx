// ============================================================
// Файл: src/routes/_authed/admin/rooms.jsx
// Зорилго: Бодит өрөөнүүдийн бүртгэл — дугаар, төрөл, давхар,
// төлөв. Өрөө нэмэх, засах, устгах үйлдэл энд байна.
// ============================================================
import { useEffect, useState } from "react"; // төлөв, амьдралын цикл
import { createFileRoute } from "@tanstack/react-router"; // маршрут
import { base44 } from "@/api/base44Client"; // өгөгдлийн сан
import StatusBadge from "@/components/admin/StatusBadge"; // төлөвийн тэмдэг
import RoomFormDialog from "@/components/admin/RoomFormDialog"; // нэмэх/засах цонх
import RoomMobileCard from "@/components/admin/RoomMobileCard"; // гар утасны карт
import { Button } from "@/components/ui/button"; // товч
import { Plus } from "lucide-react"; // нэмэх дүрс
import { toast } from "sonner"; // мэдэгдэл

// Маршрут: /admin/rooms
export const Route = createFileRoute("/_authed/admin/rooms")({
  component: AdminRooms,
  head: () => ({ meta: [{ title: "Өрөөнүүд — Удирдлага" }] }),
});

function AdminRooms() {
  const [rooms, setRooms] = useState([]); // өрөөнүүд
  const [roomTypes, setRoomTypes] = useState([]); // өрөөний төрлүүд (нэр харуулахад)
  const [loading, setLoading] = useState(true); // ачаалж байгаа эсэх
  const [dialogOpen, setDialogOpen] = useState(false); // цонх нээлттэй эсэх
  const [editing, setEditing] = useState(null); // засаж буй өрөө (null = шинэ)

  // Өрөө ба төрлийн мэдээллийг зэрэг татна
  const load = async () => {
    const [roomPage, typePage] = await Promise.all([
      base44.entities.Room.list({ sort: "room_number", limit: 200 }), // дугаараар эрэмбэлнэ
      base44.entities.RoomType.filter({}, { limit: 50 }),
    ]);
    setRooms(roomPage.items ?? []);
    setRoomTypes(typePage.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => {
      setLoading(false);
      toast.error("Өрөөний мэдээлэл уншихад алдаа гарлаа");
    });
  }, []);

  // Төрлийн id-аас нэрийг олно
  const typeName = (id) => roomTypes.find((type) => type.id === id)?.name ?? "—";

  // Өрөө устгах (баталгаажуулсны дараа)
  const handleDelete = async (room) => {
    if (!window.confirm(`${room.room_number} дугаартай өрөөг устгах уу?`)) return;
    try {
      await base44.entities.Room.delete(room.id);
      setRooms((prev) => prev.filter((item) => item.id !== room.id)); // жагсаалтаас хасна
      toast.success("Өрөө устгагдлаа");
    } catch (error) {
      toast.error(error?.message || "Устгахад алдаа гарлаа");
    }
  };

  return (
    <div>
      {/* Гарчиг ба "Өрөө нэмэх" товч */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Өрөөнүүд</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {loading ? "Уншиж байна…" : `${rooms.length} өрөө бүртгэлтэй`}. Захиалга өгөхөд
            эдгээрээс сул өрөө автоматаар сонгогдоно.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null); // шинэ өрөө
            setDialogOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Өрөө нэмэх
        </Button>
      </div>

      {/* Компьютер/таблет: хүснэгт, шаардлагатай бол хэвтээ гүйлгэнэ */}
      <div className="mt-6 hidden overflow-x-auto rounded-2xl bg-card ring-1 ring-border/70 md:block">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border/70 text-left text-xs uppercase tracking-[0.12em] text-muted-foreground">
              <th className="px-5 py-3 font-normal">Дугаар</th>
              <th className="px-5 py-3 font-normal">Төрөл</th>
              <th className="px-5 py-3 font-normal">Давхар</th>
              <th className="px-5 py-3 font-normal">Төлөв</th>
              <th className="px-5 py-3 font-normal text-right">Үйлдэл</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room.id} className="border-b border-border/50 last:border-0">
                <td className="px-5 py-4 font-medium">{room.room_number}</td>
                <td className="px-5 py-4">{typeName(room.room_type_id)}</td>
                <td className="px-5 py-4 text-muted-foreground">{room.floor}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={room.status} kind="room" />
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditing(room); // одоо байгаа өрөөг засна
                        setDialogOpen(true);
                      }}
                    >
                      Засах
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(room)}>
                      Устгах
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && rooms.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-muted-foreground">
                  Өрөө бүртгэгдээгүй байна.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Гар утас: өрөө бүр тусдаа карт */}
      <div className="mt-6 grid gap-3 md:hidden">
        {rooms.map((room) => (
          <RoomMobileCard
            key={room.id}
            room={room}
            typeName={typeName(room.room_type_id)}
            onEdit={() => {
              setEditing(room);
              setDialogOpen(true);
            }}
            onDelete={() => handleDelete(room)}
          />
        ))}
        {!loading && rooms.length === 0 && (
          <p className="rounded-2xl bg-card px-5 py-10 text-center text-sm text-muted-foreground ring-1 ring-border/70">
            Өрөө бүртгэгдээгүй байна.
          </p>
        )}
      </div>

      {/* Нэмэх/засах цонх: хадгалсны дараа жагсаалтыг дахин татна */}
      <RoomFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        room={editing}
        roomTypes={roomTypes}
        onSaved={load}
      />
    </div>
  );
}