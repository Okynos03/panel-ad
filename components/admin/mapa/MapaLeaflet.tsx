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

// ── Operational status display labels ─────────────────────────────────────
const ESTADO_LABEL: Record<string, string> = {
  en_ruta:    'Operando',
  pausado:    'Pausado',
  programado: 'Programado',
  finalizado: 'Finalizado',
  cancelado:  'Cancelado',
};

// GPS is considered stale after 5 minutes without an update
const STALE_GPS_MS = 5 * 60 * 1000;

// ── Geographic constraints: Celaya, Guanajuato ────────────────────────────
const CELAYA_CENTER: [number, number] = [20.5223, -100.8122];

const CELAYA_BOUNDS: [[number, number], [number, number]] = [
  [20.4100, -100.9500], // SW corner
  [20.6300, -100.6700], // NE corner
];

// ── Fix Leaflet's broken default icon in bundlers ──────────────────────────
const ICON_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images';

function buildTruckIcon(estado: string | undefined, stale: boolean): L.DivIcon {
  const color =
    stale              ? '#94a3b8' : // gray   — no recent GPS signal
    estado === 'en_ruta' ? '#10b981' : // green  — operating
    estado === 'pausado' ? '#f59e0b' : // amber  — paused
    '#64748b';                         // slate  — other / unknown

  return L.divIcon({
    html: `<div style="
      width:16px;height:16px;
      background:${color};
      border:2.5px solid white;
      border-radius:50%;
      box-shadow:0 1px 5px rgba(0,0,0,.4)
    "></div>`,
    className: '',
    iconSize:    [16, 16],
    iconAnchor:  [8, 8],
    popupAnchor: [0, -12],
  });
}

function buildPopup(
  u: UbicacionActual,
  camionClave: string | undefined,
  recorridoEstado: string | undefined,
): string {
  const hora = new Date(u.actualizado_en).toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const stale = Date.now() - new Date(u.actualizado_en).getTime() > STALE_GPS_MS;
  const estadoLabel = recorridoEstado
    ? (ESTADO_LABEL[recorridoEstado] ?? recorridoEstado)
    : null;
  const estadoColor =
    recorridoEstado === 'en_ruta' ? '#059669' :
    recorridoEstado === 'pausado' ? '#d97706' :
    '#475569';

  return `
    <div style="font-family:system-ui,sans-serif;font-size:12px;min-width:175px;line-height:1.7">
      <div style="font-weight:700;font-size:13px;margin-bottom:2px">🚛 ${camionClave ?? 'Camión'}</div>
      ${estadoLabel
        ? `<div>Estado: <b style="color:${estadoColor}">${estadoLabel}</b></div>`
        : ''}
      ${u.velocidad_kmh != null
        ? `<div>Velocidad: <b>${u.velocidad_kmh} km/h</b></div>`
        : ''}
      ${u.fuente
        ? `<div style="color:#64748b;font-size:11px">${u.fuente.replace(/_/g, ' ')}</div>`
        : ''}
      <div style="margin-top:3px;font-size:11px;color:${stale ? '#ef4444' : '#64748b'}">
        ${stale ? '⚠️ Sin señal GPS reciente &nbsp;·&nbsp; ' : ''}${hora}
      </div>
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
  // Lookup maps loaded once — trigger marker re-render when populated
  const [camionesMap,   setCamionesMap]   = useState<Record<string, string>>({});  // camion_id → clave
  const [recorridosMap, setRecorridosMap] = useState<Record<string, string>>({}); // camion_id → estado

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
      // Step 1: get all active recorridos — no ruta_id filter here so we
      // capture trucks without an assigned route too (for status display).
      const { data: recorridos, error: errRecorridos } = await supabase
        .from('recorridos')
        .select('ruta_id, camion_id, estado')
        .in('estado', [...ESTADOS_RECORRIDO_ACTIVO]);

      if (errRecorridos) {
        console.error('Error cargando rutas con recorridos activos:', errRecorridos.message);
        return;
      }

      // Build camion_id → estado map for popup status display
      const recMap: Record<string, string> = {};
      (recorridos ?? []).forEach((r) => {
        if (r.camion_id) recMap[r.camion_id] = r.estado;
      });
      setRecorridosMap(recMap);

      // Also load truck names for the popup header
      const { data: camionesData, error: errCamiones } = await supabase
        .from('camiones')
        .select('id, clave');
      if (!errCamiones) {
        const camMap: Record<string, string> = {};
        (camionesData ?? []).forEach((c) => { camMap[c.id] = c.clave; });
        setCamionesMap(camMap);
      }

      // No active trips with routes → leave rutas empty, map still works
      if (!recorridos || recorridos.length === 0) return;

      // Deduplicate ruta_ids (only those that exist) for polyline drawing
      const rutaIds = [
        ...new Set(
          recorridos
            .filter((r) => r.ruta_id != null)
            .map((r) => r.ruta_id as string)
        ),
      ];

      if (rutaIds.length === 0) return;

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

  // ── Sync markers whenever ubicaciones OR lookup maps change ──────────────
  // camionesMap / recorridosMap are loaded once; adding them as deps ensures
  // markers are re-rendered with full data after the initial fetch completes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const markers = markersRef.current;
    const activeIds = new Set<string>();

    for (const u of ubicaciones) {
      activeIds.add(u.id);
      const latlng: [number, number] = [u.latitud, u.longitud];

      const camionClave    = camionesMap[u.camion_id];
      const recorridoEstado = recorridosMap[u.camion_id];
      const stale = Date.now() - new Date(u.actualizado_en).getTime() > STALE_GPS_MS;

      const popup = buildPopup(u, camionClave, recorridoEstado);
      const icon  = buildTruckIcon(recorridoEstado, stale);

      if (markers.has(u.id)) {
        const marker = markers.get(u.id)!;
        marker.setLatLng(latlng);
        marker.setIcon(icon);
        marker.setPopupContent(popup);
      } else {
        const marker = L.marker(latlng, { icon })
          .addTo(map)
          .bindPopup(popup, { maxWidth: 230 });
        markers.set(u.id, marker);
      }
    }

    // Remove markers for trucks no longer in ubicaciones_actuales
    markers.forEach((marker, id) => {
      if (!activeIds.has(id)) {
        marker.remove();
        markers.delete(id);
      }
    });
  }, [ubicaciones, camionesMap, recorridosMap]);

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
