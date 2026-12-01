// Små typer som resten av geo-mappa bruker.

export interface LatLng {
  lat: number;
  lon: number;
}

// Det vi faktisk trenger fra Kartverket – ikke hele API-responsen.
export interface GeoAddress {
  label: string;
  street: string;
  number?: number | null;
  postalCode?: string;
  city?: string;
  municipality?: string;
  point: LatLng;
}
