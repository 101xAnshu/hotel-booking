import { Request, Response } from "express";
import { createRoom } from "../services/room.service";
import { sendSuccess } from "../utils/sendSuccess";
import { sendError } from "../utils/sendError";
import { ERROR_MESSAGES } from "../constants/constants";

export const createRoomController = async (req: Request, res: Response): Promise<void> => {
  try {
    const hotelId = Array.isArray(req.params.hotelId) ? req.params.hotelId[0] : req.params.hotelId;
    const room = await createRoom({
      hotelId,
      ...req.body,
    });
    sendSuccess(res, room, 201);
  } catch (error: any) {
    if (error.message === ERROR_MESSAGES.ROOM_ALREADY_EXISTS) {
      sendError(res, ERROR_MESSAGES.ROOM_ALREADY_EXISTS, 400);
    } else if (error.message === ERROR_MESSAGES.HOTEL_NOT_FOUND) {
      sendError(res, ERROR_MESSAGES.HOTEL_NOT_FOUND, 404);
    } else {
      sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
    }
  }
};
