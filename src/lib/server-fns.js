// ============================================================
// Файл: src/lib/server-fns.js
// Зорилго: Сервер талын функцууд — өрөө жагсаах, захиалга
// үүсгэх/цуцлах, сэтгэгдэл хадгалах, валютын ханш татах.
// Эдгээр нь өгөгдлийн сан руу зөвхөн серверээс хандана.
// ============================================================
import { createServerFn } from "@tanstack/react-start"; // сервер функц үүсгэгч
import { z } from "zod"; // оролтын шалгалт
import { requireUser } from "@/lib/auth-middleware"; // нэвтэрсэн эсэхийг шалгах

// Серверийн цагийг буцаах туслах функц
export const getServerInfo = createServerFn({ method: "GET" }).handler(async () => ({
  renderedAt: new Date().toISOString(),
}));

// Огноо YYYY-MM-DD хэлбэртэй эсэхийг шалгана
const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Огноо буруу");

// Идэвхтэй (өрөө эзэлж буй) захиалгын төлвүүд
const ACTIVE_STATUSES = ["pending", "confirmed", "checked_in"];

// Идэвхтэй өрөөний төрлүүдийн жагсаалт (хүний тоогоор шүүж болно)
export const listRoomTypes = createServerFn({ method: "GET" })
  .validator(z.object({ guests: z.coerce.number().int().min(1).max(12).optional() }).optional())
  .handler(async ({ data, context }) => {
    const page = await context
      .getBase44() // дуудагчийн эрхээр
      .entities.RoomType.filter({}, { sort: "base_price", limit: 50 });
    const guests = data?.guests ?? 0;
    return page.items
      .filter((type) => type.is_active !== false) // хаалттайг орхино
      .filter((type) => !guests || Number(type.capacity ?? 0) >= guests); // багтаамжаар шүүнэ
  });

// Нэг өрөөний төрлийг id-аар авах (байхгүй бол null)
export const getRoomType = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    try {
      return await context.getBase44().entities.RoomType.get(data.id);
    } catch (error) {
      if (error?.status === 404) return null; // олдоогүй
      throw error;
    }
  });

