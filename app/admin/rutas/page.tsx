'use client';

/**
 * RutasPage
 * ─────────
 * TODO: Conectar a /api/admin/recorridos (o tabla `recorridos`) cuando se
 *       complete ese endpoint. Actualmente los datos son HARDCODEADOS para demo.
 *       Ver estructura de RutaDemo para saber qué campos exponer desde el backend.
 */

import { useState } from 'react';
import { Search, Plus, Map, MoreVertical, X, Settings } from 'lucide-react';
import MiniMapaClient from '@/components/admin/mapa/MiniMapaClient';
import GpsCarritoTable from '@/components/admin/gps/GpsCarritoTable';

// ── Tipos ─────────────────────────────────────────────────────────────────────
interface RutaDemo {
  id: string;
  zona: string;
  estado: string;
  estadoColor: 'green' | 'gray' | 'blue' | 'orange' | 'red';
  progreso: number;
  /** UUID del camión asignado. null = sin asignación. */
  camion_id: string | null;
  // Campos para panel de detalle
  horario: string;
  paradas: number;
  distancia: string;
  frecuencia: string;
  vehiculos: string[];
}

// ── Datos demo hardcodeados ───────────────────────────────────────────────────
// camion_id de RT-001 y RT-003 corresponden al seed en db/seeds/gps_carrito_demo.sql
const RUTAS_DEMO: RutaDemo[] = [
  {
    id: 'RT-001',
    zona: 'Centro Histórico',
    estado: 'Activa',
    estadoColor: 'green',
    progreso: 75,
    camion_id: '00000000-0000-0000-0000-000000000001',
    horario: '06:00 - 14:00',
    paradas: 142,
    distancia: '18.5 km',
    frecuencia: 'L - M - V',
    vehiculos: ['C1', 'C3'],
  },
  {
    id: 'RT-002',
    zona: 'Norte - Álamos',
    estado: 'Pendiente',
    estadoColor: 'gray',
    progreso: 0,
    camion_id: null,
    horario: '07:00 - 15:00',
    paradas: 98,
    distancia: '12.3 km',
    frecuencia: 'M - J - S',
    vehiculos: ['C5'],
  },
  {
    id: 'RT-003',
    zona: 'Sur - Arboledas',
    estado: 'En curso',
    estadoColor: 'blue',
    progreso: 30,
    camion_id: '00000000-0000-0000-0000-000000000002',
    horario: '08:00 - 16:00',
    paradas: 115,
    distancia: '15.2 km',
    frecuencia: 'L - X - V',
    vehiculos: ['C2'],
  },
  {
    id: 'RT-004',
    zona: 'Este - Zona Industrial',
    estado: 'Completada',
    estadoColor: 'green',
    progreso: 100,
    camion_id: null,
    horario: '06:00 - 12:00',
    paradas: 78,
    distancia: '10.8 km',
    frecuencia: 'L - M - X - J - V',
    vehiculos: ['C4'],
  },
  {
    id: 'RT-005',
    zona: 'Oeste - Las Flores',
    estado: 'Retraso',
    estadoColor: 'orange',
    progreso: 45,
    camion_id: null,
    horario: '07:30 - 15:30',
    paradas: 130,
    distancia: '17.1 km',
    frecuencia: 'M - J - S',
    vehiculos: ['C6'],
  },
];

// ── Helpers de color ──────────────────────────────────────────────────────────
const COLOR_MAP: Record<string, { badge: string; dot: string; banner: string; bannerText: string }> = {
  green:  { badge: 'bg-[var(--rc-green-50)] text-[var(--rc-green-700)] border-[var(--rc-green-100)]',  dot: 'bg-[var(--rc-green-500)]',  banner: 'bg-[var(--rc-green-50)] border-[var(--rc-green-100)]',  bannerText: 'text-[var(--rc-green-800)]' },
  blue:   { badge: 'bg-blue-50 text-blue-700 border-blue-100',   dot: 'bg-blue-500',   banner: 'bg-blue-50 border-blue-100',   bannerText: 'text-blue-800' },
  gray:   { badge: 'bg-gray-100 text-gray-600 border-gray-200',  dot: 'bg-gray-400',   banner: 'bg-gray-50 border-gray-200',   bannerText: 'text-gray-700' },
  orange: { badge: 'bg-orange-50 text-orange-700 border-orange-100', dot: 'bg-orange-500', banner: 'bg-orange-50 border-orange-100', bannerText: 'text-orange-800' },
  red:    { badge: 'bg-red-50 text-red-700 border-red-100',      dot: 'bg-red-500',    banner: 'bg-red-50 border-red-100',     bannerText: 'text-red-800' },
};

