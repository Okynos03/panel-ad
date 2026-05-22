import { type NextRequest } from 'next/server';
import { withAuth, jsonOk, jsonCreated, jsonError, getPaginationParams, buildPagination } from '@/lib/api-helpers';
import { createClient } from '@/lib/supabase/server';

// GET /api/admin/usuarios
export const GET = withAuth(async (request, _context, _user) => {
  const { page, limit, offset } = getPaginationParams(request);
  const searchParams = request.nextUrl.searchParams;
  const rol = searchParams.get('rol');
  const search = searchParams.get('search');
  const activo = searchParams.get('activo');

  const supabase = await createClient();

  let query = supabase.from('perfiles').select('*', { count: 'exact' });

  if (rol) query = query.eq('rol', rol);
  if (activo !== null && activo !== undefined) query = query.eq('activo', activo === 'true');
  if (search) query = query.or(`nombre.ilike.%${search}%,correo.ilike.%${search}%,apellidos.ilike.%${search}%`);

  query = query.range(offset, offset + limit - 1).order('creado_en', { ascending: false });

  const { data, count, error } = await query;

  if (error) return jsonError(error.message, 500);

  return jsonOk({
    data: data ?? [],
    pagination: buildPagination(page, limit, count ?? 0),
  });
});

// POST /api/admin/usuarios
export const POST = withAuth(async (request, _context, _user) => {
  const body = await request.json();
  const { nombre, apellidos, correo, telefono, rol, password, activo } = body;

  if (!nombre || !correo || !rol) {
    return jsonError('nombre, correo y rol son requeridos', 400);
  }

  // TODO: Use createAdminClient() with service role to create auth user
  // then insert profile in perfiles table

  return jsonCreated({
    id: 'TODO',
    nombre,
    apellidos,
    correo,
    telefono,
    rol,
    activo: activo ?? true,
  });
});
