import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  password: z.string().min(6),
  role: z.enum(["customer", "owner"]).optional().default("customer"),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const createHotelSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  city: z.string().min(1),
  country: z.string().min(1),
  amenities: z.array(z.string()).default([]),
});

export const createRoomSchema = z.object({
  roomNumber: z.string().min(1),
  roomType: z.string().min(1),
  pricePerNight: z.number().positive(),
  maxOccupancy: z.number().int().positive(),
});

export const createBookingSchema = z.object({
  roomId: z.string().min(1),
  checkInDate: z.string(),
  checkOutDate: z.string(),
  guests: z.number().int().positive(),
});

export const createReviewSchema = z.object({
  bookingId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});
