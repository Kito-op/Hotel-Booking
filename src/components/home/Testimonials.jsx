import { Star } from "lucide-react";
import ReviewForm from "@/components/home/ReviewForm";

const PANEL_CLASSES = ["review-panel-1", "review-panel-2", "review-panel-3"];

function Stars({ rating }) {
  const value = Math.max(0, Math.min(5, Math.round(Number(rating) || 5)));
  return (
    <span
      className="review-stars inline-flex gap-1 text-primary"
      role="img"
      aria-label={`${value} / 5 үнэлгээ`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={`h-3.5 w-3.5 ${index < value ? "fill-current" : "opacity-25"}`}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

export default function Testimonials({ reviews = [], roomTypes = [] }) {
  return (
    <section className="border-y border-border/70 bg-secondary/30">
      <div className="container-page py-20 md:py-28">
        <header className="text-center">
          <p className="eyebrow">Зочдын сэтгэгдэл</p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl leading-tight md:text-5xl">
            Зочдын хэлсэн үг
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Алтай Номад-д хоноглосон зочдын сэтгэгдэл — өрөө, үйлчилгээ, байршлын тухай.
          </p>
        </header>

        {reviews.length ? (
        <div className="mt-12 flex flex-col gap-4 md:gap-5">
          {reviews.map((review, index) => (
            <article
              key={review.id}
              className={`rounded-2xl p-6 md:p-8 ${PANEL_CLASSES[index % PANEL_CLASSES.length]}`}
            >
              <div className="review-rule grid gap-5 border-t border-border/70 pt-5 md:grid-cols-[64px_minmax(0,1fr)_minmax(0,2fr)] md:items-start md:gap-10">
                <span className="review-muted text-xs tracking-[0.14em]">
                  ({String(index + 1).padStart(2, "0")})
                </span>

                <div>
                  <p className="font-display text-xl leading-snug md:text-2xl">
                    {review.guest_name}
                  </p>
                  <p className="review-muted mt-1 text-xs">
                    {[review.guest_country, review.room_type_name].filter(Boolean).join(" · ")}
                  </p>
                  <div className="mt-3">
                    <Stars rating={review.rating} />
                  </div>
                </div>

                <p className="text-sm leading-relaxed md:text-[15px]">{review.comment}</p>
              </div>
            </article>
          ))}
        </div>
        ) : null}

        <ReviewForm roomTypes={roomTypes} />
      </div>
    </section>
  );
}