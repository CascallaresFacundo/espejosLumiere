// 1. Configuración del origen de datos
const URL_GOOGLE_SHEET = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQmu-ENX3kPvYzxsFSsRGDk9W1nTxZBpf76uAnNReIWkaPBAouhXNfOkdvzDnlrRQO5pkhpWRY7Ph6K/pub?output=csv";

let productos = []; 

// 2. Función para obtener los datos de Google Sheets
async function obtenerProductos() {
    try {
        const respuesta = await fetch(URL_GOOGLE_SHEET);
        const datos = await respuesta.text();
        
        // Convertimos el CSV en un Array de objetos
        const filas = datos.split('\n').slice(1); // Quitamos la fila de encabezados
        
        productos = filas.map(fila => {
            // Esta expresión regular separa por comas, pero ignora las comas dentro de comillas
            const columnas = fila.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
            
            return {
                nombre: columnas[0]?.replace(/"/g, '').trim(),
                medida: columnas[1]?.replace(/"/g, '').trim(),
                categoria: columnas[2]?.replace(/"/g, '').trim().toLowerCase(),
                descripcion: columnas[3]?.replace(/"/g, '').trim(),
                precio: columnas[4]?.replace(/"/g, '').trim(),
                imagen: columnas[5]?.replace(/"/g, '').trim() || "https://via.placeholder.com/300"
            };
        }).filter(p => p.nombre !== ""); 

        cargarProductos(productos);
    } catch (error) {
        console.error("Error al cargar el catálogo:", error);
    }
}

// 3. Función para renderizar los productos en el HTML
function cargarProductos(lista) {
    const contenedor = document.getElementById('contenedor-productos');
    if(!contenedor) return; 
    
    contenedor.innerHTML = ""; 
    
    lista.forEach(producto => {
        const card = `
            <div class="col-md-4 mb-4">
                <div class="card h-100 shadow-sm border-0">
                    <img data-src="${producto.imagen}" 
                         src="img/placeholder-lumiere.jpg" 
                         class="card-img-top lazy" 
                         alt="${producto.nombre} en Mar del Plata">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="card-title fw-bold text-uppercase mb-0">${producto.nombre}</h5>
                            <span class="badge bg-light text-dark border small">${producto.medida}</span>
                        </div>
                        <p class="card-text text-muted small">${producto.descripcion}</p>
                        <div class="mt-auto pt-3 d-flex justify-content-between align-items-center border-top">
                            <span class="fw-bold" style="color: var(--primary-gold)">${producto.precio}</span>
                            <a href="https://wa.me/5492236035305?text=Hola Lumiere, me interesa el ${producto.nombre} de ${producto.medida} (${producto.categoria})" 
                               class="btn btn-success btn-sm" target="_blank">
                               <i class="bi bi-whatsapp"></i> Consultar
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;
        contenedor.innerHTML += card;
    });
    aplicarLazyLoad(); // Iniciamos el observador de imágenes después de cargar las cards
}

// 4. Lógica del Buscador (Busca por nombre, medida o descripción)
const buscadorInput = document.getElementById('buscador');
if(buscadorInput) {
    buscadorInput.addEventListener('input', (e) => {
        const busqueda = e.target.value.toLowerCase();
        const filtrados = productos.filter(p => 
            p.nombre.toLowerCase().includes(busqueda) || 
            p.medida.toLowerCase().includes(busqueda) ||
            p.descripcion.toLowerCase().includes(busqueda)
        );
        cargarProductos(filtrados);
    });
}

// 5. Filtros por categorías
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        // Estilo visual del botón activo
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        const categoriaSeleccionada = e.target.getAttribute('data-filter');
        
        if (categoriaSeleccionada === 'todos') {
            cargarProductos(productos);
        } else {
            const filtrados = productos.filter(p => p.categoria === categoriaSeleccionada);
            cargarProductos(filtrados);
        }
    });
});

// 6. Formulario de Contacto
const formContacto = document.getElementById('form-contacto');
if(formContacto) {
    formContacto.addEventListener('submit', function(e) {
        e.preventDefault();
        const nombre = document.getElementById('nombre').value;
        const asunto = document.getElementById('asunto').value;
        const mensaje = document.getElementById('mensaje').value;
        const telefono = "549223329622";
        const texto = `Hola Lumiere! Soy ${nombre}.%0A*Asunto:* ${asunto}%0A*Mensaje:* ${mensaje}`;
        window.open(`https://wa.me/${telefono}?text=${texto}`, '_blank');
    });
}

// 7. Lazy Load para mejorar velocidad
function aplicarLazyLoad() {
    const imagenes = document.querySelectorAll('.lazy');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.onload = () => img.classList.add('lazy-loaded');
                observer.unobserve(img);
            }
        });
    });
    imagenes.forEach(img => observer.observe(img));
}

// 8. Inicio de la aplicación
document.addEventListener('DOMContentLoaded', obtenerProductos);