export default function RutasPage() {
  const [selectedRuta, setSelectedRuta] = useState<RutaDemo | null>(null);

  const c = selectedRuta ? COLOR_MAP[selectedRuta.estadoColor] : null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] xl:h-[calc(100vh-var(--topbar-height))] -mx-8 -my-6">

      {/* ── Panel izquierdo ────────────────────────────────────────────────── */}
      {/* min-h-0 es necesario para que overflow-y-auto funcione dentro de grid */}
      <div className="min-h-0 flex flex-col bg-gray-50/50 p-8 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--rc-blue-800)]">Rutas</h1>
            <p className="text-sm text-gray-500 mt-1">Gestión y monitoreo de rutas de recolección</p>
          </div>
          <button className="flex items-center gap-2 bg-[var(--rc-blue-600)] hover:bg-[var(--rc-blue-700)] text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm shadow-blue-900/10">
            <Plus size={18} /> Nueva ruta
          </button>
        </div>

        <div className="space-y-8">

        {/* ── Sección 1: Tabla de rutas administrativas ─────────────────── */}
        <section>

        {/* Controles */}
        <div className="bg-white p-4 rounded-t-2xl border border-gray-200 border-b-0 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Buscar por ID, zona o estado..."
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--rc-blue-500)]"
            />
          </div>
          <button className="px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
            Filtros
          </button>
        </div>

        {/* ── Tabla de rutas ──────────────────────────────────────────────── */}
        {/* overflow-x-auto evita que la tabla desborde el panel izquierdo     */}
        <div className="bg-white border border-gray-200 rounded-b-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-medium">
              <tr>
                <th className="px-6 py-3">ID RUTA</th>
                <th className="px-6 py-3">ZONA</th>
                <th className="px-6 py-3">ESTADO</th>
                <th className="px-6 py-3">VEHÍCULOS ASIGNADOS</th>
                <th className="px-6 py-3">PROGRESO</th>
                <th className="px-6 py-3 w-10">ACCIONES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {RUTAS_DEMO.map((ruta) => {
                const isSelected = selectedRuta?.id === ruta.id;
                const col = COLOR_MAP[ruta.estadoColor];
                return (
                  <tr
                    key={ruta.id}
                    onClick={() => setSelectedRuta(ruta)}
                    className={`transition-colors cursor-pointer relative ${
                      isSelected
                        ? 'bg-[var(--rc-blue-50)]/50 hover:bg-[var(--rc-blue-50)]'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <td className="px-6 py-4 font-semibold text-[var(--rc-blue-800)]">
                      {isSelected && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--rc-blue-600)] rounded-r-md" />
                      )}
                      {ruta.id}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{ruta.zona}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${col.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                        {ruta.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-0">
                        {ruta.vehiculos.map((v, i) => (
                          <div
                            key={v}
                            className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold ring-2 ring-white"
                            style={{ marginLeft: i === 0 ? 0 : '-8px' }}
                          >
                            {v}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${ruta.progreso === 100 ? 'bg-[var(--rc-green-500)]' : 'bg-[var(--rc-blue-500)]'}`}
                            style={{ width: `${ruta.progreso}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-gray-600">{ruta.progreso}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="text-gray-400 hover:text-[var(--rc-blue-600)] p-1"
                      >
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>

        </section>

        {/* ── Sección 2: Actividad GPS de carritos (demo / auditoría) ─────── */}
        <section>
          <GpsCarritoTable />
        </section>

        </div>

      </div>

      {/* ── Panel derecho ─────────────────────────────────────────────────── */}
      {/* min-h-0 + overflow-y-auto permiten scroll independiente en desktop  */}
      <div className="min-h-0 bg-white border-t xl:border-t-0 xl:border-l border-gray-200 flex flex-col overflow-y-auto shadow-[-4px_0_24px_-12px_rgba(0,0,0,0.1)] xl:z-10">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-[var(--rc-blue-800)] flex items-center gap-2">
              Detalle de Ruta
              {selectedRuta && (
                <span className="bg-[var(--rc-blue-50)] text-[var(--rc-blue-600)] px-2 py-0.5 rounded text-sm">
                  {selectedRuta.id}
                </span>
              )}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {selectedRuta ? selectedRuta.zona : 'Sin ruta seleccionada'}
            </p>
          </div>
          {selectedRuta && (
            <button
              onClick={() => setSelectedRuta(null)}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* ── Sin selección ─────────────────────────────────────────────── */}
        {!selectedRuta && (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center">
            <Map size={36} className="text-gray-200" />
            <p className="text-sm font-medium text-gray-400">
              Selecciona una ruta para ver el recorrido
            </p>
            <p className="text-xs text-gray-300">
              Haz clic en cualquier fila de la tabla
            </p>
          </div>
        )}

        {/* ── Con selección ─────────────────────────────────────────────── */}
        {selectedRuta && c && (
          <>
            {/* Tabs */}
            <div className="flex border-b border-gray-100 px-6 gap-6 text-sm font-medium">
              <button className="py-4 border-b-2 border-[var(--rc-blue-600)] text-[var(--rc-blue-600)]">
                Información General
              </button>
              <button className="py-4 border-b-2 border-transparent text-gray-500 hover:text-gray-800">
                Vehículos ({selectedRuta.vehiculos.length})
              </button>
              <button className="py-4 border-b-2 border-transparent text-gray-500 hover:text-gray-800">
                Historial
              </button>
            </div>

            {/* Contenido */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">

              {/* Banner de estado */}
              <div className={`border rounded-xl p-4 flex items-start gap-3 ${c.banner}`}>
                <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 animate-pulse ${
                  selectedRuta.estadoColor === 'green' ? 'bg-[var(--rc-green-500)] shadow-[0_0_0_4px_var(--rc-green-100)]' :
                  selectedRuta.estadoColor === 'blue'  ? 'bg-blue-500 shadow-[0_0_0_4px_#dbeafe]' :
                  selectedRuta.estadoColor === 'orange'? 'bg-orange-500 shadow-[0_0_0_4px_#ffedd5]' :
                  'bg-gray-400 shadow-[0_0_0_4px_#f3f4f6]'
                }`} />
                <div>
                  <h4 className={`text-sm font-bold ${c.bannerText}`}>
                    {selectedRuta.estado === 'Activa'    && 'Ruta activa y en tiempo'}
                    {selectedRuta.estado === 'En curso'  && 'Ruta en progreso'}
                    {selectedRuta.estado === 'Pendiente' && 'Ruta pendiente de inicio'}
                    {selectedRuta.estado === 'Completada'&& 'Ruta completada'}
                    {selectedRuta.estado === 'Retraso'   && 'Ruta con retraso'}
                  </h4>
                  <p className={`text-xs mt-1 ${c.bannerText} opacity-80`}>
                    Progreso actual: {selectedRuta.progreso}%
                  </p>
                </div>
              </div>

              {/* Grid de detalles */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Horario programado',   value: selectedRuta.horario },
                  { label: 'Puntos de recolección', value: `${selectedRuta.paradas} paradas` },
                  { label: 'Distancia estimada',   value: selectedRuta.distancia },
                  { label: 'Frecuencia',           value: selectedRuta.frecuencia },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <span className="text-xs text-gray-500 block mb-1">{item.label}</span>
                    <span className="text-sm font-semibold text-[var(--rc-blue-900)]">{item.value}</span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-gray-100 w-full" />

              {/* Mini Mapa */}
              <div>
                <h3 className="text-sm font-bold text-[var(--rc-blue-800)] mb-3 flex items-center gap-2">
                  <Map size={16} /> Mapa del recorrido
                </h3>
                <div className="w-full h-48 rounded-xl border border-gray-200 overflow-hidden relative bg-gray-50">
                  {!selectedRuta.camion_id ? (
                    <div className="flex items-center justify-center h-full px-6 text-center">
                      <p className="text-xs text-gray-400 font-medium">
                        Esta ruta no tiene un camión asignado.
                      </p>
                    </div>
                  ) : (
                    <MiniMapaClient camionId={selectedRuta.camion_id} />
                  )}
                </div>
              </div>

              {/* Acciones */}
              <div className="mt-auto pt-2 flex gap-3">
                <button className="flex-1 flex items-center justify-center gap-2 bg-[var(--rc-blue-50)] text-[var(--rc-blue-700)] px-4 py-2.5 rounded-lg font-medium hover:bg-[var(--rc-blue-100)] transition-colors">
                  <Settings size={16} /> Editar
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 border border-gray-200 text-gray-700 px-4 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                  Suspender
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
