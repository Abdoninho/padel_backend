import {
  createCourtService,
  getCourtByIdService,
  listCourtsService,
  updateCourtService,
  deleteCourtService,
  getCourtAvailabilityService,

  listPublicCourtsService,
  getPublicCourtByIdService,
  getPublicCourtAvailabilityService,
} from "./courts.service.js";

// -------- Dashboard (admin/manager) --------
export async function createCourt(req, res, next) {
  try {
    const court = await createCourtService(req.body, req.user);
    return res.status(201).json({ court });
  } catch (e) {
    next(e);
  }
}

export async function getCourt(req, res, next) {
  try {
    const court = await getCourtByIdService(req.params.courtId, req.user);
    return res.json({ court });
  } catch (e) {
    next(e);
  }
}

export async function listCourts(req, res, next) {
  try {
    const result = await listCourtsService(req.validatedQuery ?? req.query, req.user);
    return res.json(result);
  } catch (e) {
    next(e);
  }
}


export async function updateCourt(req, res, next) {
  try {
    const court = await updateCourtService(req.params.courtId, req.body, req.user);
    return res.json({ court });
  } catch (e) {
    next(e);
  }
}

export async function deleteCourt(req, res, next) {
  try {
    await deleteCourtService(req.params.courtId, req.user);
    return res.status(204).send();
  } catch (e) {
    next(e);
  }
}

export async function getAvailability(req, res, next) {
  try {
    const result = await getCourtAvailabilityService(
      req.params.courtId,
      req.validatedQuery ?? req.query,
      req.user
    );
    return res.json(result);
  } catch (e) {
    next(e);
  }
}


// -------- Public (player/guest) active only --------
export async function listPublicCourts(req, res, next) {
  try {
    const result = await listPublicCourtsService(req.query);
    return res.json(result);
  } catch (e) {
    next(e);
  }
}

export async function getPublicCourt(req, res, next) {
  try {
    const court = await getPublicCourtByIdService(req.params.courtId);
    return res.json({ court });
  } catch (e) {
    next(e);
  }
}

export async function getPublicAvailability(req, res, next) {
  try {
    const result = await getPublicCourtAvailabilityService(req.params.courtId, req.query);
    return res.json(result);
  } catch (e) {
    next(e);
  }
}
