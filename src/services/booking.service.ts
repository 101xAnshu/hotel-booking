import prisma from "../utils/prisma";
import { generateId } from "../utils/idGenerator";
import { Prisma } from "../generated/prisma/client";
import { ERROR_MESSAGES } from "../constants/constants";

interface CreateBookingData {
  userId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
}

export const createBooking = async (data: CreateBookingData) => {
  const checkIn = new Date(data.checkInDate);
  const checkOut = new Date(data.checkOutDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (checkIn <= today) {
    throw new Error(ERROR_MESSAGES.INVALID_DATES);
  }

  if (checkOut <= checkIn) {
    throw new Error(ERROR_MESSAGES.INVALID_REQUEST);
  }

  const room = await prisma.room.findUnique({
    where: { id: data.roomId },
    include: {
      hotel: {
        select: {
          id: true,
          ownerId: true,
        },
      },
    },
  });

  if (!room) {
    throw new Error(ERROR_MESSAGES.ROOM_NOT_FOUND);
  }

  if (data.guests > room.maxOccupancy) {
    throw new Error(ERROR_MESSAGES.INVALID_CAPACITY);
  }

  if (room.hotel.ownerId === data.userId) {
    throw new Error(ERROR_MESSAGES.FORBIDDEN);
  }

  const conflictingBookings = await prisma.booking.findMany({
    where: {
      roomId: data.roomId,
      status: "confirmed",
      OR: [
        {
          AND: [
            { checkInDate: { lte: checkOut } },
            { checkOutDate: { gt: checkIn } },
          ],
        },
      ],
    },
  });

  if (conflictingBookings.length > 0) {
    throw new Error(ERROR_MESSAGES.ROOM_NOT_AVAILABLE);
  }

  const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
  const totalPrice = nights * Number(room.pricePerNight);

  const booking = await prisma.booking.create({
    data: {
      id: generateId("booking"),
      userId: data.userId,
      roomId: data.roomId,
      hotelId: room.hotel.id,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      guests: data.guests,
      totalPrice: new Prisma.Decimal(totalPrice),
      status: "confirmed",
    },
  });

  return {
    id: booking.id,
    userId: booking.userId,
    roomId: booking.roomId,
    hotelId: booking.hotelId,
    checkInDate: booking.checkInDate.toISOString().split("T")[0],
    checkOutDate: booking.checkOutDate.toISOString().split("T")[0],
    guests: booking.guests,
    totalPrice: Number(booking.totalPrice),
    status: booking.status,
    bookingDate: booking.bookingDate.toISOString(),
  };
};

export const getUserBookings = async (userId: string, status?: string) => {
  const where: any = { userId };

  if (status) {
    where.status = status;
  }

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      room: {
        select: {
          roomNumber: true,
          roomType: true,
        },
      },
      hotel: {
        select: {
          name: true,
        },
      },
    },
    orderBy: { bookingDate: "desc" },
  });

  return bookings.map((booking) => ({
    id: booking.id,
    roomId: booking.roomId,
    hotelId: booking.hotelId,
    hotelName: booking.hotel.name,
    roomNumber: booking.room.roomNumber,
    roomType: booking.room.roomType,
    checkInDate: booking.checkInDate.toISOString().split("T")[0],
    checkOutDate: booking.checkOutDate.toISOString().split("T")[0],
    guests: booking.guests,
    totalPrice: Number(booking.totalPrice),
    status: booking.status,
    bookingDate: booking.bookingDate.toISOString(),
  }));
};

export const cancelBooking = async (bookingId: string, userId: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) {
    throw new Error(ERROR_MESSAGES.BOOKING_NOT_FOUND);
  }

  if (booking.userId !== userId) {
    throw new Error(ERROR_MESSAGES.FORBIDDEN);
  }

  if (booking.status === "cancelled") {
    throw new Error(ERROR_MESSAGES.ALREADY_CANCELLED);
  }

  const now = new Date();
  const checkIn = new Date(booking.checkInDate);
  const hoursUntilCheckIn = (checkIn.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursUntilCheckIn < 24) {
    throw new Error(ERROR_MESSAGES.CANCELLATION_DEADLINE_PASSED);
  }

  const updatedBooking = await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: "cancelled",
      cancelledAt: new Date(),
    },
  });

  return {
    id: updatedBooking.id,
    status: updatedBooking.status,
    cancelledAt: updatedBooking.cancelledAt?.toISOString(),
  };
};

export const getBookingById = async (bookingId: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) {
    throw new Error(ERROR_MESSAGES.BOOKING_NOT_FOUND);
  }

  return booking;
};
