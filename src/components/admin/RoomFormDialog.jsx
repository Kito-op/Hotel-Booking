import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { roomStatuses } from "@/components/admin/StatusBadge";
import { toast } from "sonner";

const emptyForm = {
  room_number: "",
  room_type_id: "",
  floor: "1",
  status: "available",
  notes: "",
};

export default function RoomFormDialog({ open, onOpenChange, room, roomTypes, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      room
        ? {
            room_number: room.room_number ?? "",
            room_type_id: room.room_type_id ?? "",
            floor: String(room.floor ?? 1),
            status: room.status ?? "available",
            notes: room.notes ?? "",
          }
        : emptyForm,
    );
  }, [open, room]);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSave = async () => {
    if (!form.room_number.trim() || !form.room_type_id) {
      toast.error("Өрөөний дугаар, төрлөө бөглөнө үү");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        room_number: form.room_number.trim(),
        room_type_id: form.room_type_id,
        floor: Number(form.floor) || 1,
        status: form.status,
        notes: form.notes,
      };
      if (room?.id) await base44.entities.Room.update(room.id, payload);
      else await base44.entities.Room.create(payload);
      toast.success(room?.id ? "Өрөө шинэчлэгдлээ" : "Өрөө нэмэгдлээ");
      onSaved();
      onOpenChange(false);
    } catch (error) {
      toast.error(error?.message || "Хадгалахад алдаа гарлаа");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{room?.id ? "Өрөө засах" : "Өрөө нэмэх"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="room_number">Дугаар</Label>
              <Input
                id="room_number"
                value={form.room_number}
                onChange={update("room_number")}
                className="mt-1.5"
                placeholder="201"
              />
            </div>
            <div>
              <Label htmlFor="floor">Давхар</Label>
              <Input
                id="floor"
                type="number"
                min="0"
                value={form.floor}
                onChange={update("floor")}
                className="mt-1.5"
              />
            </div>
          </div>

          <div>
            <Label>Өрөөний төрөл</Label>
            <Select
              value={form.room_type_id}
              onValueChange={(value) => setForm((prev) => ({ ...prev, room_type_id: value }))}
            >
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Сонгох" />
              </SelectTrigger>
              <SelectContent>
                {roomTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Төлөв</Label>
            <Select
              value={form.status}
              onValueChange={(value) => setForm((prev) => ({ ...prev, status: value }))}
            >
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roomStatuses.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="room_notes">Тэмдэглэл</Label>
            <Textarea
              id="room_notes"
              rows={2}
              value={form.notes}
              onChange={update("notes")}
              className="mt-1.5"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Болих
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Хадгалж байна…" : "Хадгалах"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}