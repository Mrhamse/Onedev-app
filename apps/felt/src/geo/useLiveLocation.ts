// Hook som henter GPS og (valgfritt) nærmeste adresse fra Geonorge.
// Sett active=false for å stoppe tracking (f.eks. pause / ikke på vakt).

import { useCallback, useEffect, useState } from 'react';
import { readPositionEnabled, subscribePositionPreference } from '@onedev/shared/positionPreference';
import { nearestAddress } from './geonorge';
import {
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
    if (!active || !readPositionEnabled()) {
      setFix(null);
      setError(null);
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
        if (kind === 'denied') setFix(null);
        setError(kind);
        setLocating(false);
      },
    });

    // Kan skrus av fra en annen felt-fane mens kartet fortsatt er åpent her.
    const unsubscribe = subscribePositionPreference(() => {
      if (!readPositionEnabled()) stop();
    });
    return () => {
      unsubscribe();
      stop();
    };
  }, [active, nonce]);

  const lat = fix?.point.lat;
  const lon = fix?.point.lon;
  useEffect(() => {
    if (!active || lat === undefined || lon === undefined || !readPositionEnabled()) {
      setAddress(null);
      return;
    }
    const lookup = new AbortController();
    const unsubscribe = subscribePositionPreference(() => {
      if (!readPositionEnabled()) lookup.abort();
    });
    nearestAddress({ lat, lon }, 200, lookup.signal)
      .then(hit => {
        if (!lookup.signal.aborted) setAddress(hit);
      })
      .catch(() => {
        if (!lookup.signal.aborted) setAddress(null);
      });
    return () => {
      unsubscribe();
      lookup.abort();
    };
  }, [active, lat, lon]);

  return {
    fix: active ? fix : null,
    address: active ? address : null,
    error: active ? error : null,
    locating: active && locating,
    retry,
  };
}
