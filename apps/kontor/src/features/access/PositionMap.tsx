import { useEffect } from 'react';
import L from 'leaflet';
import { useLeafletMap } from '../map/useLeafletMap';

// Samme demopunkt i Oslo som feltappen bruker for å vise posisjon i demoen.
const demoPosition: L.LatLngTuple = [59.9215, 10.7385];

export function PositionMap() {
  const { container, instance, tilesUnavailable } = useLeafletMap();

  useEffect(() => {
    const map = instance.current;
    if (!map) return;
    map.setView(demoPosition, 16, { animate: false });
    L.marker(demoPosition, {
      interactive: false,
      keyboard: false,
      icon: L.divIcon({ className: 'map-position-dot', iconSize: [24, 24] }),
    }).addTo(map);
  }, [instance]);

  return (
    <>
      <div ref={container} className="map manager-map" role="region" aria-label="Kart over simulert ansattposisjon" />
      {tilesUnavailable && <p className="map-caption" role="status">Kartbakgrunnen kunne ikke lastes.</p>}
    </>
  );
}
