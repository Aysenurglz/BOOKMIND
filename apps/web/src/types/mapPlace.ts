
export type MapPlaceCategory =
  | "bookstore"
  | "library"
  | "secondhand";

export type MapPlace = {
  id: string;
  name: string;
  category: MapPlaceCategory;
  description: string;
  address: string;

  phone: string | null;
  website: string | null;
  openingHours: string | null;

  latitude: number | null;
  longitude: number | null;

  isActive: boolean;

  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
};

export type CreateMapPlace = Omit<
  MapPlace,
  "id" | "createdAt" | "updatedAt" | "createdBy"
>;

export type UpdateMapPlace = Partial<CreateMapPlace>;
