import { randomBytes } from "crypto";

export const generateId = (prefix: string): string => {
  const randomPart = randomBytes(8).toString("hex");
  return `${prefix}_${randomPart}`;
};
