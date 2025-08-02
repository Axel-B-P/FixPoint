<%@ Page Language="VB" AutoEventWireup="false" CodeFile="Default.aspx.vb" Inherits="_Default" %>

<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>Fixpoint - Sistema de Gestión Automotriz</title>
    <link href="styles/main.css" rel="stylesheet" type="text/css" />
</head>
<body>
    <form id="form1" runat="server">
        <div class="container">
            <header class="header">
                <h1>🔧 Fixpoint</h1>
                <p>Sistema de Gestión para Talleres Automotrices</p>
            </header>

            <nav class="navigation">
                <asp:Button ID="btnClientes" runat="server" Text="Clientes" CssClass="nav-btn" />
                <asp:Button ID="btnVehiculos" runat="server" Text="Vehículos" CssClass="nav-btn" />
                <asp:Button ID="btnIntervenciones" runat="server" Text="Intervenciones" CssClass="nav-btn" />
                <asp:Button ID="btnGastos" runat="server" Text="Gastos" CssClass="nav-btn" />
                <asp:Button ID="btnReportes" runat="server" Text="Reportes" CssClass="nav-btn" />
            </nav>

            <main class="main-content">
                <asp:MultiView ID="mvPrincipal" runat="server" ActiveViewIndex="0">
                    
                    <!-- Vista Dashboard -->
                    <asp:View ID="vwDashboard" runat="server">
                        <div class="dashboard">
                            <h2>Dashboard</h2>
                            <div class="stats-grid">
                                <div class="stat-card">
                                    <h3>Clientes Totales</h3>
                                    <asp:Label ID="lblTotalClientes" runat="server" CssClass="stat-number"></asp:Label>
                                </div>
                                <div class="stat-card">
                                    <h3>Vehículos Registrados</h3>
                                    <asp:Label ID="lblTotalVehiculos" runat="server" CssClass="stat-number"></asp:Label>
                                </div>
                                <div class="stat-card">
                                    <h3>Intervenciones Activas</h3>
                                    <asp:Label ID="lblIntervencionesActivas" runat="server" CssClass="stat-number"></asp:Label>
                                </div>
                                <div class="stat-card">
                                    <h3>Ingresos del Mes</h3>
                                    <asp:Label ID="lblIngresosMes" runat="server" CssClass="stat-number"></asp:Label>
                                </div>
                            </div>
                        </div>
                    </asp:View>

                    <!-- Vista Clientes -->
                    <asp:View ID="vwClientes" runat="server">
                        <div class="section">
                            <div class="section-header">
                                <h2>Gestión de Clientes</h2>
                                <asp:Button ID="btnNuevoCliente" runat="server" Text="+ Nuevo Cliente" CssClass="btn-primary" />
                            </div>
                            
                            <asp:Panel ID="pnlFormCliente" runat="server" CssClass="form-panel" Visible="false">
                                <h3>Datos del Cliente</h3>
                                <div class="form-grid">
                                    <div class="form-group">
                                        <label>Nombre:</label>
                                        <asp:TextBox ID="txtNombre" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                    <div class="form-group">
                                        <label>Apellido:</label>
                                        <asp:TextBox ID="txtApellido" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                    <div class="form-group">
                                        <label>Teléfono:</label>
                                        <asp:TextBox ID="txtTelefono" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                    <div class="form-group">
                                        <label>Email:</label>
                                        <asp:TextBox ID="txtEmail" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                    <div class="form-group full-width">
                                        <label>Dirección:</label>
                                        <asp:TextBox ID="txtDireccion" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                </div>
                                <div class="form-actions">
                                    <asp:Button ID="btnGuardarCliente" runat="server" Text="Guardar" CssClass="btn-success" />
                                    <asp:Button ID="btnCancelarCliente" runat="server" Text="Cancelar" CssClass="btn-secondary" />
                                </div>
                            </asp:Panel>

                            <asp:GridView ID="gvClientes" runat="server" CssClass="data-grid" AutoGenerateColumns="false">
                                <Columns>
                                    <asp:BoundField DataField="ClienteID" HeaderText="ID" />
                                    <asp:BoundField DataField="Nombre" HeaderText="Nombre" />
                                    <asp:BoundField DataField="Apellido" HeaderText="Apellido" />
                                    <asp:BoundField DataField="Telefono" HeaderText="Teléfono" />
                                    <asp:BoundField DataField="Email" HeaderText="Email" />
                                    <asp:TemplateField HeaderText="Acciones">
                                        <ItemTemplate>
                                            <asp:Button ID="btnEditar" runat="server" Text="Editar" CssClass="btn-small" 
                                                CommandName="Editar" CommandArgument='<%# Eval("ClienteID") %>' />
                                            <asp:Button ID="btnEliminar" runat="server" Text="Eliminar" CssClass="btn-danger-small" 
                                                CommandName="Eliminar" CommandArgument='<%# Eval("ClienteID") %>' />
                                        </ItemTemplate>
                                    </asp:TemplateField>
                                </Columns>
                            </asp:GridView>
                        </div>
                    </asp:View>

                    <!-- Vista Vehículos -->
                    <asp:View ID="vwVehiculos" runat="server">
                        <div class="section">
                            <div class="section-header">
                                <h2>Gestión de Vehículos</h2>
                                <asp:Button ID="btnNuevoVehiculo" runat="server" Text="+ Nuevo Vehículo" CssClass="btn-primary" />
                            </div>
                            
                            <asp:Panel ID="pnlFormVehiculo" runat="server" CssClass="form-panel" Visible="false">
                                <h3>Datos del Vehículo</h3>
                                <div class="form-grid">
                                    <div class="form-group">
                                        <label>Cliente:</label>
                                        <asp:DropDownList ID="ddlCliente" runat="server" CssClass="form-control"></asp:DropDownList>
                                    </div>
                                    <div class="form-group">
                                        <label>Marca:</label>
                                        <asp:TextBox ID="txtMarca" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                    <div class="form-group">
                                        <label>Modelo:</label>
                                        <asp:TextBox ID="txtModelo" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                    <div class="form-group">
                                        <label>Año:</label>
                                        <asp:TextBox ID="txtAño" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                    <div class="form-group">
                                        <label>Placa:</label>
                                        <asp:TextBox ID="txtPlaca" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                    <div class="form-group">
                                        <label>Color:</label>
                                        <asp:TextBox ID="txtColor" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                    <div class="form-group">
                                        <label>Kilometraje:</label>
                                        <asp:TextBox ID="txtKilometraje" runat="server" CssClass="form-control"></asp:TextBox>
                                    </div>
                                </div>
                                <div class="form-actions">
                                    <asp:Button ID="btnGuardarVehiculo" runat="server" Text="Guardar" CssClass="btn-success" />
                                    <asp:Button ID="btnCancelarVehiculo" runat="server" Text="Cancelar" CssClass="btn-secondary" />
                                </div>
                            </asp:Panel>

                            <asp:GridView ID="gvVehiculos" runat="server" CssClass="data-grid" AutoGenerateColumns="false">
                                <Columns>
                                    <asp:BoundField DataField="VehiculoID" HeaderText="ID" />
                                    <asp:BoundField DataField="ClienteNombre" HeaderText="Cliente" />
                                    <asp:BoundField DataField="Marca" HeaderText="Marca" />
                                    <asp:BoundField DataField="Modelo" HeaderText="Modelo" />
                                    <asp:BoundField DataField="Año" HeaderText="Año" />
                                    <asp:BoundField DataField="Placa" HeaderText="Placa" />
                                    <asp:TemplateField HeaderText="Acciones">
                                        <ItemTemplate>
                                            <asp:Button ID="btnEditar" runat="server" Text="Editar" CssClass="btn-small" />
                                            <asp:Button ID="btnEliminar" runat="server" Text="Eliminar" CssClass="btn-danger-small" />
                                        </ItemTemplate>
                                    </asp:TemplateField>
                                </Columns>
                            </asp:GridView>
                        </div>
                    </asp:View>

                </asp:MultiView>
            </main>
        </div>
    </form>
</body>
</html>
