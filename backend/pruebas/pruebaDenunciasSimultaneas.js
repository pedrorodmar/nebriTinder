// Configuración de la prueba
const baseUrl = "http://localhost:2000/api";

const email = process.env.TEST_EMAIL;
const password = process.env.TEST_PASSWORD;

const idDenunciado = 18;

// Iniciar sesión y obtener la cookie de autenticación
const iniciarSesion = async () => {

    const respuesta = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email,
            password
        })
    });

    if (!respuesta.ok) {
        throw new Error("Error al iniciar sesión");
    }

    const datos = await respuesta.json();

    // Comprobar que utilizamos el usuario de prueba correcto
    if (Number(datos.usuario.id_usuario) !== 16) {
        throw new Error("El usuario autenticado debe ser el 16");
    }

    const cookie = respuesta.headers.get("set-cookie");

    if (!cookie) {
        throw new Error("No se ha recibido la cookie JWT");
    }

    return cookie.split(";")[0];
};

// Enviar una denuncia
const enviarDenuncia = async (cookie) => {

    const respuesta = await fetch(
        `${baseUrl}/seguridad/denuncias`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Cookie": cookie
            },
            body: JSON.stringify({
                id_denunciado: idDenunciado,
                motivo: "Prueba de concurrencia",
                descripcion: "PRUEBA. Denuncias simultáneas."
            })
        }
    );

    const datos = await respuesta.json();

    return {
        estado: respuesta.status,
        mensaje: datos.mensaje
    };
};

// Ejecutar las peticiones simultáneamente
const ejecutarPrueba = async () => {

    try {

        const cookie = await iniciarSesion();

        console.log("Sesión iniciada correctamente");

        // Enviar cinco denuncias simultáneas
        const resultados = await Promise.all([
            enviarDenuncia(cookie),
            enviarDenuncia(cookie),
            enviarDenuncia(cookie),
            enviarDenuncia(cookie),
            enviarDenuncia(cookie)
        ]);

        console.table(resultados);

        // Contabilizar las respuestas
        const creadas = resultados.filter(
            resultado => resultado.estado === 201
        ).length;

        const duplicadas = resultados.filter(
            resultado => resultado.estado === 409
        ).length;

        console.log("Denuncias creadas:", creadas);
        console.log("Denuncias duplicadas:", duplicadas);

        // Comprobar el resultado
        if (creadas === 1 && duplicadas === 4) {
            console.log("PRUEBA HTTP SUPERADA");
        } else {
            console.log("REVISAR RESULTADOS");
        }

    } catch (error) {
        console.error("Error en la prueba:", error);
    }
};

ejecutarPrueba();