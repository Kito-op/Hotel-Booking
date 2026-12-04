import { createFileRoute, Link } from "@tanstack/react-router";
import { getRoomType } from "@/lib/server-fns";
import PageShell from "@/components/site/PageShell";
import BookingForm from "@/components/booking/BookingForm";

export const Route = createFileRoute("/_authed/book")({
  validateSearch: (search) => ({
    type: typeof search.type === "string" ? search.type : undefined,
    checkIn: typeof search.checkIn === "string" ? search.checkIn : undefined,
    checkOut: typeof search.checkOut === "string" ? search.checkOut : undefined,
    guests: search.guests ? Number(search.guests) : undefined,
  }),
  loaderDeps: ({ search }) => ({ type: search.type }),
  loader: async ({ deps }) => ({
    roomType: deps.type ? await getRoomType({ data: { id: deps.type } }) : null,
  }),
  component: BookPage,
  head: () => ({ meta: [{ title: "Захиалга — Алтай Номад" }] }),
});

function BookPage() {
  const { roomType } = Route.useLoaderData();
  const search = Route.useSearch();

  return (
    <PageShell>
      <div className="container-page max-w-2xl py-14 md:py-20">
        <p className="eyebrow">Захиалга</p>
        <h1 className="mt-3 text-4xl leading-tight">Өрөөгөө захиалах</h1>

        {!roomType ? (
          <div className="mt-8 rounded-2xl bg-card p-8 ring-1 ring-border/70">
            <p className="text-sm text-muted-foreground">
              Өрөө сонгоогүй байна. Эхлээд өрөөний төрлөө сонгоно уу.
            </p>
            <Link
              to="/rooms"
              className="mt-5 inline-flex h-10 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
            >
              Өрөө үзэх
            </Link>
          </div>
        ) : (
          <div className="mt-8">
            <BookingForm
              roomType={roomType}
              initialCheckIn={search.checkIn}
              initialCheckOut={search.checkOut}
              initialGuests={search.guests}
            />
          </div>
        )}
      </div>
    </PageShell>
  );
}