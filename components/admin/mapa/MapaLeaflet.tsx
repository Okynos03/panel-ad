'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { UbicacionActual } from '@/lib/types/database';
import type { GpsConnectionStatus } from '@/hooks/useRealtimeGps';

// ── Geographic constraints: Celaya, Guanajuato ────────────────────────────
const CELAYA_CENTER: [number, number] = [20.5223, -100.8122];

const CELAYA_BOUNDS: [[number, number], [number, number]] = [
  [20.4100, -100.9500], // SW corner
  [20.6300, -100.6700], // NE corner
];

// ── Fix Leaflet's broken default icon in bundlers ──────────────────────────
const ICON_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images';

function buildTruckIcon(online: boolean): L.Icon {
  return L.icon({
    iconUrl: online
      ? `${ICON_CDN}/marker-icon.png`
      : `${ICON_CDN}/marker-icon-2x.png`,
    shadowUrl: `${ICON_CDN}/marker-shadow.png`,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });
}

function buildPopup(u: UbicacionActual): string {
  const hora = new Date(u.actualizado_en).toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  return `
    <div style="font-family:system-ui,sans-serif;font-size:12px;min-width:160px;line-height:1.6">
      <div style="font-weight:700;font-size:13px;margin-bottom:4px">🚛 Camión</div>
      ${u.velocidad_kmh != null ? `<div>Velocidad: <b>${u.velocidad_kmh} km/h</b></div>` : ''}
      ${u.fuente ? `<div>Fuente: <b>${u.fuente.replace(/_/g, ' ')}</b></div>` : ''}
      <div style="color:#666;margin-top:4px;font-size:11px">Actualizado: ${hora}</div>
    </div>
  `;
}

interface MapaLeafletProps {
  ubicaciones: UbicacionActual[];
  status: GpsConnectionStatus;
}

export default function MapaLeaflet({ ubicaciones, status }: MapaLeafletProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  // Keyed by ubicacion.id → Marker instance
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  // ── Initialize map (once) ──────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: CELAYA_CENTER,
      zoom: 13,
      minZoom: 12,
      maxZoom: 18,
      maxBounds: CELAYA_BOUNDS,
      maxBoundsViscosity: 1.0,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  }, []);

  // ── Sync markers whenever ubicaciones array changes ────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const markers = markersRef.current;
    const activeIds = new Set<string>();

    for (const u of ubicaciones) {
      activeIds.add(u.id);
      const latlng: [number, number] = [u.latitud, u.longitud];
      const popup = buildPopup(u);
      const icon = buildTruckIcon(true);

      if (markers.has(u.id)) {
        const marker = markers.get(u.id)!;
        marker.setLatLng(latlng);
        marker.setIcon(icon);
        marker.setPopupContent(popup);
      } else {
        const marker = L.marker(latlng, { icon })
          .addTo(map)
          .bindPopup(popup, { maxWidth: 220 });
        markers.set(u.id, marker);
      }
    }

    // Remove stale markers (truck no longer in table)
    markers.forEach((marker, id) => {
      if (!activeIds.has(id)) {
        marker.remove();
        markers.delete(id);
      }
    });
  }, [ubicaciones]);

  return (
    <div className="relative w-full h-full">
      {/* ── Status badge ────────────────────────────────────────────────── */}
      {status === 'error' && (
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-1.5
                     bg-red-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-md"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          Sin conexión GPS
        </div>
      )}
      {status === 'connecting' && (
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-1.5
                     bg-amber-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-md"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          Conectando GPS…
        </div>
      )}
      {status === 'connected' && ubicaciones.length === 0 && (
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000]
                     bg-white/90 text-gray-500 text-xs font-medium px-3 py-1.5 rounded-full shadow-sm border"
        >
          Sin camiones activos
        </div>
      )}

      {/* ── Leaflet container ───────────────────────────────────────────── */}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
