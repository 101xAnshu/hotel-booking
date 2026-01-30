import { Request, Response } from "express";
import { createReview } from "../services/review.service";
import { sendSuccess } from "../utils/sendSuccess";
import { sendError } from "../utils/sendError";
import { ERROR_MESSAGES } from "../constants/constants";

export const createReviewController = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
      return;
    }

    const review = await createReview({
      ...req.body,
      userId: req.user.userId,
    });
    sendSuccess(res, review, 201);
  } catch (error: any) {
    if (error.message === ERROR_MESSAGES.BOOKING_NOT_FOUND) {
      sendError(res, ERROR_MESSAGES.BOOKING_NOT_FOUND, 404);
    } else if (error.message === ERROR_MESSAGES.FORBIDDEN) {
      sendError(res, ERROR_MESSAGES.FORBIDDEN, 403);
    } else if (error.message === ERROR_MESSAGES.ALREADY_REVIEWED) {
      sendError(res, ERROR_MESSAGES.ALREADY_REVIEWED, 400);
    } else if (error.message === ERROR_MESSAGES.BOOKING_NOT_ELIGIBLE) {
      sendError(res, ERROR_MESSAGES.BOOKING_NOT_ELIGIBLE, 400);
    } else {
      sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
    }
  }
};