// Шинэ захиалга үүсгэх: сул өрөө сонгож, үнийг сервер дээр бодно
export const createBooking = createServerFn({ method: "POST" })
  .middleware([requireUser]) // зөвхөн нэвтэрсэн хэрэглэгч
  .validator(
    z.object({
      roomTypeId: z.string().min(1), // өрөөний төрөл
      checkIn: dateString, // ирэх өдөр
      checkOut: dateString, // гарах өдөр
      guests: z.coerce.number().int().min(1).max(10), // хүний тоо
      guestName: z.string().trim().min(2).max(80), // зочны нэр
      guestPhone: z.string().trim().min(6).max(30), // утас
      note: z.string().trim().max(500).optional(), // нэмэлт тэмдэглэл
    }),
  )
  .handler(async ({ data, context }) => {
    const admin = context.getBase44().asServiceRole; // эрх нэмэгдсэн клиент

    // Хэдэн шөнө болохыг тооцно
    const nights = Math.round(
      (Date.parse(`${data.checkOut}T00:00:00Z`) - Date.parse(`${data.checkIn}T00:00:00Z`)) / 86400000,
    );
    if (!Number.isFinite(nights) || nights < 1) {
      throw new Error("Гарах өдөр ирэх өдрөөс хойш байх ёстой.");
    }
    if (nights > 30) {
      throw new Error("Нэг захиалга 30 хоногоос хэтрэхгүй байна.");
    }

    // Сонгосон төрөл байгаа, нээлттэй эсэхийг шалгана
    let roomType = null;
    try {
      roomType = await admin.entities.RoomType.get(data.roomTypeId);
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
    if (!roomType || roomType.is_active === false) {
      throw new Error("Сонгосон өрөө олдсонгүй.");
    }
    if (data.guests > Number(roomType.capacity ?? 1)) {
      throw new Error(`Энэ өрөө ${roomType.capacity} хүртэл хүн хүлээж авна.`);
    }

    // Тухайн төрлийн засварт ороогүй өрөөнүүд
    const roomsPage = await admin.entities.Room.filter(
      { room_type_id: roomType.id, status: { $ne: "maintenance" } },
      { limit: 200 },
    );
    const rooms = roomsPage.items ?? [];
    if (!rooms.length) {
      throw new Error("Энэ төрлийн өрөө одоогоор захиалгад нээлттэй биш байна.");
    }

    // Сонгосон өдрүүдэд давхцаж буй захиалгууд
    const overlaps = await admin.entities.Booking.filter(
      {
        room_type_id: roomType.id,
        status: { $in: ACTIVE_STATUSES },
        check_in: { $lt: data.checkOut },
        check_out: { $gt: data.checkIn },
      },
      { limit: 500 },
    );
    const taken = new Set((overlaps.items ?? []).map((item) => item.room_id).filter(Boolean));
    const room = rooms.find((item) => !taken.has(item.id)); // эхний сул өрөө
    if (!room) {
      throw new Error("Сонгосон өдрүүдэд сул өрөө байхгүй байна. Өөр өдөр эсвэл өөр төрөл сонгоно уу.");
    }

    // Шинэ захиалгыг хадгална (код: AN-XXXXX)
    const booking = await context.getBase44().entities.Booking.create({
      booking_code: `AN-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      room_type_id: roomType.id,
      room_type_name: roomType.name,
      room_id: room.id,
      room_number: room.room_number,
      guest_name: data.guestName,
      guest_email: context.user.email,
      guest_phone: data.guestPhone,
      guests_count: data.guests,
      check_in: data.checkIn,
      check_out: data.checkOut,
      nights,
      total_price: nights * Number(roomType.base_price ?? 0), // үнэ серверт бодогдоно
      status: "pending", // эхлээд хүлээгдэж буй
      note: data.note ?? "",
    });

    return booking;
  });

// Захиалга цуцлах (эзэмшигч эсвэл админ)
export const cancelBooking = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ bookingId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const admin = context.getBase44().asServiceRole;

    let booking = null;
    try {
      booking = await admin.entities.Booking.get(data.bookingId);
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
    if (!booking) throw new Error("Захиалга олдсонгүй.");

    // Зөвхөн эзэмшигч эсвэл админ цуцалж чадна
    const isOwner = booking.created_by_id === context.user.id;
    if (!isOwner && context.user.role !== "admin") {
      throw new Error("Энэ захиалгыг өөрчлөх эрх байхгүй.");
    }
    // Ирсэн/гарсан/цуцлагдсан захиалгыг цуцлахгүй
    if (["checked_in", "checked_out", "cancelled"].includes(booking.status)) {
      throw new Error("Энэ төлөвтэй захиалгыг цуцлах боломжгүй.");
    }

    return admin.entities.Booking.update(data.bookingId, { status: "cancelled" });
  });

// Нийтлэгдсэн сэтгэгдлүүдийг татах
export const listReviews = createServerFn({ method: "GET" })
  .validator(
    z.object({ limit: z.coerce.number().int().min(1).max(12).optional() }).optional(),
  )
  .handler(async ({ data, context }) => {
    const page = await context.getBase44().entities.Review.filter(
      { is_published: true }, // зөвхөн нийтлэгдсэн
      { sort: "-created_date", limit: data?.limit ?? 6 },
    );
    return page.items ?? [];
  });

// Зочны үлдээсэн сэтгэгдэл эхлээд нийтлэгдэхгүй (админ зөвшөөрнө)
export const submitReview = createServerFn({ method: "POST" })
  .validator(
    z.object({
      guestName: z.string().trim().min(2).max(60),
      guestCountry: z.string().trim().max(60).optional(),
      rating: z.coerce.number().int().min(1).max(5),
      comment: z.string().trim().min(10).max(700),
      roomTypeName: z.string().trim().max(80).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const review = await context
      .getBase44()
      .asServiceRole.entities.Review.create({
        guest_name: data.guestName,
        guest_country: data.guestCountry ?? "",
        rating: data.rating,
        comment: data.comment,
        room_type_name: data.roomTypeName ?? "",
        is_published: false, // админ нийтэлнэ
      });
    return { id: review.id };
  });

// Валютын ханш: 1 MNT = x <валют>. Сүлжээ унавал нөөц утга ашиглана.
const FALLBACK_RATES = {
  MNT: 1,
  USD: 0.00028,
  EUR: 0.00026,
  CNY: 0.002,
  KRW: 0.39,
  JPY: 0.043,
};

export const getExchangeRates = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/MNT", {
      headers: { accept: "application/json" },
    });
    if (!response.ok) throw new Error("rate lookup failed");
    const json = await response.json();
    const live = json?.rates ?? {};
    const rates = { MNT: 1 };
    // Зөвхөн дэмжигдэх валютуудыг авна
    for (const code of ["USD", "EUR", "CNY", "KRW", "JPY"]) {
      const value = Number(live[code]);
      if (Number.isFinite(value) && value > 0) rates[code] = value;
    }
    if (!rates.USD) throw new Error("no rates");
    return { rates, updatedAt: json?.time_last_update_utc ?? null, live: true };
  } catch {
    return { rates: FALLBACK_RATES, updatedAt: null, live: false }; // нөөц ханш
  }
});