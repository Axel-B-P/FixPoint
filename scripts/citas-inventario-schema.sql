-- Crear tabla de citas
CREATE TABLE IF NOT EXISTS citas (
  id SERIAL PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  descripcion TEXT NOT NULL,
  estado VARCHAR(20) DEFAULT 'Programada' CHECK (estado IN ('Programada', 'Confirmada', 'En Proceso', 'Completada', 'Cancelada')),
  mecanico VARCHAR(100),
  notas TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla de inventario
CREATE TABLE IF NOT EXISTS inventario (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(200) NOT NULL,
  categoria VARCHAR(100) NOT NULL,
  stock_actual INTEGER NOT NULL DEFAULT 0,
  stock_minimo INTEGER NOT NULL DEFAULT 5,
  stock_maximo INTEGER NOT NULL DEFAULT 100,
  precio_unitario DECIMAL(10,2) NOT NULL DEFAULT 0,
  proveedor VARCHAR(200),
  ubicacion VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_citas_fecha ON citas(fecha);
CREATE INDEX IF NOT EXISTS idx_citas_estado ON citas(estado);
CREATE INDEX IF NOT EXISTS idx_citas_cliente ON citas(cliente_id);
CREATE INDEX IF NOT EXISTS idx_citas_vehiculo ON citas(vehiculo_id);

CREATE INDEX IF NOT EXISTS idx_inventario_categoria ON inventario(categoria);
CREATE INDEX IF NOT EXISTS idx_inventario_stock ON inventario(stock_actual);
CREATE INDEX IF NOT EXISTS idx_inventario_nombre ON inventario(nombre);

-- Insertar datos de ejemplo para citas
INSERT INTO citas (cliente_id, vehiculo_id, fecha, hora, descripcion, estado, mecanico) VALUES
(1, 1, CURRENT_DATE + INTERVAL '1 day', '10:00:00', 'Mantenimiento preventivo', 'Programada', 'Carlos Méndez'),
(2, 2, CURRENT_DATE + INTERVAL '1 day', '14:30:00', 'Revisión de suspensión', 'Confirmada', 'Ana García'),
(3, 3, CURRENT_DATE + INTERVAL '2 days', '09:15:00', 'Cambio de batería', 'Programada', 'Luis Rodríguez'),
(1, 1, CURRENT_DATE + INTERVAL '3 days', '11:00:00', 'Cambio de aceite', 'Programada', 'Carlos Méndez'),
(4, 4, CURRENT_DATE + INTERVAL '4 days', '15:45:00', 'Diagnóstico general', 'Programada', 'María López')
ON CONFLICT DO NOTHING;

-- Insertar datos de ejemplo para inventario
INSERT INTO inventario (nombre, categoria, stock_actual, stock_minimo, stock_maximo, precio_unitario, proveedor, ubicacion) VALUES
('Filtros de aceite', 'Filtros', 5, 10, 50, 1500.00, 'Repuestos SA', 'Estante A1'),
('Pastillas de freno', 'Frenos', 8, 15, 60, 3500.00, 'Frenos Pro', 'Estante B2'),
('Aceite sintético 5W-30', 'Aceites', 45, 20, 100, 2800.00, 'Lubricantes Total', 'Depósito C1'),
('Bujías NGK', 'Eléctrico', 25, 12, 80, 800.00, 'Eléctricos Díaz', 'Estante D3'),
('Amortiguadores delanteros', 'Suspensión', 3, 8, 30, 15000.00, 'Suspensión Plus', 'Almacén E1'),
('Correa de distribución', 'Motor', 12, 6, 40, 4500.00, 'Motores García', 'Estante F2'),
('Líquido de frenos DOT 4', 'Frenos', 18, 10, 50, 1200.00, 'Frenos Pro', 'Estante B1'),
('Filtro de aire', 'Filtros', 22, 15, 70, 900.00, 'Repuestos SA', 'Estante A2'),
('Batería 12V 60Ah', 'Eléctrico', 6, 5, 25, 25000.00, 'Baterías Express', 'Almacén G1'),
('Neumáticos 185/65R15', 'Neumáticos', 16, 8, 40, 18000.00, 'Neumáticos del Sur', 'Depósito H1')
ON CONFLICT DO NOTHING;

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para actualizar updated_at
CREATE TRIGGER update_citas_updated_at BEFORE UPDATE ON citas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inventario_updated_at BEFORE UPDATE ON inventario
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comentarios para documentación
COMMENT ON TABLE citas IS 'Tabla para gestionar las citas programadas con clientes';
COMMENT ON TABLE inventario IS 'Tabla para gestionar el inventario de repuestos y materiales';

COMMENT ON COLUMN citas.estado IS 'Estado de la cita: Programada, Confirmada, En Proceso, Completada, Cancelada';
COMMENT ON COLUMN inventario.stock_actual IS 'Cantidad actual en stock';
COMMENT ON COLUMN inventario.stock_minimo IS 'Cantidad mínima antes de generar alerta';
COMMENT ON COLUMN inventario.stock_maximo IS 'Cantidad máxima recomendada en stock';
