// URL de tu API en Next.js
const API_URL = "http://localhost:3000/api/intern_users";

let paginaActual = 1;
const registrosPorPagina = 10;

// Elementos del DOM
const inputQ = document.getElementById('q');
const selectRol = document.getElementById('rol');
const tbody = document.getElementById('tbodyUsuarios');
const loader = document.getElementById('loadingInfo');
const btnBuscar = document.getElementById('btnBuscar');
const btnLimpiar = document.getElementById('btnLimpiar');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');

async function buscar() {
    // Limpieza previa y estado de carga
    tbody.innerHTML = "";
    loader.innerText = "Buscando en la base de datos de KAIROS...";
    loader.style.display = "block";

    try {
        const url = new URL(API_URL);
        if (inputQ.value) url.searchParams.append('q', inputQ.value);
        if (selectRol.value) url.searchParams.append('rol', selectRol.value);
        url.searchParams.append('page', paginaActual);
        url.searchParams.append('limit', registrosPorPagina);

        // Petición fetch con la configuración de x-api-key
        const response = await fetch(url, {
            method: 'GET',
            mode: 'cors', // Asegura el manejo de CORS
            headers: {
                'Content-Type': 'application/json',
                // Usamos la misma llave que te funcionó en Postman
                'x-api-key': 'mi-token-sencillo'
            }
        });

        const result = await response.json();

        loader.style.display = "none";

        if (response.ok && result.success && result.usuarios.length > 0) {
            renderizar(result.usuarios);
            actualizarUI(result.total);
        } else if (response.status === 401 || response.status === 403) {
            tbody.innerHTML = "<tr><td colspan='4' style='text-align:center; color:red;'>Acceso Denegado: Token inválido</td></tr>";
            actualizarUI(0);
        } else {
            tbody.innerHTML = "<tr><td colspan='4' style='text-align:center'>No se encontraron resultados para esta búsqueda</td></tr>";
            actualizarUI(0);
        }
    } catch (error) {
        console.error("Error en la conexión:", error);
        loader.style.display = "block";
        loader.innerText = "Error crítico: No se pudo conectar con el servidor. Verifica que el BackEnd esté corriendo y los permisos CORS.";
    }
}

function renderizar(usuarios) {
    // Generar las filas de la tabla con los datos de Supabase
    tbody.innerHTML = usuarios.map(u => `
        <tr>
            <td>${u.id.toString().substring(0, 8)}</td>
            <td>${u.nombre} ${u.apellido_paterno} ${u.apellido_materno}</td>
            <td><span class="badge">${u.rol}</span></td>
            <td>${new Date(u.created_at).toLocaleDateString('es-MX', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })}</td>
        </tr>
    `).join('');
}

function actualizarUI(total) {
    const maxPaginas = Math.ceil(total / registrosPorPagina);
    
    // Control de botones de navegación
    btnPrev.disabled = paginaActual === 1;
    btnNext.disabled = paginaActual >= maxPaginas || total === 0;
    
    // Etiqueta de página
    const label = document.getElementById('pageLabel');
    if (label) {
        label.innerText = `Página ${paginaActual} de ${maxPaginas || 1}`;
    }
}

// Eventos de control
btnBuscar.onclick = (e) => {
    e.preventDefault(); // Evita recarga de página si está dentro de un form
    paginaActual = 1;
    buscar();
};

btnLimpiar.onclick = () => {
    inputQ.value = "";
    selectRol.value = "";
    paginaActual = 1;
    buscar();
};

btnPrev.onclick = () => {
    if (paginaActual > 1) {
        paginaActual--;
        buscar();
    }
};

btnNext.onclick = () => {
    paginaActual++;
    buscar();
};

// Carga inicial al abrir la página
window.onload = buscar;