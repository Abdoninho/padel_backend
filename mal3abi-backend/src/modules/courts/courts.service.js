import {
  createCourt,
  getCourtById,
  listCourts,
  countCourts,
  updateCourt,
  softDeleteCourt,
} from "../../repos/courts.repo.js";

function timeToMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function assertValidHours(openTime, closeTime) {
  if (timeToMinutes(closeTime) <= timeToMinutes(openTime)) {
    const err = new Error("closeTime must be after openTime");
    err.statusCode = 400;
    throw err;
  }
}

function buildSlots(openTime, closeTime, slotMinutes) {
  const start = timeToMinutes(openTime);
  const end = timeToMinutes(closeTime);
  const slots = [];

  const fmt = (mins) => {
    const hh = String(Math.floor(mins / 60)).padStart(2, "0");
    const mm = String(mins % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  for (let s = start; s + slotMinutes <= end; s += slotMinutes) {
    slots.push({ start: fmt(s), end: fmt(s + slotMinutes), available: true }); // stub
  }
  return slots;
}

function assertOwnershipOrAdmin(court, currentUser) {
  if (currentUser.role === "admin") return;
  if (court.managerId !== currentUser.id) {
    const err = new Error("Forbidden");
    err.statusCode = 403;
    throw err;
  }
}

// ---------------- Dashboard (admin/manager) ----------------

export async function createCourtService(payload, currentUser) {
  assertValidHours(payload.openTime, payload.closeTime);

  const managerId =
    currentUser.role === "manager"
      ? currentUser.id
      : (payload.managerId || currentUser.id);

  // manager cannot set managerId
  const safePayload = { ...payload };
  if (currentUser.role === "manager") delete safePayload.managerId;

  return createCourt({ ...safePayload, managerId });
}

export async function getCourtByIdService(id, currentUser) {
  const court = await getCourtById(id);
  if (!court) {
    const err = new Error("Court not found");
    err.statusCode = 404;
    throw err;
  }

  assertOwnershipOrAdmin(court, currentUser);
  return court;
}

export async function listCourtsService(query, currentUser) {
  const {
    page,
    limit,
    date,
    slotMinutes,
    onlyAvailable,
    managerId,
    ...filters
  } = query;

  const skip = (page - 1) * limit;

  const effectiveManagerId =
    currentUser.role === "manager" ? currentUser.id : managerId;

  const [items, total] = await Promise.all([
    listCourts({ skip, take: limit, ...filters, managerId: effectiveManagerId }),
    countCourts({ ...filters, managerId: effectiveManagerId }),
  ]);

  let enriched = items;

  // availability stub (optional)
  if (date) {
    enriched = items
      .map((c) => {
        const slots = buildSlots(c.openTime, c.closeTime, slotMinutes);
        const hasAvailability = slots.some((s) => s.available);
        return {
          ...c,
          availability: {
            date,
            slotMinutes,
            hasAvailability,
            availableSlots: slots.filter((s) => s.available).length,
          },
        };
      })
      .filter((c) => (onlyAvailable ? c.availability.hasAvailability : true));
  }

  return {
    items: enriched,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function updateCourtService(id, payload, currentUser) {
  const existing = await getCourtById(id);
  if (!existing) {
    const err = new Error("Court not found");
    err.statusCode = 404;
    throw err;
  }

  assertOwnershipOrAdmin(existing, currentUser);

  const openTime = payload.openTime ?? existing.openTime;
  const closeTime = payload.closeTime ?? existing.closeTime;
  assertValidHours(openTime, closeTime);

  const safePayload = { ...payload };

  // manager cannot change ownership
  if (currentUser.role === "manager") {
    delete safePayload.managerId;
  }

  return updateCourt(id, safePayload);
}

export async function deleteCourtService(id, currentUser) {
  const existing = await getCourtById(id);
  if (!existing) {
    const err = new Error("Court not found");
    err.statusCode = 404;
    throw err;
  }

  assertOwnershipOrAdmin(existing, currentUser);
  return softDeleteCourt(id);
}

export async function getCourtAvailabilityService(courtId, { date, slotMinutes }, currentUser) {
  const court = await getCourtByIdService(courtId, currentUser);
  const slots = buildSlots(court.openTime, court.closeTime, slotMinutes);

  return {
    courtId,
    date,
    slotMinutes,
    slots,
    note: "Availability is a stub until Booking model is implemented.",
  };
}

// ---------------- Public (player/guest) active only ----------------

export async function listPublicCourtsService(query) {
  const { page, limit, date, slotMinutes, onlyAvailable, ...filters } = query;

  const skip = (page - 1) * limit;

  const forced = { ...filters, status: "active" };

  const [items, total] = await Promise.all([
    listCourts({ skip, take: limit, ...forced }),
    countCourts(forced),
  ]);

  let enriched = items;

  if (date) {
    enriched = items
      .map((c) => {
        const slots = buildSlots(c.openTime, c.closeTime, slotMinutes);
        const hasAvailability = slots.some((s) => s.available);
        return {
          ...c,
          availability: {
            date,
            slotMinutes,
            hasAvailability,
            availableSlots: slots.filter((s) => s.available).length,
          },
        };
      })
      .filter((c) => (onlyAvailable ? c.availability.hasAvailability : true));
  }

  return {
    items: enriched,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function getPublicCourtByIdService(id) {
  const court = await getCourtById(id);
  if (!court || court.status !== "active") {
    const err = new Error("Court not found");
    err.statusCode = 404;
    throw err;
  }
  return court;
}

export async function getPublicCourtAvailabilityService(courtId, { date, slotMinutes }) {
  const court = await getPublicCourtByIdService(courtId);
  const slots = buildSlots(court.openTime, court.closeTime, slotMinutes);

  return {
    courtId,
    date,
    slotMinutes,
    slots,
    note: "Availability is a stub until Booking model is implemented.",
  };
}
