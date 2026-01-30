import { Response } from "express";
import { ERROR_MESSAGES } from "../constants/constants";

type ErrorCodeValue = (typeof ERROR_MESSAGES)[keyof typeof ERROR_MESSAGES];

export const sendError = (
  res: Response,
  errorCode: ErrorCodeValue,
  statusCode: number = 400,
): void => {
  res.status(statusCode).json({
    success: false,
    data: null,
    error: errorCode,
  });
};
