//what does this code do? it defines validation schemas for court-related operations using Joi library

import Joi from "joi";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const createCourtSchema = Joi.object({
  nameAr: Joi.string().min(2).max(120).required(),
  nameEn: Joi.string().min(2).max(120).required(),

  sportType: Joi.string().valid("PADEL", "TENNIS", "FOOTBALL").default("PADEL"),

  descriptionAr: Joi.string().max(1000).allow("", null),
  descriptionEn: Joi.string().max(1000).allow("", null),

  cityAr: Joi.string().min(2).max(80).required(),
  cityEn: Joi.string().min(2).max(80).required(),

  addressAr: Joi.string().min(5).max(200).required(),
  addressEn: Joi.string().min(5).max(200).required(),

  detailedAddressAr: Joi.string().max(300).allow("", null),
  detailedAddressEn: Joi.string().max(300).allow("", null),

  lat: Joi.number().min(-90).max(90).allow(null),
  lng: Joi.number().min(-180).max(180).allow(null),

  priceDay: Joi.number().positive().required(),
  priceNight: Joi.number().positive().required(),

  images: Joi.array().items(Joi.string().uri()).default([]),

  status: Joi.string().valid("active", "inactive", "maintenance").default("active"),

  openTime: Joi.string().pattern(timeRegex).required(),
  closeTime: Joi.string().pattern(timeRegex).required(),

  // admin only (manager ignored in service)
  managerId: Joi.string().uuid().optional(),
})
  // bilingual pairs (optional but must come together)
  .and("descriptionAr", "descriptionEn")
  .and("detailedAddressAr", "detailedAddressEn")
  // location pair
  .and("lat", "lng");

export const updateCourtSchema = Joi.object({
  nameAr: Joi.string().min(2).max(120),
  nameEn: Joi.string().min(2).max(120),

  sportType: Joi.string().valid("PADEL", "TENNIS", "FOOTBALL"),

  descriptionAr: Joi.string().max(1000).allow("", null),
  descriptionEn: Joi.string().max(1000).allow("", null),

  cityAr: Joi.string().min(2).max(80),
  cityEn: Joi.string().min(2).max(80),

  addressAr: Joi.string().min(5).max(200),
  addressEn: Joi.string().min(5).max(200),

  detailedAddressAr: Joi.string().max(300).allow("", null),
  detailedAddressEn: Joi.string().max(300).allow("", null),

  lat: Joi.number().min(-90).max(90).allow(null),
  lng: Joi.number().min(-180).max(180).allow(null),

  priceDay: Joi.number().positive(),
  priceNight: Joi.number().positive(),

  images: Joi.array().items(Joi.string().uri()),

  status: Joi.string().valid("active", "inactive", "maintenance"),

  openTime: Joi.string().pattern(timeRegex),
  closeTime: Joi.string().pattern(timeRegex),

  managerId: Joi.string().uuid().optional(), // admin only
})
  .and("descriptionAr", "descriptionEn")
  .and("detailedAddressAr", "detailedAddressEn")
  .and("lat", "lng")
  .min(1);

export const listCourtsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),

  q: Joi.string().min(1).max(120),
  city: Joi.string().min(1).max(80),
  sportType: Joi.string().valid("PADEL", "TENNIS", "FOOTBALL"),
  status: Joi.string().valid("active", "inactive", "maintenance"),

  // price filters (optional)
  minPriceDay: Joi.number().min(0),
  maxPriceDay: Joi.number().min(0),
  minPriceNight: Joi.number().min(0),
  maxPriceNight: Joi.number().min(0),

  // admin filter
  managerId: Joi.string().uuid().optional(),

  // availability stub options
  date: Joi.string().pattern(dateRegex),
  slotMinutes: Joi.number().valid(30, 60, 90, 120).default(60),
  onlyAvailable: Joi.boolean().default(false),

  sortBy: Joi.string().valid("createdAt", "priceDay", "priceNight", "nameEn", "nameAr", "status").default("createdAt"),
  sortOrder: Joi.string().valid("asc", "desc").default("desc"),
});

export const availabilitySchema = Joi.object({
  date: Joi.string().pattern(dateRegex).required(),
  slotMinutes: Joi.number().valid(30, 60, 90, 120).default(60),
});
