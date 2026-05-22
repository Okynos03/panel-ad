import { withAuth, jsonOk, jsonCreated, jsonError } from '@/lib/api-helpers';
import { createClient } from '@/lib/supabase/server';

// GET /api/admin/rutas/[rutaId]/posiciones
export const GET = withAuth(async (_request, context, _user) => {
  const { rutaId } = await context.params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('ruta_posiciones')
    .select('*')
    .eq('ruta_id', rutaId)
    .order('position_id');

  if (error) return jsonError(error.message, 500);
  return jsonOk({ data: data ?? [] });
});

// POST /api/admin/rutas/[rutaId]/posiciones
export const POST = withAuth(async (request, context, _user) => {
  const { rutaId } = await context.params;
  const body = await request.json();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('ruta_posiciones')
    .insert({
      ruta_id: rutaId,
      position_id: body.positionId,
      latitud: body.latitud,
      longitud: body.longitud,
      velocidad_referencia_kmh: body.velocidadReferenciaKmh,
      es_base_salida: body.esBaseSalida ?? false,
      es_punto_proximidad: body.esPuntoProximidad ?? false,
      es_retorno_base: body.esRetornoBase ?? false,
      descripcion: body.descripcion,
    })
    .select()
    .single();

  if (error) return jsonError(error.message, 400);
  return jsonCreated(data);
});
