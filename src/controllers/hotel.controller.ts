import { Request, Response, NextFunction } from "express";
import { createHotel, searchHotels, getHotelById, getHotelOwner } from "../services/hotel.service";
import { sendSuccess } from "../utils/sendSuccess";
import { sendError } from "../utils/sendError";
import { ERROR_MESSAGES } from "../constants/constants";

export const createHotelController = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
      return;
    }

    const hotel = await createHotel({
      ...req.body,
      ownerId: req.user.userId,
    });
    sendSuccess(res, hotel, 201);
  } catch (error: any) {
    sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
  }
};

export const searchHotelsController = async (req: Request, res: Response): Promise<void> => {
  try {
    const filters: any = {};

    if (req.query.city) {
      filters.city = req.query.city as string;
    }

    if (req.query.country) {
      filters.country = req.query.country as string;
    }

    if (req.query.minPrice) {
      filters.minPrice = Number(req.query.minPrice);
    }

    if (req.query.maxPrice) {
      filters.maxPrice = Number(req.query.maxPrice);
    }

    if (req.query.minRating) {
      filters.minRating = Number(req.query.minRating);
    }

    const hotels = await searchHotels(filters);
    sendSuccess(res, hotels, 200);
  } catch (error: any) {
    sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
  }
};

export const getHotelByIdController = async (req: Request, res: Response): Promise<void> => {
  try {
    const hotelId = Array.isArray(req.params.hotelId) ? req.params.hotelId[0] : req.params.hotelId;
    const hotel = await getHotelById(hotelId!);
    sendSuccess(res, hotel, 200);
  } catch (error: any) {
    if (error.message === ERROR_MESSAGES.HOTEL_NOT_FOUND) {
      sendError(res, ERROR_MESSAGES.HOTEL_NOT_FOUND, 404);
    } else {
      sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
    }
  }
};

export const checkHotelOwnership = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
      return;
    }

    const hotelId = Array.isArray(req.params.hotelId) ? req.params.hotelId[0] : req.params.hotelId;
    const ownerId = await getHotelOwner(hotelId!);

    if (ownerId !== req.user.userId) {
      sendError(res, ERROR_MESSAGES.FORBIDDEN, 403);
      return;
    }

    next();
  } catch (error: any) {
    if (error.message === ERROR_MESSAGES.HOTEL_NOT_FOUND) {
      sendError(res, ERROR_MESSAGES.HOTEL_NOT_FOUND, 404);
    } else {
      sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
    }
  }
};
