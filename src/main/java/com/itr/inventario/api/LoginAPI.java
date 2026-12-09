package com.itr.inventario.api;

import com.itr.inventario.conexion.Conexion;
import com.google.gson.Gson;
import com.google.gson.JsonObject;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

@WebServlet("/api/login")
public class LoginAPI extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        // 1. Configuración de la respuesta
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        // 2. Recepción de parámetros (LEYENDO JSON)
        String email = null;
        String password = null;

        try {
            // Leemos el cuerpo de la petición (el JSON enviado por el JS)
            StringBuilder buffer = new StringBuilder();
            String line;
            BufferedReader reader = request.getReader();
            while ((line = reader.readLine()) != null) {
                buffer.append(line);
            }
            String data = buffer.toString();

            // Convertimos el String JSON a un Objeto de Java usando Gson
            Gson gson = new Gson();
            JsonObject jsonObject = gson.fromJson(data, JsonObject.class);

            // Extraemos las variables
            if (jsonObject != null) {
                email = jsonObject.has("email") ? jsonObject.get("email").getAsString() : null;
                password = jsonObject.has("password") ? jsonObject.get("password").getAsString() : null;
            }

        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.print("{\"status\": \"error\", \"message\": \"Formato JSON inválido\"}");
            return;
        }

        // 3. Validación básica
        if (email == null || password == null || email.isEmpty() || password.isEmpty()) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST); // Código HTTP 400
            out.print("{\"status\": \"error\", \"message\": \"Debe enviar email y password\"}");
            return;
        }

        // 4. Consulta SQL
        String sql = "SELECT id_usuario, nombre FROM USUARIO WHERE email = ? AND password_hash = ? AND estado = 'Activo'";

        try (Connection conn = Conexion.obtenerConexion();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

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