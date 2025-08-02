Imports System.Data
Imports System.Data.SqlClient
Imports System.Configuration

Partial Class _Default
    Inherits System.Web.UI.Page

    Private connectionString As String = "Server=localhost;Database=FixpointDB;Integrated Security=true;"

    Protected Sub Page_Load(ByVal sender As Object, ByVal e As System.EventArgs) Handles Me.Load
        If Not IsPostBack Then
            CargarDashboard()
            CargarClientes()
            CargarVehiculos()
            CargarClientesDropDown()
        End If
    End Sub

    ' Eventos de navegación
    Protected Sub btnClientes_Click(sender As Object, e As EventArgs) Handles btnClientes.Click
        mvPrincipal.ActiveViewIndex = 1
        CargarClientes()
    End Sub

    Protected Sub btnVehiculos_Click(sender As Object, e As EventArgs) Handles btnVehiculos.Click
        mvPrincipal.ActiveViewIndex = 2
        CargarVehiculos()
    End Sub

    Protected Sub btnIntervenciones_Click(sender As Object, e As EventArgs) Handles btnIntervenciones.Click
        ' Implementar vista de intervenciones
    End Sub

    Protected Sub btnGastos_Click(sender As Object, e As EventArgs) Handles btnGastos.Click
        ' Implementar vista de gastos
    End Sub

    Protected Sub btnReportes_Click(sender As Object, e As EventArgs) Handles btnReportes.Click
        ' Implementar vista de reportes
    End Sub

    ' Métodos para cargar datos
    Private Sub CargarDashboard()
        Try
            Using conn As New SqlConnection(connectionString)
                conn.Open()
                
                ' Total de clientes
                Dim cmdClientes As New SqlCommand("SELECT COUNT(*) FROM Clientes", conn)
                lblTotalClientes.Text = cmdClientes.ExecuteScalar().ToString()
                
                ' Total de vehículos
                Dim cmdVehiculos As New SqlCommand("SELECT COUNT(*) FROM Vehiculos", conn)
                lblTotalVehiculos.Text = cmdVehiculos.ExecuteScalar().ToString()
                
                ' Intervenciones activas
                Dim cmdIntervenciones As New SqlCommand("SELECT COUNT(*) FROM Intervenciones WHERE Estado != 'Completado'", conn)
                lblIntervencionesActivas.Text = cmdIntervenciones.ExecuteScalar().ToString()
                
                ' Ingresos del mes
                Dim cmdIngresos As New SqlCommand("SELECT ISNULL(SUM(Costo), 0) FROM Intervenciones WHERE MONTH(FechaInicio) = MONTH(GETDATE()) AND YEAR(FechaInicio) = YEAR(GETDATE())", conn)
                lblIngresosMes.Text = "$" + cmdIngresos.ExecuteScalar().ToString()
            End Using
        Catch ex As Exception
            ' Manejar error
        End Try
    End Sub

    Private Sub CargarClientes()
        Try
            Using conn As New SqlConnection(connectionString)
                Dim cmd As New SqlCommand("SELECT ClienteID, Nombre, Apellido, Telefono, Email, Direccion FROM Clientes ORDER BY Nombre", conn)
                Dim adapter As New SqlDataAdapter(cmd)
                Dim dt As New DataTable()
                adapter.Fill(dt)
                gvClientes.DataSource = dt
                gvClientes.DataBind()
            End Using
        Catch ex As Exception
            ' Manejar error
        End Try
    End Sub

    Private Sub CargarVehiculos()
        Try
            Using conn As New SqlConnection(connectionString)
                Dim sql As String = "SELECT v.VehiculoID, v.Marca, v.Modelo, v.Año, v.Placa, v.Color, v.Kilometraje, " +
                                   "c.Nombre + ' ' + c.Apellido AS ClienteNombre " +
                                   "FROM Vehiculos v INNER JOIN Clientes c ON v.ClienteID = c.ClienteID " +
                                   "ORDER BY v.Marca, v.Modelo"
                Dim cmd As New SqlCommand(sql, conn)
                Dim adapter As New SqlDataAdapter(cmd)
                Dim dt As New DataTable()
                adapter.Fill(dt)
                gvVehiculos.DataSource = dt
                gvVehiculos.DataBind()
            End Using
        Catch ex As Exception
            ' Manejar error
        End Try
    End Sub

    Private Sub CargarClientesDropDown()
        Try
            Using conn As New SqlConnection(connectionString)
                Dim cmd As New SqlCommand("SELECT ClienteID, Nombre + ' ' + Apellido AS NombreCompleto FROM Clientes ORDER BY Nombre", conn)
                Dim adapter As New SqlDataAdapter(cmd)
                Dim dt As New DataTable()
                adapter.Fill(dt)
                ddlCliente.DataSource = dt
                ddlCliente.DataTextField = "NombreCompleto"
                ddlCliente.DataValueField = "ClienteID"
                ddlCliente.DataBind()
                ddlCliente.Items.Insert(0, New ListItem("Seleccionar Cliente", "0"))
            End Using
        Catch ex As Exception
            ' Manejar error
        End Try
    End Sub

    ' Eventos de formularios
    Protected Sub btnNuevoCliente_Click(sender As Object, e As EventArgs) Handles btnNuevoCliente.Click
        pnlFormCliente.Visible = True
        LimpiarFormularioCliente()
    End Sub

    Protected Sub btnGuardarCliente_Click(sender As Object, e As EventArgs) Handles btnGuardarCliente.Click
        Try
            Using conn As New SqlConnection(connectionString)
                Dim sql As String = "INSERT INTO Clientes (Nombre, Apellido, Telefono, Email, Direccion) VALUES (@Nombre, @Apellido, @Telefono, @Email, @Direccion)"
                Dim cmd As New SqlCommand(sql, conn)
                cmd.Parameters.AddWithValue("@Nombre", txtNombre.Text)
                cmd.Parameters.AddWithValue("@Apellido", txtApellido.Text)
                cmd.Parameters.AddWithValue("@Telefono", txtTelefono.Text)
                cmd.Parameters.AddWithValue("@Email", txtEmail.Text)
                cmd.Parameters.AddWithValue("@Direccion", txtDireccion.Text)
                
                conn.Open()
                cmd.ExecuteNonQuery()
                
                pnlFormCliente.Visible = False
                CargarClientes()
                CargarClientesDropDown()
                LimpiarFormularioCliente()
            End Using
        Catch ex As Exception
            ' Manejar error
        End Try
    End Sub

    Protected Sub btnCancelarCliente_Click(sender As Object, e As EventArgs) Handles btnCancelarCliente.Click
        pnlFormCliente.Visible = False
        LimpiarFormularioCliente()
    End Sub

    Protected Sub btnNuevoVehiculo_Click(sender As Object, e As EventArgs) Handles btnNuevoVehiculo.Click
        pnlFormVehiculo.Visible = True
        LimpiarFormularioVehiculo()
    End Sub

    Protected Sub btnGuardarVehiculo_Click(sender As Object, e As EventArgs) Handles btnGuardarVehiculo.Click
        Try
            Using conn As New SqlConnection(connectionString)
                Dim sql As String = "INSERT INTO Vehiculos (ClienteID, Marca, Modelo, Año, Placa, Color, Kilometraje) VALUES (@ClienteID, @Marca, @Modelo, @Año, @Placa, @Color, @Kilometraje)"
                Dim cmd As New SqlCommand(sql, conn)
                cmd.Parameters.AddWithValue("@ClienteID", ddlCliente.SelectedValue)
                cmd.Parameters.AddWithValue("@Marca", txtMarca.Text)
                cmd.Parameters.AddWithValue("@Modelo", txtModelo.Text)
                cmd.Parameters.AddWithValue("@Año", txtAño.Text)
                cmd.Parameters.AddWithValue("@Placa", txtPlaca.Text)
                cmd.Parameters.AddWithValue("@Color", txtColor.Text)
                cmd.Parameters.AddWithValue("@Kilometraje", txtKilometraje.Text)
                
                conn.Open()
                cmd.ExecuteNonQuery()
                
                pnlFormVehiculo.Visible = False
                CargarVehiculos()
                LimpiarFormularioVehiculo()
            End Using
        Catch ex As Exception
            ' Manejar error
        End Try
    End Sub

    Protected Sub btnCancelarVehiculo_Click(sender As Object, e As EventArgs) Handles btnCancelarVehiculo.Click
        pnlFormVehiculo.Visible = False
        LimpiarFormularioVehiculo()
    End Sub

    ' Métodos auxiliares
    Private Sub LimpiarFormularioCliente()
        txtNombre.Text = ""
        txtApellido.Text = ""
        txtTelefono.Text = ""
        txtEmail.Text = ""
        txtDireccion.Text = ""
    End Sub

    Private Sub LimpiarFormularioVehiculo()
        ddlCliente.SelectedIndex = 0
        txtMarca.Text = ""
        txtModelo.Text = ""
        txtAño.Text = ""
        txtPlaca.Text = ""
        txtColor.Text = ""
        txtKilometraje.Text = ""
    End Sub

End Class
