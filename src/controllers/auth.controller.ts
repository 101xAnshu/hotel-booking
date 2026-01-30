import { Request, Response } from "express";
import { signup, login } from "../services/auth.service";
import { sendSuccess } from "../utils/sendSuccess";
import { sendError } from "../utils/sendError";
import { ERROR_MESSAGES } from "../constants/constants";

export const signupController = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await signup(req.body);
    sendSuccess(res, user, 201);
  } catch (error: any) {
    if (error?.message === ERROR_MESSAGES.EMAIL_ALREADY_EXISTS) {
      sendError(res, ERROR_MESSAGES.EMAIL_ALREADY_EXISTS, 400);
    } else {
      sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
    }
  }
};

export const loginController = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await login(req.body);
    sendSuccess(res, result, 200);
  } catch (error: any) {
    if (error?.message === ERROR_MESSAGES.INVALID_CREDENTIALS) {
      sendError(res, ERROR_MESSAGES.INVALID_CREDENTIALS, 401);
    } else {
      sendError(res, ERROR_MESSAGES.INVALID_REQUEST, 400);
    }
  }
};
