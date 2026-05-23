-- ============================================================
-- SEED DEMO — gps_carrito
-- Rutas simuladas en Celaya, Guanajuato.
--
-- Ejecutar en Supabase Dashboard → SQL Editor, o con:
--   psql $DATABASE_URL -f db/seeds/gps_carrito_demo.sql
--
-- Dos carritos de demo:
--   Carrito A  camion_id = '00000000-0000-0000-0000-000000000001'
--              Ruta: Plaza Principal → Av. López Mateos → Zona Norte
--   Carrito B  camion_id = '00000000-0000-0000-0000-000000000002'
--              Ruta: Zona Industrial → Centro → Hospital General
--
-- Los timestamps están distribuidos hacia atrás desde NOW()
-- para que aparezcan dentro de la ventana de 6 horas del trail.
-- ============================================================

-- Limpiar datos de demo previos (IDs controlados)
DELETE FROM public.gps_carrito
WHERE camion_id IN (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002'
);

-- ── CARRITO A — Centro → Norte (20 puntos, ~5 min entre cada uno) ─────────
INSERT INTO public.gps_carrito (camion_id, lat, lng, speed, altitude, satellites, fuente, creado_en)
VALUES
  ('00000000-0000-0000-0000-000000000001', 20.5223, -100.8122,  0.0, 1760, 8, 'demo', NOW() - INTERVAL '95 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5230, -100.8130, 18.5, 1761, 9, 'demo', NOW() - INTERVAL '90 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5238, -100.8140, 22.0, 1762, 9, 'demo', NOW() - INTERVAL '85 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5248, -100.8152, 25.0, 1763, 8, 'demo', NOW() - INTERVAL '80 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5260, -100.8163, 28.5, 1762, 9, 'demo', NOW() - INTERVAL '75 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5272, -100.8172, 20.0, 1762, 8, 'demo', NOW() - INTERVAL '70 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5285, -100.8178, 15.0, 1761, 9, 'demo', NOW() - INTERVAL '65 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5300, -100.8182, 22.0, 1762, 9, 'demo', NOW() - INTERVAL '60 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5315, -100.8184, 25.5, 1763, 8, 'demo', NOW() - INTERVAL '55 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5330, -100.8185, 28.0, 1762, 9, 'demo', NOW() - INTERVAL '50 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5345, -100.8186, 22.0, 1762, 9, 'demo', NOW() - INTERVAL '45 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5360, -100.8187, 18.0, 1761, 8, 'demo', NOW() - INTERVAL '40 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5374, -100.8190, 24.5, 1762, 9, 'demo', NOW() - INTERVAL '35 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5387, -100.8192, 26.0, 1762, 9, 'demo', NOW() - INTERVAL '30 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5400, -100.8195, 20.0, 1763, 8, 'demo', NOW() - INTERVAL '25 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5412, -100.8196, 18.5, 1762, 9, 'demo', NOW() - INTERVAL '20 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5420, -100.8194, 15.0, 1761, 9, 'demo', NOW() - INTERVAL '15 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5428, -100.8190, 12.0, 1762, 8, 'demo', NOW() - INTERVAL '10 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5432, -100.8185, 10.0, 1762, 9, 'demo', NOW() - INTERVAL '5 minutes'),
  ('00000000-0000-0000-0000-000000000001', 20.5435, -100.8180,  8.0, 1762, 9, 'demo', NOW() - INTERVAL '1 minute');

-- ── CARRITO B — Zona Industrial → Centro → Hospital (20 puntos) ──────────
INSERT INTO public.gps_carrito (camion_id, lat, lng, speed, altitude, satellites, fuente, creado_en)
VALUES
  ('00000000-0000-0000-0000-000000000002', 20.5100, -100.8310,  0.0, 1758, 7, 'demo', NOW() - INTERVAL '95 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5108, -100.8295, 20.0, 1759, 8, 'demo', NOW() - INTERVAL '90 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5118, -100.8278, 24.0, 1760, 8, 'demo', NOW() - INTERVAL '85 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5130, -100.8262, 28.0, 1760, 9, 'demo', NOW() - INTERVAL '80 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5142, -100.8248, 26.5, 1761, 9, 'demo', NOW() - INTERVAL '75 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5155, -100.8234, 22.0, 1761, 8, 'demo', NOW() - INTERVAL '70 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5165, -100.8218, 20.0, 1762, 9, 'demo', NOW() - INTERVAL '65 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5175, -100.8200, 25.0, 1762, 9, 'demo', NOW() - INTERVAL '60 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5185, -100.8185, 28.0, 1761, 8, 'demo', NOW() - INTERVAL '55 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5195, -100.8170, 26.0, 1762, 9, 'demo', NOW() - INTERVAL '50 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5200, -100.8155, 22.0, 1762, 9, 'demo', NOW() - INTERVAL '45 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5208, -100.8142, 18.0, 1761, 8, 'demo', NOW() - INTERVAL '40 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5215, -100.8130, 20.0, 1762, 9, 'demo', NOW() - INTERVAL '35 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5218, -100.8118, 15.0, 1761, 9, 'demo', NOW() - INTERVAL '30 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5215, -100.8104, 18.0, 1762, 8, 'demo', NOW() - INTERVAL '25 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5210, -100.8092, 22.0, 1762, 9, 'demo', NOW() - INTERVAL '20 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5200, -100.8082, 20.0, 1761, 9, 'demo', NOW() - INTERVAL '15 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5188, -100.8074, 16.0, 1762, 8, 'demo', NOW() - INTERVAL '10 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5175, -100.8068, 12.0, 1761, 9, 'demo', NOW() - INTERVAL '5 minutes'),
  ('00000000-0000-0000-0000-000000000002', 20.5163, -100.8065,  8.0, 1761, 9, 'demo', NOW() - INTERVAL '1 minute');

-- Verificar
SELECT
  camion_id,
  count(*)     AS puntos,
  min(creado_en) AS primer_punto,
  max(creado_en) AS ultimo_punto
FROM public.gps_carrito
WHERE camion_id IN (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002'
)
GROUP BY camion_id
ORDER BY camion_id;
