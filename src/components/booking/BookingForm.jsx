import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createBooking } from "@/lib/server-fns";
import { nightsBetween, todayIso } from "@/lib/format";
import { useCurrency } from "@/lib/CurrencyContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/AuthContext";
import { CheckCircle2 } from "lucide-react";

export default function BookingForm({ roomType, initialCheckIn, initialCheckOut, initialGuests }) {
  const create = useServerFn(createBooking);
  const { convert } = useCurrency();
  const { user } = useAuth();
  const capacity = Math.max(1, Math.min(10, Number(roomType.capacity) || 1));

  const [form, setForm] = useState({
    checkIn: initialCheckIn || todayIso(),
    checkOut: initialCheckOut || "",
    guests: String(Math.min(Number(initialGuests) || 1, capacity)),
    guestName: user?.full_name || "",
    guestPhone: "",
    note: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const nights = nightsBetween(form.checkIn, form.checkOut);
  const total = nights * Number(roomType.base_price || 0);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (nights < 1) {
      setError("Гарах өдөр ирэх өдрөөс хойш байх ёстой.");
      return;
    }
    setSubmitting(true);
    try {
      const booking = await create({
        data: {
          roomTypeId: roomType.id,
          checkIn: form.checkIn,
          checkOut: form.checkOut,
          guests: Number(form.guests),
          guestName: form.guestName,
          guestPhone: form.guestPhone,
          note: form.note || undefined,
        },
      });
      setResult(booking);
    } catch (err) {
      setError(err?.message || "Захиалга үүсгэхэд алдаа гарлаа.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="rounded-2xl bg-card p-8 ring-1 ring-border/70">
        <CheckCircle2 className="h-8 w-8 text-primary" strokeWidth={1.5} />
        <h2 className="mt-5 text-2xl">Захиалга бүртгэгдлээ</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Бид тантай утсаар холбогдож баталгаажуулна. Захиалгын кодоо хадгална уу.
        </p>

        <dl className="mt-6 space-y-3 border-t border-border/70 pt-6 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Захиалгын код</dt>
            <dd className="text-right">
              <span className="font-medium tracking-wide">{result.booking_code}</span>
              <span className="block text-[11px] text-muted-foreground">AN-XXXXX хэлбэртэй</span>
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Өрөө</dt>
            <dd>
              {result.room_type_name} · {result.room_number}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Огноо</dt>
            <dd>
              {result.check_in} → {result.check_out}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Нийт үнэ</dt>
            <dd className="font-medium">{convert(result.total_price)}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/my-bookings">Захиалгаа харах</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/rooms">Өрөө үзэх</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-card p-6 ring-1 ring-border/70 md:p-8">
      <h2 className="text-2xl">Захиалга өгөх</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {roomType.name} · {convert(roomType.base_price)} / шөнө
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="checkIn">Ирэх өдөр</Label>
          <Input
            id="checkIn"
            type="date"
            min={todayIso()}
            value={form.checkIn}
            onChange={update("checkIn")}
            className="mt-1.5"
            required
          />
        </div>
        <div>
          <Label htmlFor="checkOut">Гарах өдөр</Label>
          <Input
            id="checkOut"
            type="date"
            min={form.checkIn || todayIso()}
            value={form.checkOut}
            onChange={update("checkOut")}
            className="mt-1.5"
            required
          />
        </div>
      </div>

      <div className="mt-4">
        <Label htmlFor="guests">Хүний тоо</Label>
        <Select
          value={form.guests}
          onValueChange={(value) => setForm((prev) => ({ ...prev, guests: value }))}
        >
          <SelectTrigger id="guests" className="mt-1.5">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: capacity }, (_, index) => index + 1).map((count) => (
              <SelectItem key={count} value={String(count)}>
                {count} хүн
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="guestName">Зочны нэр</Label>
          <Input
            id="guestName"
            value={form.guestName}
            onChange={update("guestName")}
            className="mt-1.5"
            required
            minLength={2}
          />
        </div>
        <div>
          <Label htmlFor="guestPhone">Утасны дугаар</Label>
          <Input
            id="guestPhone"
            value={form.guestPhone}
            onChange={update("guestPhone")}
            placeholder="+976 …"
            className="mt-1.5"
            required
            minLength={6}
          />
        </div>
      </div>

      <div className="mt-4">
        <Label htmlFor="note">Тэмдэглэл (сонголтоор)</Label>
        <Textarea
          id="note"
          value={form.note}
          onChange={update("note")}
          rows={3}
          className="mt-1.5"
          placeholder="Ирэх цаг, нэмэлт хүсэлт…"
        />
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-5 text-sm">
        <span className="text-muted-foreground">
          {nights > 0 ? `${nights} шөнө` : "Огноогоо сонгоно уу"}
        </span>
        <span className="text-lg font-medium">{convert(total)}</span>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      <Button type="submit" disabled={submitting} className="mt-5 h-11 w-full">
        {submitting ? "Бүртгэж байна…" : "Захиалгыг баталгаажуулах"}
      </Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Төлбөрийг ирэхдээ тушаана. Цуцлах боломжтой.
      </p>
    </form>
  );
}