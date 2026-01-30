import { Request, Response } from "express";
import {
  createBooking,
  getUserBookings,
  cancelBooking,
} from "../services/booking.service";
import { sendSuccess } from "../utils/sendSuccess";
import { sendError } from "../utils/sendError";
import { ERROR_MESSAGES } from "../constants/constants";

export const createBookingController = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
      return;
    }

    const booking = await createBooking({
      ...req.body,
      userId: req.user.userId,
    });
    sendSuccess(res, booking, 201);
  } catch (error: any) {
    if (error.message === ERROR_MESSAGES.ROOM_NOT_FOUND) {
      sendError(res, ERROR_MESSAGES.ROOM_NOT_FOUND, 404);
    } else if (error.message === ERROR_MESSAGES.ROOM_NOT_AVAILABLE) {
      sendError(res, ERROR_MESSAGES.ROOM_NOT_AVAILABLE, 400);
    } else if (error.message === ERROR_MESSAGES.INVALID_DATES) {
      sendError(res, ERROR_MESSAGES.INVALID_DATES, 400);
    } else if (error.message === ERROR_MESSAGES.INVALID_REQUEST) {
      sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
    } else if (error.message === ERROR_MESSAGES.INVALID_CAPACITY) {
      sendError(res, ERROR_MESSAGES.INVALID_CAPACITY, 400);
    } else if (error.message === ERROR_MESSAGES.FORBIDDEN) {
      sendError(res, ERROR_MESSAGES.FORBIDDEN, 403);
    } else {
      sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
    }
  }
};

export const getUserBookingsController = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
      return;
    }

    const status = req.query.status as string | undefined;
    const bookings = await getUserBookings(req.user.userId, status);
    sendSuccess(res, bookings, 200);
  } catch (error: any) {
    sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
  }
};

export const cancelBookingController = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
      return;
    }

    const bookingId = Array.isArray(req.params.bookingId) ? req.params.bookingId[0] : req.params.bookingId;
    const result = await cancelBooking(bookingId!, req.user.userId);
    sendSuccess(res, result, 200);
  } catch (error: any) {
    if (error.message === ERROR_MESSAGES.BOOKING_NOT_FOUND) {
      sendError(res, ERROR_MESSAGES.BOOKING_NOT_FOUND, 404);
    } else if (error.message === ERROR_MESSAGES.FORBIDDEN) {
      sendError(res, ERROR_MESSAGES.FORBIDDEN, 403);
    } else if (error.message === ERROR_MESSAGES.ALREADY_CANCELLED) {
      sendError(res, ERROR_MESSAGES.ALREADY_CANCELLED, 400);
    } else if (error.message === ERROR_MESSAGES.CANCELLATION_DEADLINE_PASSED) {
      sendError(res, ERROR_MESSAGES.CANCELLATION_DEADLINE_PASSED, 400);
    } else {
      sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
    }
  }
};
