import express from "express";
const router = express.Router();

import { requireAuth } from "../../middleware/requireAuth.js";
import { requireRole } from "../../middleware/requireRole.js";

import {
  createCourt,
  getCourt,
  listCourts,
  updateCourt,
  deleteCourt,
  getAvailability,

  listPublicCourts,
  getPublicCourt,
  getPublicAvailability,
} from "./courts.controller.js";

import {
  createCourtSchema,
  updateCourtSchema,
  listCourtsSchema,
  availabilitySchema,
} from "./courts.validation.js";

function validate(schema, property = "body") {
  return (req, res, next) => {
    const { value, error } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const err = new Error(error.details.map((d) => d.message).join(", "));
      err.statusCode = 400;
      return next(err);
    }

    // ✅ ماينفعش نعمل req.query = value
    if (property === "query") {
      req.validatedQuery = value;
    } else {
      req[property] = value;
    }

    next();
  };
}


// ✅ Public (player/guest) - active only
router.get("/public", validate(listCourtsSchema, "query"), listPublicCourts);
router.get("/public/:courtId", getPublicCourt);
router.get(
  "/public/:courtId/availability",
  validate(availabilitySchema, "query"),
  getPublicAvailability
);

// ✅ Dashboard (admin/manager)
router.get("/", requireAuth, requireRole("admin", "manager"), validate(listCourtsSchema, "query"), listCourts);
router.get("/:courtId", requireAuth, requireRole("admin", "manager"), getCourt);
router.get("/:courtId/availability", requireAuth, requireRole("admin", "manager"), validate(availabilitySchema, "query"), getAvailability);

router.post("/", requireAuth, requireRole("admin", "manager"), validate(createCourtSchema), createCourt);
router.put("/:courtId", requireAuth, requireRole("admin", "manager"), validate(updateCourtSchema), updateCourt);
router.delete("/:courtId", requireAuth, requireRole("admin", "manager"), deleteCourt);

export default router;
