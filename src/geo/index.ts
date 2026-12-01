// Alt geo-relatert eksporteres herfra, så resten av appen
// bare trenger: import { ... } from '../geo'

export type { LatLng, GeoAddress } from './types';
export { searchAddress, lookupAddress, searchNear, lookupMany, nearestAddress } from './geonorge';
export {
  getMyLocation,
  watchMyLocation,
  canUseGeolocation,
  distanceMeters,
  formatDistance,
  resolveMe,
} from './location';
export type { LocationFix, LocationErrorKind } from './location';
export { useLiveLocation } from './useLiveLocation';
export {
  OSM_TILE_URL,
  OSM_ATTRIBUTION,
  OSLO_CENTER,
  DEMO_ME,
  addOsmTiles,
  jobMarkerIcon,
  meMarkerIcon,
} from './osm';
export { JobMap } from './JobMap';
export type { JobMapProps } from './JobMap';
