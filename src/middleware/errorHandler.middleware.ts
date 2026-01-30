import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { sendError } from "../utils/sendError";
import { ERROR_MESSAGES } from "../constants/constants";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (err instanceof ZodError) {
    sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
    return;
  }

  sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 500);
};
