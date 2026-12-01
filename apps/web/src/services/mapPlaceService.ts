
import type {
    MapPlace,
    CreateMapPlace,
    UpdateMapPlace,
  } from "../types/mapPlace";
  
  import { mapPlaces } from "../data/mapPlaces";
  
  const STORAGE_KEY = "bookmind-map-places";
  
  /**
   * İlk açılışta başlangıç verilerini localStorage'a aktarır.
   * Daha önce kaydedilmiş verilerin üzerine yazmaz.
   */
  function initializePlaces(): MapPlace[] {
    const storedData = localStorage.getItem(STORAGE_KEY);
  
    if (storedData) {
      try {
        return JSON.parse(storedData) as MapPlace[];
      } catch {
        console.error("Mekân verileri okunamadı.");
      }
    }
  
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mapPlaces));
  
    return mapPlaces;
  }
  
  /**
   * Tüm mekânları getirir.
   */
  export function getMapPlaces(): MapPlace[] {
    return initializePlaces();
  }
  
  /**
   * Yalnızca aktif mekânları getirir.
   */
  export function getActiveMapPlaces(): MapPlace[] {
    return getMapPlaces().filter((place) => place.isActive);
  }
  
  /**
   * ID üzerinden tek bir mekân getirir.
   */
  export function getMapPlaceById(
    id: string
  ): MapPlace | undefined {
    return getMapPlaces().find((place) => place.id === id);
  }
  
  /**
   * Yeni mekân oluşturur.
   */
  export function createMapPlace(
    data: CreateMapPlace
  ): MapPlace {
    const places = getMapPlaces();
  
    const now = new Date().toISOString();
  
    const newPlace: MapPlace = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      createdBy: "local-admin",
    };
  
    const updatedPlaces = [...places, newPlace];
  
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedPlaces)
    );
  
    return newPlace;
  }
  
  /**
   * Mevcut mekân bilgilerini günceller.
   */
  export function updateMapPlace(
    id: string,
    data: UpdateMapPlace
  ): MapPlace | null {
    const places = getMapPlaces();
  
    const placeIndex = places.findIndex(
      (place) => place.id === id
    );
  
    if (placeIndex === -1) {
      return null;
    }
  
    const updatedPlace: MapPlace = {
      ...places[placeIndex],
      ...data,
      id,
      updatedAt: new Date().toISOString(),
    };
  
    const updatedPlaces = [...places];
  
    updatedPlaces[placeIndex] = updatedPlace;
  
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedPlaces)
    );
  
    return updatedPlace;
  }
  
  /**
   * Mekânı aktif veya pasif yapar.
   */
  export function setMapPlaceStatus(
    id: string,
    isActive: boolean
  ): MapPlace | null {
    return updateMapPlace(id, { isActive });
  }
  
  /**
   * Mekânı kalıcı olarak siler.
   * Normal yönetim işlemlerinde pasife alma tercih edilmelidir.
   */
  export function deleteMapPlace(id: string): boolean {
    const places = getMapPlaces();
  
    const updatedPlaces = places.filter(
      (place) => place.id !== id
    );
  
    if (updatedPlaces.length === places.length) {
      return false;
    }
  
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedPlaces)
    );
  
    return true;
  }
  