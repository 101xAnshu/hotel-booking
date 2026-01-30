import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { sendError } from "../utils/sendError";
import { JWT_SECRET, ERROR_MESSAGES } from "../constants/constants";

interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
      return;
    }

    const token = authHeader.substring(7);
    
    if (!JWT_SECRET) {
      sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
      return;
    }
    
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = decoded;
    next();
  } catch (error: any) {
    sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
  }
};

export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
      return;
    }

    if (!roles.includes(req.user.role)) {
      sendError(res, ERROR_MESSAGES.FORBIDDEN, 403);
      return;
    }

    next();
  };
};
