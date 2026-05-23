import { type NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * GET /api/admin/reportes?tipo=X&formato=csv
 *
 * Tipos soportados:
 *   colonias            → tabla colonias
 *   rutas               → rutas + colonias vinculadas + vehículos activos
 *   reportes_ciudadanos → tabla reportes_ciudadanos (con colonia)
 *   reportes_chofer     → tabla reportes_chofer
 *   gps_carrito         → últimas 500 entradas de gps_carrito
 *
 * Si formato=csv (o no se especifica) devuelve text/csv con Content-Disposition.
 * Si formato=json devuelve JSON normal.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tipo    = searchParams.get('tipo') ?? '';
  const formato = searchParams.get('formato') ?? 'csv';

  const supabase = createAdminClient();

  try {
    let headers: string[] = [];
    let rows: string[][]   = [];
    let filename = 'reporte.csv';

    // ── Colonias ────────────────────────────────────────────────────────
    if (tipo === 'colonias') {
      filename = 'colonias.csv';
      const { data, error } = await supabase
        .from('colonias')
        .select('id, nombre, descripcion, latitud, longitud, activa, creado_en')
        .order('nombre', { ascending: true });

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      headers = ['ID', 'Nombre', 'Descripción', 'Latitud', 'Longitud', 'Activa', 'Creado en'];
      rows = (data ?? []).map((r) => [
        r.id,
        r.nombre,
        r.descripcion ?? '',
        r.latitud  != null ? String(r.latitud)  : '',
        r.longitud != null ? String(r.longitud) : '',
        r.activa ? 'Sí' : 'No',
        new Date(r.creado_en).toLocaleString('es-MX'),
      ]);

    // ── Reportes ciudadanos ──────────────────────────────────────────────
    } else if (tipo === 'reportes_ciudadanos') {
      filename = 'reportes_ciudadanos.csv';
      const { data, error } = await supabase
        .from('reportes_ciudadanos')
        .select('id, tipo, estado, descripcion, creado_en, colonias(nombre)')
        .order('creado_en', { ascending: false })
        .limit(1000);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      headers = ['ID', 'Tipo', 'Estado', 'Descripción', 'Colonia', 'Creado en'];
      rows = (data ?? []).map((r: any) => [
        r.id,
        r.tipo   ?? '',
        r.estado ?? '',
        r.descripcion ?? '',
        r.colonias?.nombre ?? '',
        new Date(r.creado_en).toLocaleString('es-MX'),
      ]);

    // ── Reportes chofer ──────────────────────────────────────────────────
    } else if (tipo === 'reportes_chofer') {
      filename = 'reportes_chofer.csv';
      const { data, error } = await supabase
        .from('reportes_chofer')
        .select('id, tipo, titulo, descripcion, estado, latitud, longitud, creado_en')
        .order('creado_en', { ascending: false })
        .limit(1000);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      headers = ['ID', 'Tipo', 'Título', 'Descripción', 'Estado', 'Latitud', 'Longitud', 'Creado en'];
      rows = (data ?? []).map((r) => [
        r.id,
        r.tipo       ?? '',
        r.titulo     ?? '',
        r.descripcion ?? '',
        r.estado     ?? '',
        r.latitud  != null ? String(r.latitud)  : '',
        r.longitud != null ? String(r.longitud) : '',
        new Date(r.creado_en).toLocaleString('es-MX'),
      ]);

    // ── GPS carrito ──────────────────────────────────────────────────────
    } else if (tipo === 'gps_carrito') {
      filename = 'gps_carrito.csv';
      const { data, error } = await supabase
        .from('gps_carrito')
        .select('id, camion_id, lat, lng, speed, fuente, creado_en')
        .order('creado_en', { ascending: false })
        .limit(500);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      headers = ['ID', 'Camión ID', 'Latitud', 'Longitud', 'Velocidad (km/h)', 'Fuente', 'Creado en'];
      rows = (data ?? []).map((r: any) => [
        r.id,
        r.camion_id ?? '',
        String(r.lat),
        String(r.lng),
        r.speed != null ? String(r.speed) : '',
        r.fuente ?? '',
        new Date(r.creado_en).toLocaleString('es-MX'),
      ]);

    // ── Rutas con colonias y vehículos ──────────────────────────────────
    } else if (tipo === 'rutas') {
      filename = 'rutas.csv';

      // Query 1: rutas + colonias vinculadas
      const { data: rutasData, error: rutasErr } = await supabase
        .from('rutas')
        .select('id, route_id, nombre, estado, activo, colonia_rutas(activo, colonias(nombre))')
        .order('route_id', { ascending: true });

      if (rutasErr) return NextResponse.json({ error: rutasErr.message }, { status: 500 });

      // Query 2: recorridos activos + clave de camión, agrupados por ruta_id
      const { data: recorridosData } = await supabase
        .from('recorridos')
        .select('ruta_id, camiones(clave)')
        .in('estado', ['en_ruta', 'pausado', 'programado']);

      // Construir mapa ruta_id → claves de camiones (dedupadas)
      const camionesMap = new Map<string, Set<string>>();
      for (const rec of (recorridosData ?? []) as any[]) {
        if (!rec.ruta_id) continue;
        if (!camionesMap.has(rec.ruta_id)) camionesMap.set(rec.ruta_id, new Set());
        const clave = rec.camiones?.clave;
        if (clave) camionesMap.get(rec.ruta_id)!.add(clave);
      }

      headers = [
        'ID Ruta', 'Nombre / Zona', 'Estado', 'Activa',
        'Colonias asociadas', 'Cantidad de colonias', 'Vehículos asignados',
      ];

      rows = (rutasData ?? []).map((r: any) => {
        // Colonias activas vinculadas a esta ruta
        const coloniasActivas: string[] = (r.colonia_rutas ?? [])
          .filter((cr: any) => cr.activo !== false)
          .map((cr: any) => cr.colonias?.nombre ?? '')
          .filter(Boolean);

        const camiones = camionesMap.get(r.id);
        const vehiculos = camiones && camiones.size > 0
          ? Array.from(camiones).join(', ')
          : '';

        return [
          r.route_id ?? r.id,
          r.nombre   ?? '',
          r.estado   ?? '',
          r.activo   ? 'Sí' : 'No',
          coloniasActivas.join(', '),
          String(coloniasActivas.length),
          vehiculos,
        ];
      });

    } else {
      return NextResponse.json(
        { error: `Tipo no soportado: "${tipo}". Usa: colonias, rutas, reportes_ciudadanos, reportes_chofer, gps_carrito` },
        { status: 400 },
      );
    }

    // ── Serializar a CSV ────────────────────────────────────────────────
    if (formato === 'json') {
      return NextResponse.json({ headers, rows, total: rows.length });
    }

    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csvLines = [
      headers.map(escape).join(','),
      ...rows.map((row) => row.map(escape).join(',')),
    ];
    const csv = '﻿' + csvLines.join('\r\n'); // BOM for Excel UTF-8

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type':        'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control':       'no-store',
      },
    });

  } catch (err: any) {
    console.error('[/api/admin/reportes] Error:', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
