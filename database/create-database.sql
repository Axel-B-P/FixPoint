-- Crear base de datos
CREATE DATABASE FixpointDB;
GO

USE FixpointDB;
GO

-- Tabla de Clientes
CREATE TABLE Clientes (
    ClienteID INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    Apellido NVARCHAR(100) NOT NULL,
    Telefono NVARCHAR(20),
    Email NVARCHAR(100),
    Direccion NVARCHAR(200),
    FechaRegistro DATETIME DEFAULT GETDATE()
);

-- Tabla de Vehículos
CREATE TABLE Vehiculos (
    VehiculoID INT IDENTITY(1,1) PRIMARY KEY,
    ClienteID INT FOREIGN KEY REFERENCES Clientes(ClienteID),
    Marca NVARCHAR(50) NOT NULL,
    Modelo NVARCHAR(50) NOT NULL,
    Año INT,
    Placa NVARCHAR(20) UNIQUE,
    Color NVARCHAR(30),
    Kilometraje INT,
    FechaRegistro DATETIME DEFAULT GETDATE()
);

-- Tabla de Intervenciones
CREATE TABLE Intervenciones (
    IntervencionID INT IDENTITY(1,1) PRIMARY KEY,
    VehiculoID INT FOREIGN KEY REFERENCES Vehiculos(VehiculoID),
    Descripcion NVARCHAR(500) NOT NULL,
    Estado NVARCHAR(20) DEFAULT 'Pendiente',
    FechaInicio DATETIME DEFAULT GETDATE(),
    FechaFin DATETIME,
    Costo DECIMAL(10,2),
    Mecanico NVARCHAR(100)
);

-- Tabla de Gastos
CREATE TABLE Gastos (
    GastoID INT IDENTITY(1,1) PRIMARY KEY,
    Descripcion NVARCHAR(200) NOT NULL,
    Monto DECIMAL(10,2) NOT NULL,
    Categoria NVARCHAR(50),
    Fecha DATETIME DEFAULT GETDATE()
);

-- Insertar datos de ejemplo
INSERT INTO Clientes (Nombre, Apellido, Telefono, Email, Direccion) VALUES
('Juan', 'Pérez', '555-0123', 'juan.perez@email.com', 'Calle 123, Ciudad'),
('María', 'González', '555-0456', 'maria.gonzalez@email.com', 'Avenida 456, Ciudad'),
('Carlos', 'Rodríguez', '555-0789', 'carlos.rodriguez@email.com', 'Plaza 789, Ciudad');

INSERT INTO Vehiculos (ClienteID, Marca, Modelo, Año, Placa, Color, Kilometraje) VALUES
(1, 'Toyota', 'Corolla', 2020, 'ABC-123', 'Blanco', 25000),
(2, 'Honda', 'Civic', 2019, 'DEF-456', 'Negro', 30000),
(3, 'Nissan', 'Sentra', 2021, 'GHI-789', 'Azul', 15000);

INSERT INTO Intervenciones (VehiculoID, Descripcion, Estado, Costo, Mecanico) VALUES
(1, 'Cambio de aceite y filtro', 'Completado', 150.00, 'Pedro Martínez'),
(2, 'Reparación de frenos', 'En Proceso', 300.00, 'Ana López'),
(3, 'Mantenimiento general', 'Pendiente', 200.00, 'Luis García');
