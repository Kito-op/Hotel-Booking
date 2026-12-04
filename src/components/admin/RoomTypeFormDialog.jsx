import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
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
import { toast } from "sonner";

const emptyForm = {
  name: "",
  description: "",
  base_price: "",
  capacity: "2",
  bed_type: "",
  size_sqm: "",
  image_url: "",
  amenities: "",
  is_active: true,
};

export default function RoomTypeFormDialog({ open, onOpenChange, roomType, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      roomType
        ? {
            name: roomType.name ?? "",
            description: roomType.description ?? "",
            base_price: String(roomType.base_price ?? ""),
            capacity: String(roomType.capacity ?? 2),
            bed_type: roomType.bed_type ?? "",
            size_sqm: String(roomType.size_sqm ?? ""),
            image_url: roomType.image_url ?? "",
            amenities: (roomType.amenities ?? []).join(", "),
            is_active: roomType.is_active !== false,
          }
        : emptyForm,
    );
  }, [open, roomType]);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setForm((prev) => ({ ...prev, image_url: file_url }));
    } catch (error) {
      toast.error("Зураг хуулж чадсангүй");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.base_price) {
      toast.error("Нэр, үнээ бөглөнө үү");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description,
        base_price: Number(form.base_price) || 0,
        capacity: Number(form.capacity) || 1,
        bed_type: form.bed_type,
        size_sqm: Number(form.size_sqm) || 0,
        image_url: form.image_url,
        amenities: form.amenities
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        is_active: form.is_active,
      };
      if (roomType?.id) await base44.entities.RoomType.update(roomType.id, payload);
      else await base44.entities.RoomType.create(payload);
      toast.success(roomType?.id ? "Төрөл шинэчлэгдлээ" : "Төрөл нэмэгдлээ");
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{roomType?.id ? "Төрөл засах" : "Өрөөний төрөл нэмэх"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="type_name">Нэр</Label>
            <Input id="type_name" value={form.name} onChange={update("name")} className="mt-1.5" />
          </div>

          <div>
            <Label htmlFor="type_description">Тайлбар</Label>
            <Textarea
              id="type_description"
              rows={3}
              value={form.description}
              onChange={update("description")}
              className="mt-1.5"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="type_price">Үнэ / шөнө (₮)</Label>
              <Input
                id="type_price"
                type="number"
                min="0"
                value={form.base_price}
                onChange={update("base_price")}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="type_capacity">Хүний тоо</Label>
              <Input
                id="type_capacity"
                type="number"
                min="1"
                value={form.capacity}
                onChange={update("capacity")}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="type_bed">Орны төрөл</Label>
              <Input
                id="type_bed"
                value={form.bed_type}
                onChange={update("bed_type")}
                className="mt-1.5"
                placeholder="King"
              />
            </div>
            <div>
              <Label htmlFor="type_size">Талбай (м²)</Label>
              <Input
                id="type_size"
                type="number"
                min="0"
                value={form.size_sqm}
                onChange={update("size_sqm")}
                className="mt-1.5"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="type_amenities">Тав тух (таслалаар тусгаарлана)</Label>
            <Input
              id="type_amenities"
              value={form.amenities}
              onChange={update("amenities")}
              className="mt-1.5"
              placeholder="Wi-Fi, Өглөөний цай"
            />
          </div>

          <div>
            <Label htmlFor="type_image">Зураг</Label>
            <div className="mt-1.5 flex items-center gap-3">
              {form.image_url ? (
                <Image
                  src={form.image_url}
                  alt="Өрөөний зураг"
                  className="h-16 w-24 overflow-hidden rounded-lg"
                />
              ) : null}
              <div className="flex-1 space-y-2">
                <Input id="type_image" type="file" accept="image/*" onChange={handleUpload} />
                <Input
                  value={form.image_url}
                  onChange={update("image_url")}
                  placeholder="https://… зургийн холбоос"
                  className="text-xs"
                />
                <p className="text-xs text-muted-foreground">
                  {uploading
                    ? "Хуулж байна…"
                    : "Файл нийтэд нээлттэй хаягаар хадгалагдана — холбоосыг хэн ч нээж болно."}
                </p>
                {form.image_url ? (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, image_url: "" }))}
                    className="text-xs text-primary underline-offset-4 hover:underline"
                  >
                    Зургийг арилгах
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, is_active: event.target.checked }))
              }
              className="h-4 w-4 rounded border-border accent-primary"
            />
            Захиалгад нээлттэй
          </label>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Болих
          </Button>
          <Button onClick={handleSave} disabled={saving || uploading}>
            {saving ? "Хадгалж байна…" : "Хадгалах"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}