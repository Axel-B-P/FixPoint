-- ============================================
-- SCRIPT DE OPTIMIZACIÓN DE ÍNDICES
-- Taller Mecánico - Performance Optimization
-- ============================================

-- Índices para la tabla clientes
CREATE INDEX IF NOT EXISTS idx_clientes_nombre ON clientes(nombre);
CREATE INDEX IF NOT EXISTS idx_clientes_created_at ON clientes(created_at);
CREATE INDEX IF NOT EXISTS idx_clientes_email ON clientes(email);

-- Índices para la tabla vehiculos
CREATE INDEX IF NOT EXISTS idx_vehiculos_cliente_id ON vehiculos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_vehiculos_marca_modelo ON vehiculos(marca, modelo);
CREATE INDEX IF NOT EXISTS idx_vehiculos_placa ON vehiculos(placa);
CREATE INDEX IF NOT EXISTS idx_vehiculos_created_at ON vehiculos(created_at);

-- Índices para la tabla intervenciones
CREATE INDEX IF NOT EXISTS idx_intervenciones_vehiculo_id ON intervenciones(vehiculo_id);
CREATE INDEX IF NOT EXISTS idx_intervenciones_estado ON intervenciones(estado);
CREATE INDEX IF NOT EXISTS idx_intervenciones_fecha_inicio ON intervenciones(fecha_inicio);
CREATE INDEX IF NOT EXISTS idx_intervenciones_mecanico ON intervenciones(mecanico);
CREATE INDEX IF NOT EXISTS idx_intervenciones_estado_fecha ON intervenciones(estado, fecha_inicio);

-- Índices para la tabla gastos
CREATE INDEX IF NOT EXISTS idx_gastos_fecha ON gastos(fecha);
CREATE INDEX IF NOT EXISTS idx_gastos_categoria ON gastos(categoria);
CREATE INDEX IF NOT EXISTS idx_gastos_fecha_categoria ON gastos(fecha, categoria);

-- Índices para la tabla facturas
CREATE INDEX IF NOT EXISTS idx_facturas_cliente_id ON facturas(cliente_id);
CREATE INDEX IF NOT EXISTS idx_facturas_fecha ON facturas(fecha);
CREATE INDEX IF NOT EXISTS idx_facturas_estado ON facturas(estado);
CREATE INDEX IF NOT EXISTS idx_facturas_numero_factura ON facturas(numero_factura);
CREATE INDEX IF NOT EXISTS idx_facturas_estado_fecha ON facturas(estado, fecha);

-- Índices compuestos para consultas de reportes (más eficientes)
CREATE INDEX IF NOT EXISTS idx_facturas_reportes ON facturas(estado, fecha, total) WHERE estado = 'Pagada';
CREATE INDEX IF NOT EXISTS idx_intervenciones_reportes ON intervenciones(estado, fecha_inicio, costo) WHERE estado = 'Completado';

-- Actualizar estadísticas para el optimizador de consultas
ANALYZE clientes;
ANALYZE vehiculos;
ANALYZE intervenciones;
ANALYZE gastos;
ANALYZE facturas;

-- Verificar que los índices se crearon correctamente
SELECT 
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename IN ('clientes', 'vehiculos', 'intervenciones', 'gastos', 'facturas')
ORDER BY tablename, indexname;
