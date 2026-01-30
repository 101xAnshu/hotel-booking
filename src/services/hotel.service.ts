import prisma from "../utils/prisma";
import { generateId } from "../utils/idGenerator";
import { Prisma } from "../generated/prisma/client";
import { ERROR_MESSAGES } from "../constants/constants";

interface CreateHotelData {
  name: string;
  description?: string;
  city: string;
  country: string;
  amenities: string[];
  ownerId: string;
}

interface SearchFilters {
  city?: string;
  country?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
}

export const createHotel = async (data: CreateHotelData) => {
  const hotel = await prisma.hotel.create({
    data: {
      id: generateId("hotel"),
      name: data.name,
      description: data.description,
      city: data.city,
      country: data.country,
      amenities: data.amenities,
      ownerId: data.ownerId,
      rating: new Prisma.Decimal(0.0),
      totalReviews: 0,
    },
  });

  return {
    id: hotel.id,
    ownerId: hotel.ownerId,
    name: hotel.name,
    description: hotel.description,
    city: hotel.city,
    country: hotel.country,
    amenities: hotel.amenities as string[],
    rating: Number(hotel.rating),
    totalReviews: hotel.totalReviews,
  };
};

export const searchHotels = async (filters: SearchFilters) => {
  const where: any = {};

  if (filters.city) {
    where.city = { contains: filters.city, mode: "insensitive" };
  }

  if (filters.country) {
    where.country = { contains: filters.country, mode: "insensitive" };
  }

  if (filters.minRating !== undefined) {
    where.rating = { gte: new Prisma.Decimal(filters.minRating) };
  }

  const hotels = await prisma.hotel.findMany({
    where,
    include: {
      rooms: true,
    },
  });

  const filteredHotels = hotels
    .map((hotel) => {
      let rooms = hotel.rooms;

      if (filters.minPrice !== undefined) {
        rooms = rooms.filter((room) => Number(room.pricePerNight) >= filters.minPrice!);
      }

      if (filters.maxPrice !== undefined) {
        rooms = rooms.filter((room) => Number(room.pricePerNight) <= filters.maxPrice!);
      }

      if (rooms.length === 0) {
        return null;
      }

      const minPricePerNight = Math.min(...rooms.map((room) => Number(room.pricePerNight)));

      return {
        id: hotel.id,
        name: hotel.name,
        description: hotel.description,
        city: hotel.city,
        country: hotel.country,
        amenities: hotel.amenities as string[],
        rating: Number(hotel.rating),
        totalReviews: hotel.totalReviews,
        minPricePerNight,
      };
    })
    .filter((hotel) => hotel !== null);

  return filteredHotels;
};

export const getHotelById = async (hotelId: string) => {
  const hotel = await prisma.hotel.findUnique({
    where: { id: hotelId },
    include: {
      rooms: {
        orderBy: { roomNumber: "asc" },
      },
    },
  });

  if (!hotel) {
    throw new Error(ERROR_MESSAGES.HOTEL_NOT_FOUND);
  }

  return {
    id: hotel.id,
    ownerId: hotel.ownerId,
    name: hotel.name,
    description: hotel.description,
    city: hotel.city,
    country: hotel.country,
    amenities: hotel.amenities as string[],
    rating: Number(hotel.rating),
    totalReviews: hotel.totalReviews,
    rooms: hotel.rooms.map((room) => ({
      id: room.id,
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      pricePerNight: Number(room.pricePerNight),
      maxOccupancy: room.maxOccupancy,
    })),
  };
};

export const getHotelOwner = async (hotelId: string) => {
  const hotel = await prisma.hotel.findUnique({
    where: { id: hotelId },
    select: { ownerId: true },
  });

  if (!hotel) {
    throw new Error(ERROR_MESSAGES.HOTEL_NOT_FOUND);
  }

  return hotel.ownerId;
};
