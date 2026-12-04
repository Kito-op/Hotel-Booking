import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { listRoomTypes } from "@/lib/server-fns";
import RoomTypeCard from "@/components/rooms/RoomTypeCard";

export const Route = createFileRoute("/_site/rooms/")({
  validateSearch: (search) => ({
    guests: search.guests ? Number(search.guests) : undefined,
  }),
  loaderDeps: ({ search }) => ({ guests: search.guests }),
  loader: ({ deps }) => listRoomTypes({ data: { guests: deps.guests } }),
  head: () => ({
    meta: [
      { title: "Өрөөнүүд — Алтай Номад" },
      {
        name: "description",
        content: "Алтай Номад зочид буудлын өрөөний төрлүүд, үнэ, багтаамж.",
      },
    ],
  }),
  component: RoomsPage,
});

const guestOptions = [1, 2, 3, 4];

function RoomsPage() {
  const roomTypes = Route.useLoaderData();
  const { guests } = Route.useSearch();
  const navigate = useNavigate();

  return (
    <div className="container-page py-14 md:py-20">
      <div className="flex flex-col gap-8 border-b border-border/70 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Өрөөнүүд</p>
          <h1 className="mt-3 text-4xl leading-tight md:text-5xl">Бүх өрөө</h1>
          <p className="mt-3 max-w-lg text-sm text-muted-foreground">
            Хүний тоогоо сонгоод, танд тохирох өрөөг үзээрэй. Үнэ нь нэг шөнийн
            үндсэн үнэ, өглөөний цай багтсан.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Хүн</span>
          {guestOptions.map((count) => {
            const active = (guests ?? 0) === count;
            return (
              <button
                key={count}
                onClick={() =>
                  navigate({
                    to: "/rooms",
                    search: { guests: active ? undefined : count },
                  })
                }
                className={`h-9 w-9 rounded-full border text-sm transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-foreground/70 hover:border-primary hover:text-primary"
                }`}
              >
                {count}
              </button>
            );
          })}
          {(guests ?? 0) > 0 && (
            <button
              onClick={() => navigate({ to: "/rooms", search: { guests: undefined } })}
              className="ml-2 text-xs text-muted-foreground underline underline-offset-4"
            >
              Цэвэрлэх
            </button>
          )}
        </div>
      </div>

      {roomTypes.length === 0 ? (
        <p className="mt-16 text-center text-sm text-muted-foreground">
          Энэ шүүлтэд тохирох өрөө байхгүй байна.
        </p>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {roomTypes.map((roomType) => (
            <RoomTypeCard key={roomType.id} roomType={roomType} />
          ))}
        </div>
      )}
    </div>
  );
}