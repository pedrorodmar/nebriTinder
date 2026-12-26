const readline = require("node:readline/promises");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const baseUrl = "http://localhost:2000/api";

// Enviar una petición autenticada
const peticion = async (ruta, token, datos) => {

    const respuesta = await fetch(`${baseUrl}${ruta}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Cookie": `nebritinder_token=${token}`
        },
        body: JSON.stringify(datos)
    });

    return {
        estado: respuesta.status,
        datos: await respuesta.json()
    };
};

// Ejecutar la prueba
const prueba = async () => {
    try {

        const token16 = (await rl.question("JWT usuario 16: ")).trim();
        const token18 = (await rl.question("JWT usuario 18: ")).trim();
        const idMatch = Number(await rl.question("ID del match activo: "));

        // Ejecutar simultáneamente el bloqueo y el mensaje
        const [bloqueo, mensaje] = await Promise.all([

            peticion("/seguridad/bloqueos", token16, {
                id_bloqueado: 18
            }),

            peticion("/mensajes", token18, {
                id_match: idMatch,
                contenido: "Prueba concurrencia"
            })
        ]);

        console.log("Resultado bloqueo:", bloqueo);
        console.log("Resultado mensaje:", mensaje);

        // Intentar enviar otro mensaje después del bloqueo
        const mensajePosterior = await peticion("/mensajes", token18, {
            id_match: idMatch,
            contenido: "Este mensaje no debe guardarse"
        });

        console.log("Mensaje posterior:", mensajePosterior);

        if (bloqueo.estado === 201 && [201, 403].includes(mensaje.estado) && mensajePosterior.estado === 403) {
            console.log("PRUEBA SUPERADA");
        } else {
            console.log("REVISAR RESULTADOS");
        }

    } catch (error) {
        console.error("Error en la prueba:", error);

    } finally {
        rl.close();
    }
};

prueba();