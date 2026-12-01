// Hook som henter GPS og (valgfritt) nærmeste adresse fra Geonorge.
// Sett active=false for å stoppe tracking (f.eks. pause / ikke på vakt).

import { useCallback, useEffect, useState } from 'react';
import { nearestAddress } from './geonorge';
import {
  getMyLocation,
  watchMyLocation,
  type LocationErrorKind,
  type LocationFix,
} from './location';
import type { GeoAddress } from './types';

export function useLiveLocation(active: boolean) {
  const [fix, setFix] = useState<LocationFix | null>(null);
  const [address, setAddress] = useState<GeoAddress | null>(null);
  const [error, setError] = useState<LocationErrorKind | null>(null);
  const [locating, setLocating] = useState(false);
  const [nonce, setNonce] = useState(0);

  // Knappen "Prøv igjen" bump'er nonce så effecten kjører på nytt
  const retry = useCallback(() => {
    setError(null);
    setLocating(true);
    setNonce(n => n + 1);
  }, []);

  useEffect(() => {
    if (!active) {
      setLocating(false);
      return;
    }
    setLocating(true);

    const stop = watchMyLocation({
      onFix: next => {
        setFix(next);
        setLocating(false);
        setError(null);
      },
      onError: kind => {
        setError(kind);
        setLocating(false);
      },
    });

    return () => stop();
  }, [active, nonce]);

  // ekstra getCurrentPosition når brukeren trykker retry
  useEffect(() => {
    if (!active || nonce === 0) return;
    let cancelled = false;
    setLocating(true);
    void getMyLocation()
      .then(next => {
        if (cancelled) return;
        setFix(next);
        setError(null);
        setLocating(false);
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setError((e.message as LocationErrorKind) || 'unavailable');
        setLocating(false);
      });
    return () => {
      cancelled = true;
    };
  }, [active, nonce]);

  useEffect(() => {
    if (!active || !fix) {
      setAddress(null);
      return;
    }
    let cancelled = false;
    nearestAddress(fix.point, 200)
      .then(hit => {
        if (!cancelled) setAddress(hit);
      })
      .catch(() => {
        if (!cancelled) setAddress(null);
      });
    return () => {
      cancelled = true;
    };
  }, [active, fix?.point.lat, fix?.point.lon]);

  return { fix, address, error, locating, retry };
}
