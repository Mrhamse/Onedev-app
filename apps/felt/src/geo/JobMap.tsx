// Leaflet-kart for dagens oppdrag.
// Viser OSM-fliser, Geonorge-koordinater, og (hvis vi har det) din GPS.

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { JOBS } from '../data/jobs';
import type { Job } from '../data/jobs';
import { lookupMany } from './geonorge';
import type { LocationFix } from './location';
import { DEMO_ME, OSLO_CENTER, addOsmTiles, jobMarkerIcon, meMarkerIcon } from './osm';
import type { LatLng } from './types';
import { useApp } from '../state/AppContext';

export interface JobMapProps {
  routeTo?: string;
  dim?: boolean;
  doneById: Record<string, boolean>;
  meFix?: LocationFix | null;
  // Vis «meg»-prikken i det hele tatt (f.eks. mens du er på vakt)
  showMe?: boolean;
  // true = blå (posisjon deles). false = grå (pause / ikke deling)
  meActive?: boolean;
  focusLive?: boolean;
}

function pointFor(job: Job, resolved: Map<string, LatLng>): LatLng {
  return resolved.get(job.id) ?? job.coords;
}

function paintMap(
  map: L.Map,
  layer: L.LayerGroup,
  resolved: Map<string, LatLng>,
  opts: {
    routeTo?: string;
    doneById: Record<string, boolean>;
    meFix: LocationFix | null;
    showMe: boolean;
    meActive: boolean;
    focusLive: boolean;
    hadLiveBefore: boolean;
    meTitle: string;
  },
) {
  layer.clearLayers();
  const bounds: L.LatLngExpression[] = [];

  JOBS.forEach((job, i) => {
    const p = pointFor(job, resolved);
    const done = !!opts.doneById[job.id];
    const label = done ? '✓' : String(i + 1);
    L.marker([p.lat, p.lon], { icon: jobMarkerIcon(label, done), title: job.address }).addTo(layer);
    bounds.push([p.lat, p.lon]);
  });

  const me = opts.meFix?.point ?? DEMO_ME;

  if (opts.showMe) {
    // blå sirkel rundt deg bare når GPS er aktiv og deles
    const acc = opts.meFix?.accuracyMeters;
    if (opts.meActive && opts.meFix && typeof acc === 'number' && acc > 0 && acc < 5000) {
      L.circle([me.lat, me.lon], {
        radius: acc,
        color: '#2563EB',
        weight: 1,
        fillColor: '#2563EB',
        fillOpacity: 0.12,
      }).addTo(layer);
    }
    L.marker([me.lat, me.lon], {
      icon: meMarkerIcon(opts.meActive),
      title: opts.meTitle,
      zIndexOffset: 500,
    }).addTo(layer);
    bounds.push([me.lat, me.lon]);
  }

  if (opts.routeTo) {
    const job = JOBS.find(j => j.id === opts.routeTo);
    if (job) {
      const to = pointFor(job, resolved);
      L.polyline(
        [[me.lat, me.lon], [to.lat, to.lon]],
        { color: '#0B5D6B', weight: 5, opacity: 0.85, lineJoin: 'round' },
      ).addTo(layer);
    }
  }

  // Har vi ekte GPS, følger kartet den. Ellers zoomer det så alle oppdrag synes.
  if (opts.meFix && opts.focusLive) {
    if (!opts.hadLiveBefore) {
      map.setView([me.lat, me.lon], 15, { animate: true });
    } else {
      map.panTo([me.lat, me.lon], { animate: true });
    }
    return;
  }

  if (bounds.length) {
    map.fitBounds(bounds as L.LatLngTuple[], { padding: [72, 72], maxZoom: 15 });
  }
}

export function JobMap({
  routeTo,
  dim = false,
  doneById,
  meFix = null,
  showMe = false,
  meActive = false,
  focusLive = false,
}: JobMapProps) {
  const { t } = useApp();
  const meTitle = meActive ? t('meSharing') : t('meHidden');
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const resolvedRef = useRef<Map<string, LatLng>>(new Map());
  const hadLiveRef = useRef(false);
  const optsRef = useRef({ routeTo, doneById, meFix, showMe, meActive, focusLive, meTitle });
  optsRef.current = { routeTo, doneById, meFix, showMe, meActive, focusLive, meTitle };

  const redraw = () => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    const o = optsRef.current;
    paintMap(map, layer, resolvedRef.current, {
      ...o,
      meFix: o.meFix ?? null,
      hadLiveBefore: hadLiveRef.current,
    });
    if (o.meFix) hadLiveRef.current = true;
  };

  useEffect(() => {
    if (!container.current || mapRef.current) return;

    const map = L.map(container.current, {
      zoomControl: false,
      attributionControl: true,
    }).setView([OSLO_CENTER.lat, OSLO_CENTER.lon], 13);
    addOsmTiles(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    hadLiveRef.current = false;
    redraw();

    // hent friske koordinater fra Geonorge for demojobbene
    let cancelled = false;
    lookupMany(JOBS.map(j => ({ id: j.id, address: j.address })))
      .then(found => {
        if (cancelled) return;
        resolvedRef.current = found;
        redraw();
      })
      .catch(() => {
        // Uten nett, eller hvis API-et er nede, brukes koordinatene fra jobs.ts
      });

    // Leaflet trenger ofte en invalidateSize etter at containeren er synlig
    const t = window.setTimeout(() => map.invalidateSize(), 80);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    redraw();
  }, [routeTo, doneById, meFix?.point.lat, meFix?.point.lon, meFix?.accuracyMeters, showMe, meActive, focusLive, meTitle]);

  return (
    <div className={`job-map${dim ? ' dim' : ''}`}>
      <div ref={container} className="job-map-el" />
    </div>
  );
}
