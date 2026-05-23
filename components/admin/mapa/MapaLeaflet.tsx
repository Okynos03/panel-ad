'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { createClient } from '@/lib/supabase/client';
import type { UbicacionActual } from '@/lib/types/database';
import type { GpsConnectionStatus } from '@/hooks/useRealtimeGps';

// ── Route types (map-layer projection, not full DB types) ──────────────────
type RutaPosicion = {
  id: string;
  ruta_id: string;
  position_id: number;
  latitud: number;
  longitud: number;
  descripcion?: string | null;
};

type RutaMapa = {
  id: string;
  route_id: string;
  nombre: string;
  color_mapa?: string | null;
  ruta_posiciones: RutaPosicion[];
};

// ── Active trip states (enum estado_recorrido) ────────────────────────────
// Valid enum values: unset | programado | en_ruta | pausado | finalizado | cancelado
// Only 'en_ruta' and 'pausado' represent currently operational trips.
const ESTADOS_RECORRIDO_ACTIVO = ['en_ruta', 'pausado'] as const;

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
  // Route polylines — cleared/redrawn when rutas state changes
  const polylinesRef = useRef<L.Polyline[]>([]);
  const [rutas, setRutas] = useState<RutaMapa[]>([]);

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

  // ── Fetch routes for active trips only (once on mount, no polling) ───────
  // Opción A: two-step query — safest, avoids complex relational joins
  useEffect(() => {
    const supabase = createClient();

    const cargarRutasDeRecorridosActivos = async () => {
      // Step 1: collect unique ruta_ids from active recorridos
      const { data: recorridos, error: errRecorridos } = await supabase
        .from('recorridos')
        .select('ruta_id')
        .in('estado', [...ESTADOS_RECORRIDO_ACTIVO])
        .not('ruta_id', 'is', null);

      if (errRecorridos) {
        console.error('Error cargando rutas con recorridos activos:', errRecorridos.message);
        return;
      }

      // No active trips → leave rutas empty, map still works
      if (!recorridos || recorridos.length === 0) return;

      // Deduplicate: several recorridos may share the same ruta_id
      const rutaIds = [
        ...new Set(recorridos.map((r) => r.ruta_id as string)),
      ];

      // Step 2: fetch those routes with their ordered checkpoints
      const { data: rutasData, error: errRutas } = await supabase
        .from('rutas')
        .select(`
          id,
          route_id,
          nombre,
          color_mapa,
          ruta_posiciones (
            id,
            ruta_id,
            position_id,
            latitud,
            longitud,
            descripcion
          )
        `)
        .in('id', rutaIds);

      if (errRutas) {
        console.error('Error cargando rutas con recorridos activos:', errRutas.message);
        return;
      }

      setRutas((rutasData as RutaMapa[]) ?? []);
    };

    cargarRutasDeRecorridosActivos();
  }, []); // once on mount

  // ── Draw / redraw polylines whenever rutas loads ───────────────────────
  // Map init (above) is synchronous; routes resolve async — map is always
  // ready by the time this effect fires with real data.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || rutas.length === 0) return;

    // Remove any previously drawn polylines
    polylinesRef.current.forEach((p) => p.remove());
    polylinesRef.current = [];

    for (const ruta of rutas) {
      const points = [...ruta.ruta_posiciones]
        .sort((a, b) => a.position_id - b.position_id)
        .map((p) => [p.latitud, p.longitud] as [number, number]);

      // Skip routes with fewer than 2 checkpoints — can't form a line
      if (points.length < 2) continue;

      const polyline = L.polyline(points, {
        color: ruta.color_mapa ?? '#00897B',
        weight: 3,
        opacity: 0.75,
      })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:system-ui,sans-serif;font-size:12px">
            <b style="font-size:13px">📍 ${ruta.nombre}</b>
            <div style="color:#666;margin-top:2px">${points.length} checkpoints</div>
          </div>`,
          { maxWidth: 200 }
        );

      polylinesRef.current.push(polyline);
    }
  }, [rutas]); // re-runs only if rutas data changes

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
