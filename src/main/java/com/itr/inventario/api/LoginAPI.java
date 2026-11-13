package com.itr.inventario.api;

import com.itr.inventario.conexion.Conexion;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

/**
 * Clase Servlet que actúa como una API REST para la autenticación de usuarios.
 * Proyecto: Sistema de Inventario I.T.R.
 */
@WebServlet("/api/login")
public class LoginAPI extends HttpServlet {

    /**
     * Método doPost: Se ejecuta cuando el cliente envía una petición HTTP POST.
     * Es el estándar para enviar credenciales de forma segura.
     */
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        // 1. Configuración de la respuesta: Indicamos que devolveremos un JSON
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        // 2. Recepción de parámetros: Obtenemos el email y password del cuerpo de la petición
        String email = request.getParameter("email");
        String password = request.getParameter("password");

        // 3. Validación básica: Verificamos que los campos no estén vacíos
        if (email == null || password == null || email.isEmpty() || password.isEmpty()) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST); // Código HTTP 400
            out.print("{\"status\": \"error\", \"message\": \"Debe enviar email y password\"}");
            return;
        }

        // 4. Consulta SQL: Buscamos un usuario que coincida con las credenciales y esté activo
        String sql = "SELECT id_usuario, nombre FROM USUARIO WHERE email = ? AND password_hash = ? AND estado = 'Activo'";

        try (Connection conn = Conexion.obtenerConexion();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            // Asignamos los parámetros a la consulta preparada para evitar inyección SQL
            stmt.setString(1, email);
            stmt.setString(2, password);

            try (ResultSet rs = stmt.executeQuery()) {
                // 5. Evaluación del resultado
                if (rs.next()) {
                    // Autenticación satisfactoria (Código HTTP 200)
                    response.setStatus(HttpServletResponse.SC_OK);
                    out.print("{\"status\": \"success\", \"message\": \"Autenticación satisfactoria\", \"usuario\": \"" + rs.getString("nombre") + "\"}");
                } else {
                    // Error en la autenticación (Código HTTP 401)
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    out.print("{\"status\": \"error\", \"message\": \"Error en la autenticación. Credenciales incorrectas.\"}");
                }
            }
        } catch (SQLException e) {
            // 6. Manejo de errores del servidor (Código HTTP 500)
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.print("{\"status\": \"error\", \"message\": \"Error en el servidor: " + e.getMessage() + "\"}");
        }
    }
}