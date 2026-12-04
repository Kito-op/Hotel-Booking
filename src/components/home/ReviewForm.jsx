import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { submitReview } from "@/lib/server-fns";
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
import { CheckCircle2, Star } from "lucide-react";

export default function ReviewForm({ roomTypes = [] }) {
  const submit = useServerFn(submitReview);
  const [form, setForm] = useState({
    name: "",
    country: "",
    rating: 5,
    roomType: "none",
    comment: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.comment.trim().length < 10) {
      setError("Сэтгэгдлээ дор хаяж 10 тэмдэгтээр бичнэ үү.");
      return;
    }
    setBusy(true);
    try {
      await submit({
        data: {
          guestName: form.name.trim(),
          guestCountry: form.country.trim() || undefined,
          rating: Number(form.rating),
          comment: form.comment.trim(),
          roomTypeName: form.roomType === "none" ? undefined : form.roomType,
        },
      });
      setSent(true);
    } catch (err) {
      setError(err?.message || "Сэтгэгдэл илгээхэд алдаа гарлаа.");
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="mt-14 rounded-2xl bg-card p-8 text-center ring-1 ring-border/70 md:p-12">
        <CheckCircle2 className="mx-auto h-8 w-8 text-primary" strokeWidth={1.5} />
        <h3 className="mt-4 text-2xl">Сэтгэгдэл тань хүлээж авагдлаа</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Баярлалаа. Удирдлага хянасны дараа таны сэтгэгдэл нүүр хуудсанд нийтлэгдэнэ.
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setSent(false);
            setForm({ name: "", country: "", rating: 5, roomType: "none", comment: "" });
          }}
        >
          Дахин сэтгэгдэл бичих
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-14 grid gap-8 rounded-2xl bg-card p-6 ring-1 ring-border/70 md:grid-cols-[260px_minmax(0,1fr)] md:p-8">
      <div>
        <p className="eyebrow">Сэтгэгдэл үлдээх</p>
        <h3 className="mt-3 text-2xl leading-snug">Та ч гэсэн сэтгэгдлээ бичээрэй</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Хоноглосон өрөө, үйлчилгээний тухай сэтгэгдлээ хуваалцаарай. Удирдлага
          хянасны дараа нүүр хуудсанд нийтлэгдэнэ.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="review-name">Нэр</Label>
            <Input
              id="review-name"
              value={form.name}
              onChange={update("name")}
              className="mt-1.5"
              placeholder="Батбаяр Д."
              minLength={2}
              maxLength={60}
              required
            />
          </div>
          <div>
            <Label htmlFor="review-country">Хаанаас (сонголтоор)</Label>
            <Input
              id="review-country"
              value={form.country}
              onChange={update("country")}
              className="mt-1.5"
              placeholder="Улаанбаатар"
              maxLength={60}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="review-room">Хоноглосон өрөө (сонголтоор)</Label>
            <Select
              value={form.roomType}
              onValueChange={(value) => setForm((prev) => ({ ...prev, roomType: value }))}
            >
              <SelectTrigger id="review-room" className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Сонгохгүй</SelectItem>
                {roomTypes.map((roomType) => (
                  <SelectItem key={roomType.id} value={roomType.name}>
                    {roomType.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <span className="text-sm font-medium leading-none">Үнэлгээ</span>
            <div className="mt-2 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, rating: value }))}
                  aria-label={`${value} од`}
                  aria-pressed={form.rating === value}
                  className="p-0.5 text-primary transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-5 w-5 ${value <= form.rating ? "fill-current" : "opacity-25"}`}
                    strokeWidth={1.5}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Label htmlFor="review-comment">Сэтгэгдэл</Label>
          <Textarea
            id="review-comment"
            value={form.comment}
            onChange={update("comment")}
            className="mt-1.5"
            rows={4}
            minLength={10}
            maxLength={700}
            placeholder="Өрөө, үйлчилгээ, байршлын талаар…"
            required
          />
        </div>

        {error && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
        )}

        <Button type="submit" disabled={busy} className="h-11 w-full sm:w-auto sm:px-8">
          {busy ? "Илгээж байна…" : "Сэтгэгдэл илгээх"}
        </Button>
      </form>
    </div>
  );
}