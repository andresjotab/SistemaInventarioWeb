/**
 * Autenticación I.T.R.
 * Gestión de componentes y formulario de inicio de sesión.
 */

const rememberedUserKey = "itr-auth-remembered-username";

/* =========================================
   COMPONENTES
   ========================================= */
async function loadComponent(id, path) {
    const container = document.getElementById(id);
    if (!container) return;
    try {
        const response = await fetch(path);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        container.innerHTML = await response.text();

        // Si el componente que se cargó es el header...
        if (id === "auth-header-container") {
            configureAuthHeader(container);
            setupLogoutButton(); // <--- ¡ESTA ES LA LÍNEA QUE FALTA!
        }
    } catch (error) {
        console.error(`Error cargando ${path}:`, error);
        container.innerHTML = `
            <p class="component-error">
                No se pudo cargar el componente.
            </p>
        `;
    }
}

async function initializeAuthComponents() {
    const basePath = '/SistemaInventario';
    await Promise.all([
        loadComponent("auth-header-container", `${basePath}/components/header.html`),
        loadComponent("auth-footer-container", `${basePath}/components/footer.html`)
    ]);
}

function configureAuthHeader(container) {
    const right = container.querySelector(".header-right");
    const menu = container.querySelector(".menu-toggle");
    if (right) right.style.display = "none";
    if (menu) menu.style.display = "none";
}

/* =========================================
   MENSAJES
   ========================================= */
function showMessage(message, type = "error") {
    const element = document.getElementById("authMessage");
    if (!element) return;
    element.textContent = message;
    element.className = `form-message form-message--${type}`;
    element.hidden = false;
}

function hideMessage() {
    const element = document.getElementById("authMessage");
    if (!element) return;
    element.hidden = true;
    element.textContent = "";
}

/* =========================================
   USUARIO RECORDADO
   ========================================= */
function loadRememberedUser() {
    const username = localStorage.getItem(rememberedUserKey);
    const input = document.getElementById("username");
    const checkbox = document.getElementById("remember");

    if (username && input && checkbox) {
        input.value = username;
        checkbox.checked = true;
    }
}

function saveRememberedUser(username, remember) {
    if (remember && username) {
        localStorage.setItem(rememberedUserKey, username);
    } else {
        localStorage.removeItem(rememberedUserKey);
    }
}

/* =========================================
   LOGIN (INTEGRACIÓN CON API JSON)
   ========================================= */
async function handleLogin(event) {
    event.preventDefault();
    hideMessage();

    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const remember = document.getElementById("remember");

    const user = usernameInput.value.trim();
    const pass = passwordInput.value.trim();

    if (!user || !pass) {
        showMessage("Por favor, ingrese su usuario y contraseña.", "error");
        return;
    }

    saveRememberedUser(user, remember.checked);

    const submitBtn = document.querySelector('#loginForm button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Verificando...</span>';

    try {
        const response = await fetch("http://localhost:8080/SistemaInventario/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "email": user,
                "password": pass
            })
        });

        if (response.ok) {
            // Guardamos el pase VIP en el navegador
            localStorage.setItem("itr_auth", "true");

            showMessage("Acceso correcto. Redirigiendo...", "success");
            setTimeout(() => {
                window.location.href = "/SistemaInventario/pages/dashboard/dashboard.html";
            }, 800);
        } else {
            const errorData = await response.json();
            showMessage(errorData.message || "Credenciales incorrectas.", "error");
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    } catch (error) {
        console.error("Error en la petición de login:", error);
        showMessage("No se pudo conectar con el servidor.", "error");
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
    }
}

/* =========================================
   ACCIONES E INICIALIZACIÓN
   ========================================= */
function initializeLoginActions() {
    const form = document.getElementById("loginForm");
    const requestAccess = document.getElementById("requestAccessButton");

    if (form) {
        form.addEventListener("submit", handleLogin);
        form.querySelectorAll(".form-input").forEach(input => {
            input.addEventListener("input", hideMessage);
        });
    }

    if (requestAccess) {
        requestAccess.addEventListener("click", () => {
            showMessage("Solicitar acceso requiere autorización administrativa.", "info");
        });
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    await initializeAuthComponents();
    initializeLoginActions();
    loadRememberedUser();
});

/* =========================================
   CERRAR SESIÓN (A PRUEBA DE BALAS)
   ========================================= */
function setupLogoutButton() {
    const btn = document.getElementById("logoutButton");

    if (btn) {
        // Usamos onclick para sobrescribir cualquier evento anterior
        btn.onclick = function(evento) {
            evento.preventDefault();
            console.log("🔴 Hiciste clic en Cerrar Sesión"); // Chismoso

            localStorage.removeItem("itr_auth");
            console.log("✅ Variable borrada. Valor actual:", localStorage.getItem("itr_auth"));

            window.location.replace("/SistemaInventario/index.html");
        };
    } else {
        console.log("⚠️ No se encontró el botón logoutButton en la página");
    }
}

// Función global para cerrar sesión
function cerrarSesion() {
    // 1. Eliminamos la variable
    localStorage.removeItem("itr_auth");

    // 2. Comprobamos que se borró (esto saldrá en la consola F12)
    console.log("Sesión cerrada. Variable itr_auth ahora es:", localStorage.getItem("itr_auth"));

    // 3. Mandamos al login
    window.location.replace("/SistemaInventario/index.html");
}