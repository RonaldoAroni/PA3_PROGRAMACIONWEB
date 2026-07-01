const API = "/api/productos";

const formulario = document.getElementById("productoForm");
const tabla = document.getElementById("tablaProductos");
const buscar = document.getElementById("buscar");

const totalProductos = document.getElementById("totalProductos");
const stockTotal = document.getElementById("stockTotal");
const valorInventario = document.getElementById("valorInventario");

let idEditar = null;

// ===============================
// Mostrar productos
// ===============================
async function cargarProductos(filtro = "") {
    try {

        const respuesta = await fetch(API);
        const productos = await respuesta.json();

        // Estadísticas
        totalProductos.textContent = productos.length;

        let stock = 0;
        let valor = 0;

        productos.forEach(producto => {
            stock += producto.stock;
            valor += producto.stock * producto.precio;
        });

        stockTotal.textContent = stock;
        valorInventario.textContent = "S/ " + valor.toFixed(2);

        // Buscador
        const productosFiltrados = productos.filter(producto =>
            producto.nombre.toLowerCase().includes(filtro.toLowerCase())
        );

        tabla.innerHTML = "";

        productosFiltrados.forEach(producto => {

            tabla.innerHTML += `
                <tr>
                    <td>${producto.nombre}</td>
                    <td>${producto.categoria}</td>
                    <td>S/ ${producto.precio}</td>
                    <td>${producto.stock}</td>
                    <td>${producto.proveedor}</td>

                    <td>

                        <button
                            class="btn btn-warning btn-sm"
                            onclick="editarProducto('${producto._id}')">
                            ✏️ Editar
                        </button>

                        <button
                            class="btn btn-danger btn-sm"
                            onclick="eliminarProducto('${producto._id}')">
                            🗑️ Eliminar
                        </button>

                    </td>

                </tr>
            `;

        });

    } catch (error) {
        console.error(error);
    }
}

// ===============================
// Eliminar producto
// ===============================
async function eliminarProducto(id) {

    const resultado = await Swal.fire({
        title: "¿Eliminar producto?",
        text: "Esta acción no se puede deshacer.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar"
    });

    if (!resultado.isConfirmed) return;

    try {

        await fetch(`${API}/${id}`, {
            method: "DELETE"
        });

        await Swal.fire({
            title: "¡Eliminado!",
            text: "El producto fue eliminado correctamente.",
            icon: "success"
        });

        cargarProductos();

    } catch (error) {
        console.error(error);
    }

}

// ===============================
// Editar producto
// ===============================
async function editarProducto(id) {

    try {

        const respuesta = await fetch(API);
        const productos = await respuesta.json();

        const producto = productos.find(p => p._id === id);

        if (!producto) return;

        document.getElementById("nombre").value = producto.nombre;
        document.getElementById("categoria").value = producto.categoria;
        document.getElementById("precio").value = producto.precio;
        document.getElementById("stock").value = producto.stock;
        document.getElementById("proveedor").value = producto.proveedor;

        idEditar = id;

    } catch (error) {
        console.error(error);
    }

}

// ===============================
// Guardar o actualizar
// ===============================
formulario.addEventListener("submit", async (e) => {

    e.preventDefault();

    // Validaciones
    if (
        !document.getElementById("nombre").value.trim() ||
        !document.getElementById("categoria").value.trim() ||
        !document.getElementById("proveedor").value.trim()
    ) {

        Swal.fire({
            icon: "warning",
            title: "Campos incompletos",
            text: "Todos los campos son obligatorios."
        });

        return;
    }

    if (
        Number(document.getElementById("precio").value) < 0 ||
        Number(document.getElementById("stock").value) < 0
    ) {

        Swal.fire({
            icon: "error",
            title: "Datos inválidos",
            text: "Precio y Stock no pueden ser negativos."
        });

        return;
    }

    const producto = {
        nombre: document.getElementById("nombre").value,
        categoria: document.getElementById("categoria").value,
        precio: Number(document.getElementById("precio").value),
        stock: Number(document.getElementById("stock").value),
        proveedor: document.getElementById("proveedor").value
    };

    const url = idEditar ? `${API}/${idEditar}` : API;
    const metodo = idEditar ? "PUT" : "POST";

    try {

        await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(producto)
        });

        await Swal.fire({
            icon: "success",
            title: "¡Éxito!",
            text: idEditar
                ? "Producto actualizado correctamente."
                : "Producto guardado correctamente."
        });

        formulario.reset();
        idEditar = null;

        cargarProductos();

    } catch (error) {
        console.error(error);
    }

});

// ===============================
// Buscador
// ===============================
buscar.addEventListener("input", () => {
    cargarProductos(buscar.value);
});

// ===============================
// Cargar al iniciar
// ===============================
cargarProductos();