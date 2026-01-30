import prisma from "../utils/prisma";
import { generateId } from "../utils/idGenerator";
import { Prisma } from "../generated/prisma/client";
import { ERROR_MESSAGES } from "../constants/constants";

interface CreateReviewData {
  userId: string;
  bookingId: string;
  rating: number;
  comment?: string;
}

export const createReview = async (data: CreateReviewData) => {
  const booking = await prisma.booking.findUnique({
    where: { id: data.bookingId },
    include: {
      review: true,
    },
  });

  if (!booking) {
    throw new Error(ERROR_MESSAGES.BOOKING_NOT_FOUND);
  }

  if (booking.userId !== data.userId) {
    throw new Error(ERROR_MESSAGES.FORBIDDEN);
  }

  if (booking.status !== "confirmed") {
    throw new Error(ERROR_MESSAGES.BOOKING_NOT_ELIGIBLE);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const checkOut = new Date(booking.checkOutDate);

  if (checkOut >= today) {
    throw new Error(ERROR_MESSAGES.BOOKING_NOT_ELIGIBLE);
  }

  if (booking.review) {
    throw new Error(ERROR_MESSAGES.ALREADY_REVIEWED);
  }

  const review = await prisma.review.create({
    data: {
      id: generateId("review"),
      userId: data.userId,
      hotelId: booking.hotelId,
      bookingId: data.bookingId,
      rating: data.rating,
      comment: data.comment,
    },
  });

  const hotel = await prisma.hotel.findUnique({
    where: { id: booking.hotelId },
  });

  if (!hotel) {
    throw new Error(ERROR_MESSAGES.HOTEL_NOT_FOUND);
  }

  const oldRating = Number(hotel.rating);
  const totalReviews = hotel.totalReviews;
  const newRating = (oldRating * totalReviews + data.rating) / (totalReviews + 1);

  await prisma.hotel.update({
    where: { id: booking.hotelId },
    data: {
      rating: new Prisma.Decimal(newRating),
      totalReviews: totalReviews + 1,
    },
  });

  return {
    id: review.id,
    userId: review.userId,
    hotelId: review.hotelId,
    bookingId: review.bookingId,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt.toISOString(),
  };
};
