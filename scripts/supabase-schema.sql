-- Eliminar tablas existentes si existen (en orden correcto por dependencias)
DROP TABLE IF EXISTS public.citas CASCADE;
DROP TABLE IF EXISTS public.inventario CASCADE;
DROP TABLE IF EXISTS public.facturas CASCADE;
DROP TABLE IF EXISTS public.gastos CASCADE;
DROP TABLE IF EXISTS public.intervenciones CASCADE;
DROP TABLE IF EXISTS public.vehiculos CASCADE;
DROP TABLE IF EXISTS public.clientes CASCADE;

-- Crear tabla clientes
CREATE TABLE public.clientes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(100),
    direccion TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla vehiculos
CREATE TABLE public.vehiculos (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES public.clientes(id) ON DELETE CASCADE,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    año INTEGER,
    placa VARCHAR(20) UNIQUE,
    vin VARCHAR(50),
    color VARCHAR(30),
    kilometraje INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla intervenciones
CREATE TABLE public.intervenciones (
    id SERIAL PRIMARY KEY,
    vehiculo_id INTEGER REFERENCES public.vehiculos(id) ON DELETE CASCADE,
    descripcion TEXT NOT NULL,
    estado VARCHAR(20) DEFAULT 'Pendiente',
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE,
    costo DECIMAL(10,2) DEFAULT 0,
    mecanico VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla gastos
CREATE TABLE public.gastos (
    id SERIAL PRIMARY KEY,
    descripcion TEXT NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    fecha DATE NOT NULL,
    proveedor VARCHAR(100),
    metodo_pago VARCHAR(30),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla facturas
CREATE TABLE public.facturas (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES public.clientes(id) ON DELETE CASCADE,
    numero_factura VARCHAR(50) UNIQUE NOT NULL,
    fecha DATE NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    impuestos DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    estado VARCHAR(20) DEFAULT 'Pendiente',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla citas
CREATE TABLE public.citas (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES public.clientes(id) ON DELETE CASCADE,
    vehiculo_id INTEGER REFERENCES public.vehiculos(id) ON DELETE CASCADE,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    descripcion TEXT,
    estado VARCHAR(20) DEFAULT 'Programada',
    mecanico VARCHAR(100),
    notas TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla inventario
CREATE TABLE public.inventario (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    categoria VARCHAR(50),
    stock_actual INTEGER NOT NULL DEFAULT 0,
    stock_minimo INTEGER NOT NULL DEFAULT 5,
    stock_maximo INTEGER NOT NULL DEFAULT 100,
    precio_unitario DECIMAL(10,2),
    proveedor VARCHAR(100),
    ubicacion VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar datos de ejemplo
INSERT INTO public.clientes (nombre, apellido, telefono, email, direccion) VALUES
('Juan', 'Pérez', '+1234567890', 'juan.perez@email.com', 'Calle 123, Ciudad'),
('María', 'González', '+1234567891', 'maria.gonzalez@email.com', 'Avenida 456, Ciudad'),
('Carlos', 'Rodríguez', '+1234567892', 'carlos.rodriguez@email.com', 'Plaza 789, Ciudad'),
('Ana', 'Martínez', '+1234567893', 'ana.martinez@email.com', 'Boulevard 321, Ciudad'),
('Luis', 'López', '+1234567894', 'luis.lopez@email.com', 'Carrera 654, Ciudad');

INSERT INTO public.vehiculos (cliente_id, marca, modelo, año, placa, color, kilometraje) VALUES
(1, 'Toyota', 'Corolla', 2020, 'ABC123', 'Blanco', 45000),
(2, 'Honda', 'Civic', 2019, 'DEF456', 'Negro', 52000),
(3, 'Ford', 'Focus', 2021, 'GHI789', 'Azul', 28000),
(4, 'Chevrolet', 'Cruze', 2018, 'JKL012', 'Rojo', 68000),
(5, 'Nissan', 'Sentra', 2022, 'MNO345', 'Gris', 15000);

INSERT INTO public.intervenciones (vehiculo_id, descripcion, estado, fecha_inicio, costo, mecanico) VALUES
(1, 'Cambio de aceite y filtros', 'Completado', '2024-01-15', 85.00, 'Miguel Ángel'),
(2, 'Reparación de frenos', 'En Proceso', '2024-01-20', 250.00, 'Roberto Sánchez'),
(3, 'Alineación y balanceo', 'Pendiente', '2024-01-25', 80.00, 'Luis Morales'),
(4, 'Cambio de batería', 'Completado', '2024-01-18', 125.00, 'Javier Gómez'),
(5, 'Revisión general', 'En Proceso', '2024-01-22', 125.00, 'Fernando López');

INSERT INTO public.gastos (descripcion, categoria, monto, fecha, proveedor, metodo_pago) VALUES
('Compra de herramientas', 'Equipamiento', 450.00, '2024-01-10', 'Ferretería Central', 'Efectivo'),
('Pago de electricidad', 'Servicios', 120.00, '2024-01-15', 'Empresa Eléctrica', 'Transferencia'),
('Aceites y lubricantes', 'Inventario', 280.00, '2024-01-12', 'Distribuidora Auto', 'Tarjeta'),
('Alquiler del local', 'Servicios', 800.00, '2024-01-01', 'Inmobiliaria XYZ', 'Transferencia'),
('Publicidad online', 'Marketing', 150.00, '2024-01-08', 'Google Ads', 'Tarjeta');

INSERT INTO public.facturas (cliente_id, numero_factura, fecha, subtotal, impuestos, total, estado) VALUES
(1, 'FAC-001', '2024-01-15', 85.00, 13.60, 98.60, 'Pagada'),
(4, 'FAC-002', '2024-01-18', 125.00, 20.00, 145.00, 'Pagada'),
(2, 'FAC-003', '2024-01-20', 250.00, 40.00, 290.00, 'Pendiente'),
(5, 'FAC-004', '2024-01-22', 125.00, 20.00, 145.00, 'Pendiente'),
(3, 'FAC-005', '2024-01-25', 80.00, 12.80, 92.80, 'Pendiente');

INSERT INTO public.citas (cliente_id, vehiculo_id, fecha, hora, descripcion, estado, mecanico, notas) VALUES
(1, 1, '2024-02-15', '09:00', 'Revisión de 50,000 km', 'Programada', 'Miguel Ángel', 'Mantenimiento preventivo'),
(2, 2, '2024-02-16', '11:00', 'Seguimiento reparación frenos', 'Confirmada', 'Roberto Sánchez', 'Verificar funcionamiento'),
(3, 3, '2024-02-17', '14:00', 'Alineación y balanceo', 'Programada', 'Luis Morales', 'Cliente reporta vibración'),
(4, 4, '2024-02-18', '10:00', 'Cambio de llantas', 'Programada', 'Javier Gómez', 'Traer llantas nuevas'),
(5, 5, '2024-02-19', '16:00', 'Entrega de vehículo', 'Confirmada', 'Fernando López', 'Revisión completada');

INSERT INTO public.inventario (nombre, descripcion, categoria, stock_actual, stock_minimo, precio_unitario, proveedor, ubicacion) VALUES
('Aceite 5W-30', 'Aceite sintético para motor', 'Lubricantes', 15, 10, 25.50, 'Distribuidora Auto', 'Estante A1'),
('Filtro de aire', 'Filtro de aire universal', 'Filtros', 8, 15, 12.00, 'Repuestos Central', 'Estante B2'),
('Pastillas de freno', 'Pastillas cerámicas delanteras', 'Frenos', 6, 10, 45.00, 'Frenos Pro', 'Estante C1'),
('Batería 12V', 'Batería libre mantenimiento', 'Eléctrico', 3, 5, 85.00, 'Baterías Plus', 'Almacén'),
('Bujías', 'Bujías de platino', 'Encendido', 20, 12, 8.50, 'Repuestos Central', 'Estante A2'),
('Llanta 185/65R15', 'Llanta radial para auto', 'Llantas', 2, 8, 120.00, 'Llantas Express', 'Almacén'),
('Refrigerante', 'Líquido refrigerante concentrado', 'Lubricantes', 12, 8, 18.00, 'Distribuidora Auto', 'Estante A1');

-- Crear índices para mejorar el rendimiento
CREATE INDEX idx_vehiculos_cliente_id ON public.vehiculos(cliente_id);
CREATE INDEX idx_intervenciones_vehiculo_id ON public.intervenciones(vehiculo_id);
CREATE INDEX idx_facturas_cliente_id ON public.facturas(cliente_id);
CREATE INDEX idx_citas_cliente_id ON public.citas(cliente_id);
CREATE INDEX idx_citas_vehiculo_id ON public.citas(vehiculo_id);
CREATE INDEX idx_citas_fecha ON public.citas(fecha);
CREATE INDEX idx_inventario_categoria ON public.inventario(categoria);
