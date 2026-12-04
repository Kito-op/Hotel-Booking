// ============================================================
// Файл: src/routes/_authed/admin/room-types.jsx
// Зорилго: Өрөөний төрлүүдийн удирдлага — нэр, үнэ, багтаамж,
// талбай, зураг. Карт хэлбэрээр харуулна (гар утсанд ч тохирно).
// ============================================================
import { useEffect, useState } from "react"; // төлөв, амьдралын цикл
import { createFileRoute } from "@tanstack/react-router"; // маршрут
import { base44 } from "@/api/base44Client"; // өгөгдлийн сан
import RoomTypeFormDialog from "@/components/admin/RoomTypeFormDialog"; // нэмэх/засах цонх
import { Image } from "@/components/ui/image"; // зураг харуулах компонент
import { Button } from "@/components/ui/button"; // товч
import { formatPrice } from "@/lib/format"; // үнэ форматлах
import { Plus } from "lucide-react"; // нэмэх дүрс
import { toast } from "sonner"; // мэдэгдэл

// Маршрут: /admin/room-types
export const Route = createFileRoute("/_authed/admin/room-types")({
  component: AdminRoomTypes,
  head: () => ({ meta: [{ title: "Өрөөний төрөл — Удирдлага" }] }),
});

function AdminRoomTypes() {
  const [roomTypes, setRoomTypes] = useState([]); // төрлүүд
  const [loading, setLoading] = useState(true); // ачаалж байгаа эсэх
  const [dialogOpen, setDialogOpen] = useState(false); // цонх нээлттэй эсэх
  const [editing, setEditing] = useState(null); // засаж буй төрөл (null = шинэ)

  // Төрлүүдийг үнээр эрэмбэлж татна
  const load = async () => {
    const page = await base44.entities.RoomType.filter({}, { sort: "base_price", limit: 50 });
    setRoomTypes(page.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => {
      setLoading(false);
      toast.error("Төрлүүдийг уншихад алдаа гарлаа");
    });
  }, []);

  // Төрөл устгах (баталгаажуулсны дараа)
  const handleDelete = async (roomType) => {
    if (!window.confirm(`"${roomType.name}" төрлийг устгах уу?`)) return;
    try {
      await base44.entities.RoomType.delete(roomType.id);
      setRoomTypes((prev) => prev.filter((item) => item.id !== roomType.id));
      toast.success("Төрөл устгагдлаа");
    } catch (error) {
      toast.error(error?.message || "Устгахад алдаа гарлаа");
    }
  };

  return (
    <div>
      {/* Гарчиг ба "Төрөл нэмэх" товч */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Өрөөний төрөл</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Төрөл бүрийн үнэ, багтаамж, зураг эндээс удирдана.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null); // шинэ төрөл
            setDialogOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Төрөл нэмэх
        </Button>
      </div>

      {/* Төрөл бүр нэг карт: зураг, нэр, үнэ, үйлдэл */}
      <div className="mt-6 grid gap-4">
        {roomTypes.map((roomType) => (
          <article
            key={roomType.id}
            className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-border/70 sm:flex-row sm:items-center"
          >
            {/* Зургийн хэсэг */}
            <div className="h-24 w-full overflow-hidden rounded-xl bg-secondary sm:h-20 sm:w-32">
              {roomType.image_url ? (
                <Image src={roomType.image_url} alt={roomType.name} className="h-full w-full" />
              ) : null}
            </div>

            {/* Нэр, үнэ, багтаамж */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg">{roomType.name}</h2>
                {roomType.is_active === false && (
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-700">
                    Хаалттай
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatPrice(roomType.base_price)} / шөнө · {roomType.capacity} хүн
                {roomType.size_sqm ? ` · ${roomType.size_sqm} м²` : ""}
              </p>
            </div>

            {/* Засах, устгах */}
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditing(roomType);
                  setDialogOpen(true);
                }}
              >
                Засах
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleDelete(roomType)}>
                Устгах
              </Button>
            </div>
          </article>
        ))}

        {/* Порожний төлөв */}
        {!loading && roomTypes.length === 0 && (
          <p className="rounded-2xl bg-card px-5 py-12 text-center text-sm text-muted-foreground ring-1 ring-border/70">
            Төрөл бүртгэгдээгүй байна.
          </p>
        )}
      </div>

      {/* Нэмэх/засах цонх: хадгалсны дараа жагсаалтыг дахин татна */}
      <RoomTypeFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        roomType={editing}
        onSaved={load}
      />
    </div>
  );
}