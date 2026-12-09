// auth-guard.js
document.addEventListener("DOMContentLoaded", () => {
    const estaAutenticado = localStorage.getItem("itr_auth");

    // Usamos una ruta ABSOLUTA para evitar errores de carpetas
    if (estaAutenticado !== "true") {
        alert("Debes iniciar sesión para ver esta página.");
        window.location.href = "/SistemaInventario/index.html";
    }
});