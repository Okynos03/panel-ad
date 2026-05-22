import { Search, Plus, Map, Truck, Activity, MoreVertical, X, Settings, Calendar, History, Eye } from 'lucide-react';

export default function RutasPage() {
  return (
    <div className="flex h-[calc(100vh-var(--topbar-height))] -mx-8 -my-6">
      {/* Main Content - Table */}
      <div className="flex-1 flex flex-col min-w-0 bg-gray-50/50 p-8 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--rc-blue-800)]">Rutas</h1>
            <p className="text-sm text-gray-500 mt-1">Gestión y monitoreo de rutas de recolección</p>
          </div>
          <button className="flex items-center gap-2 bg-[var(--rc-blue-600)] hover:bg-[var(--rc-blue-700)] text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm shadow-blue-900/10">
            <Plus size={18} /> Nueva ruta
          </button>
        </div>

        {/* Table Controls */}
        <div className="bg-white p-4 rounded-t-2xl border border-gray-200 border-b-0 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Buscar por ID, zona o estado..." 
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--rc-blue-500)]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">Filtros</button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-b-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm whitespace-nowrap">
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
              {/* Active Row (Selected) */}
              <tr className="bg-[var(--rc-blue-50)]/50 hover:bg-[var(--rc-blue-50)] transition-colors cursor-pointer relative">
                <td className="px-6 py-4 font-semibold text-[var(--rc-blue-800)]">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--rc-blue-600)] rounded-r-md"></div>
                  RT-001
                </td>
                <td className="px-6 py-4 text-gray-600">Centro Histórico</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--rc-green-50)] text-[var(--rc-green-700)] border border-[var(--rc-green-100)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--rc-green-500)]"></span> Activa
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold ring-2 ring-white">C1</div>
                    <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold ring-2 ring-white -ml-3">C3</div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="w-[75%] h-full bg-[var(--rc-green-500)] rounded-full"></div>
                    </div>
                    <span className="text-xs font-medium text-gray-600">75%</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-gray-400 hover:text-[var(--rc-blue-600)] p-1"><MoreVertical size={16} /></button>
                </td>
              </tr>
              {/* Other Rows */}
              {[
                { id: "RT-002", zona: "Norte - Álamos", estado: "Pendiente", progreso: 0, color: "gray" },
                { id: "RT-003", zona: "Sur - Arboledas", estado: "En curso", progreso: 30, color: "blue" },
                { id: "RT-004", zona: "Este - Zona Industrial", estado: "Completada", progreso: 100, color: "green" },
                { id: "RT-005", zona: "Oeste - Las Flores", estado: "Retraso", progreso: 45, color: "orange" },
              ].map((row) => (
                <tr key={row.id} className="hover:bg-gray-50 transition-colors cursor-pointer">
                  <td className="px-6 py-4 font-medium text-gray-700">{row.id}</td>
                  <td className="px-6 py-4 text-gray-600">{row.zona}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-${row.color}-50 text-${row.color}-700 border border-${row.color}-100`}>
                      <span className={`w-1.5 h-1.5 rounded-full bg-${row.color}-500`}></span> {row.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="w-7 h-7 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-bold ring-2 ring-white">C{Math.floor(Math.random() * 9) + 1}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`w-[${row.progreso}%] h-full ${row.progreso === 100 ? 'bg-[var(--rc-green-500)]' : 'bg-[var(--rc-blue-500)]'} rounded-full`} style={{ width: `${row.progreso}%`}}></div>
                      </div>
                      <span className="text-xs font-medium text-gray-600">{row.progreso}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-gray-400 hover:text-[var(--rc-blue-600)] p-1"><MoreVertical size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right Sidebar - Route Detail Panel */}
      <div className="w-[400px] bg-white border-l border-gray-200 flex flex-col shrink-0 shadow-[-4px_0_24px_-12px_rgba(0,0,0,0.1)] z-10 relative">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-[var(--rc-blue-800)] flex items-center gap-2">
              Detalle de Ruta <span className="bg-[var(--rc-blue-50)] text-[var(--rc-blue-600)] px-2 py-0.5 rounded text-sm">RT-001</span>
            </h2>
            <p className="text-sm text-gray-500 mt-1">Centro Histórico</p>
          </div>
          <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-6 gap-6 text-sm font-medium">
          <button className="py-4 border-b-2 border-[var(--rc-blue-600)] text-[var(--rc-blue-600)]">
            Información General
          </button>
          <button className="py-4 border-b-2 border-transparent text-gray-500 hover:text-gray-800">
            Vehículos (2)
          </button>
          <button className="py-4 border-b-2 border-transparent text-gray-500 hover:text-gray-800">
            Historial
          </button>
        </div>

        {/* Panel Content */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          
          {/* Status Banner */}
          <div className="bg-[var(--rc-green-50)] border border-[var(--rc-green-100)] rounded-xl p-4 flex items-start gap-3">
            <div className="mt-0.5 w-2 h-2 rounded-full bg-[var(--rc-green-500)] animate-pulse shadow-[0_0_0_4px_var(--rc-green-100)]"></div>
            <div>
              <h4 className="text-sm font-bold text-[var(--rc-green-800)]">Ruta Activa y en tiempo</h4>
              <p className="text-xs text-[var(--rc-green-700)] mt-1">Última actualización de GPS hace 12 segundos.</p>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <span className="text-xs text-gray-500 block mb-1">Horario programado</span>
              <span className="text-sm font-semibold text-[var(--rc-blue-900)]">06:00 - 14:00</span>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <span className="text-xs text-gray-500 block mb-1">Puntos de recolección</span>
              <span className="text-sm font-semibold text-[var(--rc-blue-900)]">142 paradas</span>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <span className="text-xs text-gray-500 block mb-1">Distancia estimada</span>
              <span className="text-sm font-semibold text-[var(--rc-blue-900)]">18.5 km</span>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <span className="text-xs text-gray-500 block mb-1">Frecuencia</span>
              <span className="text-sm font-semibold text-[var(--rc-blue-900)]">L - M - V</span>
            </div>
          </div>

          <div className="h-px bg-gray-100 w-full my-2"></div>

          {/* Mini Map Placeholder */}
          <div>
            <h3 className="text-sm font-bold text-[var(--rc-blue-800)] mb-3 flex items-center gap-2">
              <Map size={16} /> Mapa del recorrido
            </h3>
            <div className="w-full h-48 bg-gray-100 rounded-xl border border-gray-200 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #0f2a71 1px, transparent 1px)', backgroundSize: '10px 10px' }}></div>
              <button className="relative z-10 flex items-center gap-2 bg-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm border border-gray-200 text-[var(--rc-blue-600)] hover:bg-gray-50">
                <Eye size={16} /> Ver mapa completo
              </button>
            </div>
          </div>

          <div className="mt-auto pt-6 flex gap-3">
            <button className="flex-1 flex items-center justify-center gap-2 bg-[var(--rc-blue-50)] text-[var(--rc-blue-700)] px-4 py-2.5 rounded-lg font-medium hover:bg-[var(--rc-blue-100)] transition-colors">
              <Settings size={16} /> Editar
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 border border-gray-200 text-gray-700 px-4 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors">
              Suspender
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
