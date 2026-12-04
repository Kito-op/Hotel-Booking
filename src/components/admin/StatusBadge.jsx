export const bookingStatuses = [
  { value: "pending", label: "Хүлээгдэж буй", className: "bg-amber-50 text-amber-800 ring-amber-200" },
  { value: "confirmed", label: "Баталгаажсан", className: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  { value: "checked_in", label: "Ирсэн", className: "bg-sky-50 text-sky-800 ring-sky-200" },
  { value: "checked_out", label: "Гарсан", className: "bg-stone-100 text-stone-700 ring-stone-200" },
  { value: "cancelled", label: "Цуцлагдсан", className: "bg-rose-50 text-rose-700 ring-rose-200" },
];

export const roomStatuses = [
  { value: "available", label: "Сул", className: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  { value: "occupied", label: "Дүүрэн", className: "bg-amber-50 text-amber-800 ring-amber-200" },
  { value: "maintenance", label: "Засвартай", className: "bg-stone-100 text-stone-700 ring-stone-200" },
];

const fallback = { label: "Тодорхойгүй", className: "bg-stone-100 text-stone-700 ring-stone-200" };

export default function StatusBadge({ status, kind = "booking" }) {
  const list = kind === "room" ? roomStatuses : bookingStatuses;
  const meta = list.find((item) => item.value === status) ?? fallback;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}