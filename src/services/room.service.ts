import prisma from "../utils/prisma";
import { generateId } from "../utils/idGenerator";
import { Prisma } from "../generated/prisma/client";
import { ERROR_MESSAGES } from "../constants/constants";

interface CreateRoomData {
  hotelId: string;
  roomNumber: string;
  roomType: string;
  pricePerNight: number;
  maxOccupancy: number;
}

export const createRoom = async (data: CreateRoomData) => {
  const existingRoom = await prisma.room.findUnique({
    where: {
      hotelId_roomNumber: {
        hotelId: data.hotelId,
        roomNumber: data.roomNumber,
      },
    },
  });

  if (existingRoom) {
    throw new Error(ERROR_MESSAGES.ROOM_ALREADY_EXISTS);
  }

  const room = await prisma.room.create({
    data: {
      id: generateId("room"),
      hotelId: data.hotelId,
      roomNumber: data.roomNumber,
      roomType: data.roomType,
      pricePerNight: new Prisma.Decimal(data.pricePerNight),
      maxOccupancy: data.maxOccupancy,
    },
  });

  return {
    id: room.id,
    hotelId: room.hotelId,
    roomNumber: room.roomNumber,
    roomType: room.roomType,
    pricePerNight: Number(room.pricePerNight),
    maxOccupancy: room.maxOccupancy,
  };
};

export const getRoomById = async (roomId: string) => {
  const room = await prisma.room.findUnique({
    where: { id: roomId },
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

  return room;
};
