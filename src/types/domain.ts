export type Filters = {
  connectorType?: string;
  speed?: string;
  operator?: string;
  availableOnly?: boolean;
  radiusKm: number;
};

export type StationResponse = {
  id: string;
  name: string;
  address: string;
  operator: string;
  latitude: number;
  longitude: number;
  amenities: string[];
  photos: string[];
  reviews: { rating: number; comment: string; createdAt: string }[];
  distanceKm: number;
  etaMinutes: number;
  chargers: {
    id: string;
    name: string;
    connectorType: string;
    speed: string;
    powerKw: number;
    voltage: number;
    currentAmp: number;
    status: string;
  }[];
  totalChargers: number;
  availableChargers: number;
};
