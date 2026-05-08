import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { useDashboardStore } from '../../store/dashboardStore';
import { formatCoordinate } from '../../utils/geo';
import { Button, Card, RetryState, Skeleton } from '../ui';

export const IssMapPanel = () => {
  const mapRef = useRef(null);
  const nodeRef = useRef(null);
  const markerRef = useRef(null);
  const lineRef = useRef(null);
  const positions = useDashboardStore((state) => state.iss.positions);
  const loading = useDashboardStore((state) => state.iss.loading);
  const error = useDashboardStore((state) => state.iss.error);
  const warning = useDashboardStore((state) => state.iss.warning);
  const isFallback = useDashboardStore((state) => state.iss.isFallback);
  const refreshIss = useDashboardStore((state) => state.refreshIss);
  const latest = positions.at(-1);

  const latLngs = useMemo(() => positions.map((point) => [point.latitude, point.longitude]), [positions]);

  useEffect(() => {
    if (!nodeRef.current || mapRef.current) return;

    mapRef.current = L.map(nodeRef.current, {
      zoomControl: true,
      worldCopyJump: true,
    }).setView([0, 0], 2);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 8,
    }).addTo(mapRef.current);

    window.setTimeout(() => mapRef.current?.invalidateSize(), 0);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !latest) return;

    const icon = L.divIcon({
      className: '',
      html: '<div class="iss-marker" aria-hidden="true"><span>ISS</span></div>',
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    });

    const popup = `
      <strong>International Space Station</strong><br />
      Latitude: ${formatCoordinate(latest.latitude, 'lat')}<br />
      Longitude: ${formatCoordinate(latest.longitude, 'lon')}<br />
      Nearest: ${latest.place?.label || 'Unavailable'}<br />
      Speed: ${latest.speedKmh.toLocaleString()} km/h<br />
      Source: ${latest.source || 'dashboard'}<br />
      Timestamp: ${new Date(latest.timestamp * 1000).toLocaleString()}
    `;

    if (!markerRef.current) {
      markerRef.current = L.marker([latest.latitude, latest.longitude], { icon }).addTo(mapRef.current);
    } else {
      markerRef.current.setLatLng([latest.latitude, latest.longitude]);
      markerRef.current.setIcon(icon);
    }
    markerRef.current.bindPopup(popup).bindTooltip('ISS live position');

    if (!lineRef.current) {
      lineRef.current = L.polyline(latLngs, { color: '#22d3ee', weight: 3, opacity: 0.92, lineCap: 'round' }).addTo(mapRef.current);
    } else {
      lineRef.current.setLatLngs(latLngs);
    }

    mapRef.current.invalidateSize();
    mapRef.current.setView([latest.latitude, latest.longitude], Math.max(mapRef.current.getZoom(), 3), { animate: true });
  }, [latest, latLngs]);

  return (
    <Card className="self-start overflow-hidden" aria-label="Live ISS map">
      <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/80">Orbital tracking array</p>
          <h2 className="mt-1 text-xl font-semibold tracking-[-0.02em] text-white">ISS Live Tracking</h2>
          <p className="mt-1 text-sm text-slate-400">Auto-refreshes every 15 seconds with the last 15 positions.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              isFallback
                ? 'border-amber-300/20 bg-amber-300/10 text-amber-200'
                : 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200'
            }`}
          >
            {isFallback ? 'Estimate mode' : 'Live telemetry'}
          </span>
          <Button onClick={() => refreshIss()} disabled={loading} aria-label="Refresh ISS position">
            {loading ? 'Refreshing' : 'Refresh ISS'}
          </Button>
        </div>
      </div>
      <div className="relative h-[520px] min-h-[380px] overflow-hidden">
        <div className="mission-grid pointer-events-none absolute inset-0 z-[450] opacity-20" />
        <div className="pointer-events-none absolute inset-x-8 top-8 z-[450] h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent" />
        <div ref={nodeRef} className="h-full" role="application" aria-label="Interactive ISS trajectory map" />
        {loading && !latest ? (
          <div className="absolute inset-4 z-[500]">
            <Skeleton className="h-full w-full" />
          </div>
        ) : null}
        {error && !latest ? (
          <div className="absolute inset-4 z-[501] flex items-center justify-center">
            <RetryState title="Map data unavailable" message={error} onRetry={() => refreshIss()} />
          </div>
        ) : null}
        {(warning || error) && latest ? (
          <div className="absolute bottom-4 left-4 right-4 z-[501] rounded-lg border border-amber-300/25 bg-amber-300/10 px-4 py-3 text-xs font-medium text-amber-100 shadow-[0_0_44px_rgba(245,158,11,0.12)] backdrop-blur-xl">
            {warning || `Latest telemetry is retained while refresh recovers: ${error}`}
          </div>
        ) : null}
      </div>
    </Card>
  );
};
