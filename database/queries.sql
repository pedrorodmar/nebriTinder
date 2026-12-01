SELECT
    id_usuario,
    email,
    password_hash,
    email_verificado,
    estado_cuenta,
    rol
FROM USUARIO
WHERE email = @email_busqueda
LIMIT 1;

-- -------------------------------------------------------------
-- Q03. Consultar el perfil de un usuario por su ID
-- Tablas: USUARIO, PERFIL
-- Relación: USUARIO.id_usuario = PERFIL.id_usuario (1 a 1)
-- Uso: consultar datos de perfil sin exponer contraseñas.
-- -------------------------------------------------------------
SELECT
    u.id_usuario,
    p.id_perfil,
    p.nombre,
    TIMESTAMPDIFF(YEAR, p.fecha_nacimiento, CURDATE()) AS edad,
    p.genero,
    p.descripcion,
    p.ciudad,
    p.tipo_relacion,
    u.fecha_registro
FROM USUARIO AS u
INNER JOIN PERFIL AS p
    ON p.id_usuario = u.id_usuario
WHERE u.id_usuario = @id_usuario_prueba;

-- -------------------------------------------------------------
-- Q04. Listar perfiles activos y visibles en descubrimiento
-- Tablas: USUARIO, PERFIL, CONFIGURACION_PRIVACIDAD
-- Relaciones: USUARIO.id_usuario = PERFIL.id_usuario (1 a 1)
--             USUARIO.id_usuario = CONFIGURACION_PRIVACIDAD.id_usuario (1 a 1)
-- Uso: listado básico de perfiles; después añadiremos filtros,
-- bloqueos e interacciones en el bloque de descubrimiento.
-- -------------------------------------------------------------
SELECT
    u.id_usuario,
    p.id_perfil,
    p.nombre,
    TIMESTAMPDIFF(YEAR, p.fecha_nacimiento, CURDATE()) AS edad,
    p.genero,
    p.ciudad,
    p.tipo_relacion
FROM USUARIO AS u
INNER JOIN PERFIL AS p
    ON p.id_usuario = u.id_usuario
INNER JOIN CONFIGURACION_PRIVACIDAD AS cp
    ON cp.id_usuario = u.id_usuario
WHERE u.estado_cuenta = 'activo'
  AND u.email_verificado = 1
  AND cp.mostrar_en_descubrimiento = 1
  AND u.id_usuario <> @id_usuario_prueba
ORDER BY p.nombre ASC;

-- -------------------------------------------------------------
-- Q05. Consultar las preferencias de búsqueda de un usuario
-- Tablas: USUARIO, PREFERENCIA
-- Relación: USUARIO.id_usuario = PREFERENCIA.id_usuario (1 a 1)
-- Uso: cargar los valores de la pantalla de filtros.
-- -------------------------------------------------------------
SELECT
    u.id_usuario,
    pr.edad_minima,
    pr.edad_maxima,
    pr.distancia_maxima_km,
    pr.genero_buscado
FROM USUARIO AS u
INNER JOIN PREFERENCIA AS pr
    ON pr.id_usuario = u.id_usuario
WHERE u.id_usuario = @id_usuario_prueba;

-- -------------------------------------------------------------
-- Q06. Consultar las fotografías aprobadas de un usuario
-- Tablas: USUARIO, PERFIL, FOTOGRAFIA
-- Relaciones: USUARIO.id_usuario = PERFIL.id_usuario (1 a 1)
--             PERFIL.id_perfil = FOTOGRAFIA.id_perfil (1 a N)
-- Uso: galería de fotos del perfil.
-- -------------------------------------------------------------
SELECT
    f.id_foto,
    f.url_foto,
    f.es_principal,
    f.fecha_subida
FROM USUARIO AS u
INNER JOIN PERFIL AS p
    ON p.id_usuario = u.id_usuario
INNER JOIN FOTOGRAFIA AS f
    ON f.id_perfil = p.id_perfil
WHERE u.id_usuario = @id_usuario_prueba
  AND f.estado_moderacion = 'aprobada'
ORDER BY f.es_principal DESC, f.fecha_subida ASC;



USE nebritinder;

-- =====================================================
-- BLOQUE 2: INTERESES Y DESCUBRIMIENTO DE PERFILES
-- =====================================================

-- Variables para realizar las pruebas.
SET @id_usuario = 1;
SET @id_otro_usuario = 5;
SET @id_interes_filtro = 8;


-- =====================================================
-- Q07: CONSULTAR TODOS LOS INTERESES DISPONIBLES
-- =====================================================
-- Tabla: INTERES
-- Tipo: SELECT
-- Objetivo: Mostrar el catálogo de intereses disponibles.

SELECT
    i.id_interes,
    i.nombre,
    i.categoria,
    i.descripcion
FROM INTERES i
ORDER BY i.categoria, i.nombre;


-- =====================================================
-- Q08: CONSULTAR LOS INTERESES DE UN USUARIO
-- =====================================================
-- Tablas: PERFIL, PERFIL_INTERES, INTERES
-- Relaciones:
-- PERFIL.id_perfil = PERFIL_INTERES.id_perfil
-- PERFIL_INTERES.id_interes = INTERES.id_interes
-- Cardinalidad: N:M mediante PERFIL_INTERES
-- Objetivo: Obtener los intereses de un perfil.

SELECT
    p.id_usuario,
    p.nombre AS nombre_usuario,
    i.id_interes,
    i.nombre AS interes,
    i.categoria
FROM PERFIL p
INNER JOIN PERFIL_INTERES pi
    ON p.id_perfil = pi.id_perfil
INNER JOIN INTERES i
    ON pi.id_interes = i.id_interes
WHERE p.id_usuario = @id_usuario
ORDER BY i.categoria, i.nombre;


-- =====================================================
-- Q09: BUSCAR INTERESES COMUNES ENTRE DOS USUARIOS
-- =====================================================
-- Tablas: PERFIL, PERFIL_INTERES, INTERES
-- Relaciones:
-- PERFIL.id_perfil = PERFIL_INTERES.id_perfil
-- PERFIL_INTERES.id_interes = INTERES.id_interes
-- Objetivo: Encontrar intereses compartidos.

SELECT
    i.id_interes,
    i.nombre AS interes_comun,
    i.categoria
FROM PERFIL p1
INNER JOIN PERFIL_INTERES pi1
    ON p1.id_perfil = pi1.id_perfil
INNER JOIN PERFIL_INTERES pi2
    ON pi1.id_interes = pi2.id_interes
INNER JOIN PERFIL p2
    ON pi2.id_perfil = p2.id_perfil
INNER JOIN INTERES i
    ON pi1.id_interes = i.id_interes
WHERE p1.id_usuario = @id_usuario
    AND p2.id_usuario = @id_otro_usuario
    AND p1.id_usuario <> p2.id_usuario
ORDER BY i.nombre;


-- =====================================================
-- Q10: FILTRAR PERFILES POR EDAD Y GÉNERO
-- =====================================================
-- Tablas: USUARIO, PERFIL, PREFERENCIA,
-- CONFIGURACION_PRIVACIDAD, BLOQUEO
-- Relaciones:
-- USUARIO.id_usuario = PERFIL.id_usuario
-- USUARIO.id_usuario = CONFIGURACION_PRIVACIDAD.id_usuario
-- PREFERENCIA pertenece al usuario que busca.
-- Objetivo: Mostrar perfiles compatibles con los
-- filtros configurados por el usuario.

SELECT
    u.id_usuario,
    p.nombre,
    TIMESTAMPDIFF(
        YEAR, p.fecha_nacimiento, CURDATE()
    ) AS edad,
    p.genero,
    p.ciudad,
    p.tipo_relacion
FROM USUARIO u
INNER JOIN PERFIL p
    ON u.id_usuario = p.id_usuario
INNER JOIN CONFIGURACION_PRIVACIDAD cp
    ON u.id_usuario = cp.id_usuario
CROSS JOIN PREFERENCIA pr
WHERE pr.id_usuario = @id_usuario
    AND u.id_usuario <> @id_usuario
    AND u.estado_cuenta = 'activo'
    AND u.email_verificado = 1
    AND cp.mostrar_en_descubrimiento = 1
    AND TIMESTAMPDIFF(
        YEAR, p.fecha_nacimiento, CURDATE()
    ) BETWEEN pr.edad_minima AND pr.edad_maxima
    AND (
        LOWER(pr.genero_buscado) IN (
            'todos', 'sin preferencia', 'cualquiera'
        )
        OR LOWER(p.genero) = LOWER(pr.genero_buscado)
    )
    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE (
            b.id_bloqueador = @id_usuario
            AND b.id_bloqueado = u.id_usuario
        )
        OR (
            b.id_bloqueador = u.id_usuario
            AND b.id_bloqueado = @id_usuario
        )
    )
ORDER BY p.nombre;


-- =====================================================
-- Q11: BUSCAR USUARIOS CON UN INTERÉS ESPECÍFICO
-- =====================================================
-- Tablas: INTERES, PERFIL_INTERES, PERFIL,
-- USUARIO, CONFIGURACION_PRIVACIDAD, BLOQUEO
-- Objetivo: Encontrar usuarios que compartan
-- un interés concreto.
-- Ejemplo: interés 8 = Cocina.

SELECT
    u.id_usuario,
    p.nombre AS nombre_usuario,
    p.ciudad,
    i.nombre AS interes
FROM INTERES i
INNER JOIN PERFIL_INTERES pi
    ON i.id_interes = pi.id_interes
INNER JOIN PERFIL p
    ON pi.id_perfil = p.id_perfil
INNER JOIN USUARIO u
    ON p.id_usuario = u.id_usuario
INNER JOIN CONFIGURACION_PRIVACIDAD cp
    ON u.id_usuario = cp.id_usuario
WHERE i.id_interes = @id_interes_filtro
    AND u.id_usuario <> @id_usuario
    AND u.estado_cuenta = 'activo'
    AND u.email_verificado = 1
    AND cp.mostrar_en_descubrimiento = 1
    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE (
            b.id_bloqueador = @id_usuario
            AND b.id_bloqueado = u.id_usuario
        )
        OR (
            b.id_bloqueador = u.id_usuario
            AND b.id_bloqueado = @id_usuario
        )
    )
ORDER BY p.nombre;


-- =====================================================
-- Q12: ORDENAR PERFILES POR INTERESES COMUNES
-- =====================================================
-- Tablas: PERFIL, PERFIL_INTERES, INTERES,
-- USUARIO, CONFIGURACION_PRIVACIDAD, BLOQUEO
-- Objetivo: Mostrar primero los usuarios con
-- mayor cantidad de intereses compartidos.

SELECT
    u.id_usuario,
    p_candidato.nombre,
    p_candidato.ciudad,
    COUNT(*) AS total_intereses_comunes,
    GROUP_CONCAT(
        i.nombre ORDER BY i.nombre SEPARATOR ', '
    ) AS intereses_comunes
FROM PERFIL p_propio
INNER JOIN PERFIL_INTERES pi_propio
    ON p_propio.id_perfil = pi_propio.id_perfil
INNER JOIN PERFIL_INTERES pi_candidato
    ON pi_propio.id_interes = pi_candidato.id_interes
INNER JOIN PERFIL p_candidato
    ON pi_candidato.id_perfil = p_candidato.id_perfil
INNER JOIN USUARIO u
    ON p_candidato.id_usuario = u.id_usuario
INNER JOIN CONFIGURACION_PRIVACIDAD cp
    ON u.id_usuario = cp.id_usuario
INNER JOIN INTERES i
    ON pi_propio.id_interes = i.id_interes
WHERE p_propio.id_usuario = @id_usuario
    AND u.id_usuario <> @id_usuario
    AND u.estado_cuenta = 'activo'
    AND u.email_verificado = 1
    AND cp.mostrar_en_descubrimiento = 1
    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE (
            b.id_bloqueador = @id_usuario
            AND b.id_bloqueado = u.id_usuario
        )
        OR (
            b.id_bloqueador = u.id_usuario
            AND b.id_bloqueado = @id_usuario
        )
    )
GROUP BY
    u.id_usuario,
    p_candidato.nombre,
    p_candidato.ciudad
ORDER BY
    total_intereses_comunes DESC,
    p_candidato.nombre;


-- =====================================================
-- Q13: RECOMENDAR NUEVOS PERFILES PARA DESCUBRIMIENTO
-- =====================================================
-- Tablas: USUARIO, PERFIL, PREFERENCIA,
-- CONFIGURACION_PRIVACIDAD, BLOQUEO,
-- INTERACCION, MATCH_USUARIO
-- Objetivo: Mostrar perfiles que cumplan los filtros
-- y excluir:
-- 1. El propio usuario.
-- 2. Cuentas inactivas o perfiles ocultos.
-- 3. Usuarios bloqueados en cualquier dirección.
-- 4. Perfiles ya valorados con LIKE o DISLIKE.
-- 5. Usuarios con los que ya existe un match.

SELECT
    u.id_usuario,
    p.id_perfil,
    p.nombre,
    TIMESTAMPDIFF(
        YEAR, p.fecha_nacimiento, CURDATE()
    ) AS edad,
    p.genero,
    p.ciudad,
    p.tipo_relacion
FROM USUARIO u
INNER JOIN PERFIL p
    ON u.id_usuario = p.id_usuario
INNER JOIN CONFIGURACION_PRIVACIDAD cp
    ON u.id_usuario = cp.id_usuario
CROSS JOIN PREFERENCIA pr
WHERE pr.id_usuario = @id_usuario
    AND u.id_usuario <> @id_usuario
    AND u.estado_cuenta = 'activo'
    AND u.email_verificado = 1
    AND cp.mostrar_en_descubrimiento = 1

    -- Filtros de edad y género.
    AND TIMESTAMPDIFF(
        YEAR, p.fecha_nacimiento, CURDATE()
    ) BETWEEN pr.edad_minima AND pr.edad_maxima

    AND (
        LOWER(pr.genero_buscado) IN (
            'todos', 'sin preferencia', 'cualquiera'
        )
        OR LOWER(p.genero) = LOWER(pr.genero_buscado)
    )

    -- Excluir bloqueos.
    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE (
            b.id_bloqueador = @id_usuario
            AND b.id_bloqueado = u.id_usuario
        )
        OR (
            b.id_bloqueador = u.id_usuario
            AND b.id_bloqueado = @id_usuario
        )
    )

    -- Excluir perfiles ya valorados.
    AND NOT EXISTS (
        SELECT 1
        FROM INTERACCION it
        WHERE it.id_emisor = @id_usuario
            AND it.id_receptor = u.id_usuario
    )

    -- Excluir matches existentes.
    AND NOT EXISTS (
        SELECT 1
        FROM MATCH_USUARIO m
        WHERE (
            m.id_usuario1 = @id_usuario
            AND m.id_usuario2 = u.id_usuario
        )
        OR (
            m.id_usuario2 = @id_usuario
            AND m.id_usuario1 = u.id_usuario
        )
    )
ORDER BY p.nombre
LIMIT 20;


-- =====================================================
-- FIN DEL BLOQUE 2
-- =====================================================


USE nebritinder;

-- =====================================================
-- BLOQUE 3: LIKES, DISLIKES Y MATCHES
-- =====================================================
-- Q14 - Q18
--
-- IMPORTANTE:
-- Q14, Q16 y Q18 modifican la base de datos.
-- START TRANSACTION y ROLLBACK permiten probarlas
-- sin alterar los 399 registros originales.
--
-- Los ID no son AUTO_INCREMENT en el esquema actual.
-- MAX(id)+1 se utiliza solo para pruebas locales;
-- no es seguro para producción con usuarios simultáneos.

SET @id_emisor = 9;
SET @id_receptor = 7;
SET @tipo_interaccion = 'LIKE';
SET @id_usuario = 7;
SET @id_match_desactivar = 4;

START TRANSACTION;


-- =====================================================
-- Q14: REGISTRAR UN LIKE O DISLIKE
-- =====================================================
-- Tablas: INTERACCION, USUARIO, BLOQUEO
-- Relaciones:
-- INTERACCION.id_emisor = USUARIO.id_usuario
-- INTERACCION.id_receptor = USUARIO.id_usuario
--
-- Objetivo: Registrar una interacción entre dos
-- usuarios diferentes, activos y no bloqueados.
-- No repite una acción idéntica a la última.

SET @nuevo_id_interaccion = (
    SELECT COALESCE(MAX(id_interaccion), 0) + 1
    FROM INTERACCION
);

INSERT INTO INTERACCION (
    id_interaccion,
    id_emisor,
    id_receptor,
    tipo,
    fecha_interaccion
)
SELECT
    @nuevo_id_interaccion,
    em.id_usuario,
    re.id_usuario,
    @tipo_interaccion,
    NOW()
FROM USUARIO em
INNER JOIN USUARIO re
    ON re.id_usuario = @id_receptor
WHERE em.id_usuario = @id_emisor
    AND em.id_usuario <> re.id_usuario
    AND em.estado_cuenta = 'activo'
    AND re.estado_cuenta = 'activo'
    AND @tipo_interaccion IN ('LIKE', 'DISLIKE')

    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE
            (b.id_bloqueador = em.id_usuario
             AND b.id_bloqueado = re.id_usuario)
            OR
            (b.id_bloqueador = re.id_usuario
             AND b.id_bloqueado = em.id_usuario)
    )

    AND COALESCE((
        SELECT i.tipo
        FROM INTERACCION i
        WHERE i.id_emisor = em.id_usuario
          AND i.id_receptor = re.id_usuario
        ORDER BY
            i.fecha_interaccion DESC,
            i.id_interaccion DESC
        LIMIT 1
    ), '') <> @tipo_interaccion;

SELECT ROW_COUNT() AS interacciones_insertadas;


-- =====================================================
-- Q15: COMPROBAR SI EXISTE LIKE MUTUO
-- =====================================================
-- Tabla: INTERACCION
-- Objetivo: Comprobar si las últimas interacciones
-- de ambos usuarios son LIKE.
--
-- Es importante consultar la interacción más reciente:
-- puede existir un LIKE antiguo seguido de un DISLIKE.

SELECT
    a.usuario_1,
    a.usuario_2,
    a.accion_1,
    a.accion_2,

    CASE
        WHEN a.accion_1 = 'LIKE'
         AND a.accion_2 = 'LIKE'
         AND NOT EXISTS (
             SELECT 1
             FROM BLOQUEO b
             WHERE
                (b.id_bloqueador = a.usuario_1
                 AND b.id_bloqueado = a.usuario_2)
                OR
                (b.id_bloqueador = a.usuario_2
                 AND b.id_bloqueado = a.usuario_1)
         )
        THEN 1
        ELSE 0
    END AS puede_generar_match

FROM (
    SELECT
        @id_emisor AS usuario_1,
        @id_receptor AS usuario_2,

        (
            SELECT i.tipo
            FROM INTERACCION i
            WHERE i.id_emisor = @id_emisor
              AND i.id_receptor = @id_receptor
            ORDER BY
                i.fecha_interaccion DESC,
                i.id_interaccion DESC
            LIMIT 1
        ) AS accion_1,

        (
            SELECT i.tipo
            FROM INTERACCION i
            WHERE i.id_emisor = @id_receptor
              AND i.id_receptor = @id_emisor
            ORDER BY
                i.fecha_interaccion DESC,
                i.id_interaccion DESC
            LIMIT 1
        ) AS accion_2

) a;


-- =====================================================
-- Q16: CREAR UN MATCH ENTRE DOS USUARIOS
-- =====================================================
-- Tablas: MATCH_USUARIO, INTERACCION, USUARIO, BLOQUEO
-- Relaciones:
-- MATCH_USUARIO.id_usuario1 = USUARIO.id_usuario
-- MATCH_USUARIO.id_usuario2 = USUARIO.id_usuario
--
-- Objetivo: Crear un match solamente si:
-- 1. Ambos usuarios tienen LIKE mutuo.
-- 2. Ambos siguen activos.
-- 3. No existe un bloqueo.
-- 4. No existe ya un match entre esa pareja.
--
-- Se utiliza LEAST/GREATEST para guardar los
-- participantes siempre en el mismo orden.

SET @nuevo_id_match = (
    SELECT COALESCE(MAX(id_match), 0) + 1
    FROM MATCH_USUARIO
);

INSERT INTO MATCH_USUARIO (
    id_match,
    id_usuario1,
    id_usuario2,
    fecha_match,
    estado
)
SELECT
    @nuevo_id_match,
    LEAST(em.id_usuario, re.id_usuario),
    GREATEST(em.id_usuario, re.id_usuario),
    NOW(),
    'Activo'
FROM USUARIO em
INNER JOIN USUARIO re
    ON re.id_usuario = @id_receptor
WHERE em.id_usuario = @id_emisor
    AND em.id_usuario <> re.id_usuario
    AND em.estado_cuenta = 'activo'
    AND re.estado_cuenta = 'activo'

    AND (
        SELECT i.tipo
        FROM INTERACCION i
        WHERE i.id_emisor = em.id_usuario
          AND i.id_receptor = re.id_usuario
        ORDER BY
            i.fecha_interaccion DESC,
            i.id_interaccion DESC
        LIMIT 1
    ) = 'LIKE'

    AND (
        SELECT i.tipo
        FROM INTERACCION i
        WHERE i.id_emisor = re.id_usuario
          AND i.id_receptor = em.id_usuario
        ORDER BY
            i.fecha_interaccion DESC,
            i.id_interaccion DESC
        LIMIT 1
    ) = 'LIKE'

    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE
            (b.id_bloqueador = em.id_usuario
             AND b.id_bloqueado = re.id_usuario)
            OR
            (b.id_bloqueador = re.id_usuario
             AND b.id_bloqueado = em.id_usuario)
    )

    AND NOT EXISTS (
        SELECT 1
        FROM MATCH_USUARIO m
        WHERE
            (m.id_usuario1 = em.id_usuario
             AND m.id_usuario2 = re.id_usuario)
            OR
            (m.id_usuario1 = re.id_usuario
             AND m.id_usuario2 = em.id_usuario)
    );

SELECT ROW_COUNT() AS matches_creados;


-- =====================================================
-- Q17: OBTENER LOS MATCHES ACTIVOS DE UN USUARIO
-- =====================================================
-- Tablas: MATCH_USUARIO, USUARIO, PERFIL, BLOQUEO
-- Relaciones:
-- MATCH_USUARIO.id_usuario1 = USUARIO.id_usuario
-- MATCH_USUARIO.id_usuario2 = USUARIO.id_usuario
-- PERFIL.id_usuario = USUARIO.id_usuario
--
-- Objetivo: Mostrar las personas con las que
-- el usuario tiene un match activo.
-- Se excluyen usuarios bloqueados.

SELECT
    m.id_match,
    u.id_usuario AS id_otro_usuario,
    p.nombre AS nombre_otro_usuario,
    p.ciudad,
    m.fecha_match,
    m.estado

FROM MATCH_USUARIO m

INNER JOIN USUARIO u
    ON u.id_usuario = CASE
        WHEN m.id_usuario1 = @id_usuario
        THEN m.id_usuario2
        ELSE m.id_usuario1
    END

INNER JOIN PERFIL p
    ON p.id_usuario = u.id_usuario

WHERE
    (m.id_usuario1 = @id_usuario
     OR m.id_usuario2 = @id_usuario)

    AND m.estado = 'Activo'
    AND u.estado_cuenta = 'activo'

    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE
            (b.id_bloqueador = @id_usuario
             AND b.id_bloqueado = u.id_usuario)
            OR
            (b.id_bloqueador = u.id_usuario
             AND b.id_bloqueado = @id_usuario)
    )

ORDER BY m.fecha_match DESC;


-- =====================================================
-- Q18: DESACTIVAR UN MATCH
-- =====================================================
-- Tabla: MATCH_USUARIO
-- Objetivo: Permitir que uno de los participantes
-- desactive un match sin eliminar su historial.
--
-- Solo puede hacerlo un usuario participante.

UPDATE MATCH_USUARIO
SET estado = 'Desactivado'
WHERE id_match = @id_match_desactivar
    AND (
        id_usuario1 = @id_usuario
        OR id_usuario2 = @id_usuario
    )
    AND estado = 'Activo';

SELECT ROW_COUNT() AS matches_desactivados;


-- =====================================================
-- FIN DE LA PRUEBA
-- =====================================================
-- Deshacemos los INSERT y UPDATE anteriores.
-- De esta forma no modificamos los 399 registros.

ROLLBACK;

-- =====================================================
-- FIN DEL BLOQUE 3
-- =====================================================


USE nebritinder;

-- =====================================================
-- BLOQUE 4: CHAT Y MENSAJERÍA
-- =====================================================
-- Q19 - Q23
--
-- Las consultas Q19, Q20 y Q22 son de lectura.
-- Q21 y Q23 modifican datos.
--
-- Utilizamos una transacción para realizar pruebas
-- sin modificar los 399 registros originales.
--
-- Ejemplo: match 4 entre los usuarios 7 y 8.
--
-- IMPORTANTE:
-- id_mensaje no tiene AUTO_INCREMENT actualmente.
-- MAX(id)+1 solo es válido para pruebas locales.

SET @id_usuario_chat = 7;
SET @id_match_chat = 4;
SET @contenido_nuevo =
    'Hola, ¿te apetece tomar un café esta semana?';

START TRANSACTION;


-- =====================================================
-- Q19: MOSTRAR LAS CONVERSACIONES DE UN USUARIO
-- =====================================================
-- Tipo: SELECT
-- Tablas:
-- MATCH_USUARIO, USUARIO, PERFIL, MENSAJE, BLOQUEO
--
-- Relaciones:
-- MATCH_USUARIO.id_usuario1 -> USUARIO.id_usuario
-- MATCH_USUARIO.id_usuario2 -> USUARIO.id_usuario
-- PERFIL.id_usuario -> USUARIO.id_usuario
-- MENSAJE.id_match -> MATCH_USUARIO.id_match
--
-- Objetivo:
-- Mostrar los matches activos con el nombre del
-- otro usuario, el último mensaje y los no leídos.
-- Excluye conversaciones entre usuarios bloqueados.

SELECT
    m.id_match,
    u.id_usuario AS id_otro_usuario,
    p.nombre AS otro_usuario,

    (
        SELECT msg.contenido
        FROM MENSAJE msg
        WHERE msg.id_match = m.id_match
        ORDER BY
            msg.fecha_envio DESC,
            msg.id_mensaje DESC
        LIMIT 1
    ) AS ultimo_mensaje,

    (
        SELECT MAX(msg.fecha_envio)
        FROM MENSAJE msg
        WHERE msg.id_match = m.id_match
    ) AS fecha_ultimo_mensaje,

    (
        SELECT COUNT(*)
        FROM MENSAJE msg
        WHERE msg.id_match = m.id_match
          AND msg.id_emisor <> @id_usuario_chat
          AND msg.fecha_lectura IS NULL
    ) AS mensajes_sin_leer

FROM MATCH_USUARIO m

INNER JOIN USUARIO u
    ON u.id_usuario = CASE
        WHEN m.id_usuario1 = @id_usuario_chat
        THEN m.id_usuario2
        ELSE m.id_usuario1
    END

INNER JOIN PERFIL p
    ON p.id_usuario = u.id_usuario

WHERE (
    m.id_usuario1 = @id_usuario_chat
    OR m.id_usuario2 = @id_usuario_chat
)
AND m.estado = 'Activo'
AND u.estado_cuenta = 'activo'

AND NOT EXISTS (
    SELECT 1
    FROM BLOQUEO b
    WHERE (
        b.id_bloqueador = @id_usuario_chat
        AND b.id_bloqueado = u.id_usuario
    )
    OR (
        b.id_bloqueador = u.id_usuario
        AND b.id_bloqueado = @id_usuario_chat
    )
)

ORDER BY
    COALESCE(fecha_ultimo_mensaje, m.fecha_match) DESC;


-- =====================================================
-- Q20: OBTENER EL HISTORIAL DE MENSAJES DE UN MATCH
-- =====================================================
-- Tipo: SELECT
-- Tablas:
-- MENSAJE, MATCH_USUARIO, PERFIL, BLOQUEO
--
-- Relaciones:
-- MENSAJE.id_match -> MATCH_USUARIO.id_match
-- MENSAJE.id_emisor -> USUARIO.id_usuario
-- PERFIL.id_usuario -> USUARIO.id_usuario
--
-- Objetivo:
-- Mostrar los mensajes de una conversación
-- ordenados cronológicamente.
--
-- Solo pueden consultar los mensajes los usuarios
-- participantes del match, siempre que esté activo
-- y no exista un bloqueo.

SELECT
    msg.id_mensaje,
    msg.id_match,
    msg.id_emisor,
    p.nombre AS nombre_emisor,
    msg.contenido,
    msg.fecha_envio,
    msg.fecha_lectura,
    (msg.id_emisor = @id_usuario_chat) AS es_mio

FROM MATCH_USUARIO m

INNER JOIN MENSAJE msg
    ON msg.id_match = m.id_match

INNER JOIN PERFIL p
    ON p.id_usuario = msg.id_emisor

WHERE m.id_match = @id_match_chat
    AND m.estado = 'Activo'
    AND @id_usuario_chat IN (
        m.id_usuario1,
        m.id_usuario2
    )

    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE (
            b.id_bloqueador = m.id_usuario1
            AND b.id_bloqueado = m.id_usuario2
        )
        OR (
            b.id_bloqueador = m.id_usuario2
            AND b.id_bloqueado = m.id_usuario1
        )
    )

ORDER BY
    msg.fecha_envio ASC,
    msg.id_mensaje ASC
LIMIT 100;


-- =====================================================
-- Q21: ENVIAR UN MENSAJE A UN MATCH ACTIVO
-- =====================================================
-- Tipo: INSERT
-- Tablas:
-- MENSAJE, MATCH_USUARIO, USUARIO, BLOQUEO
--
-- Relaciones:
-- MENSAJE.id_match -> MATCH_USUARIO.id_match
-- MENSAJE.id_emisor -> USUARIO.id_usuario
--
-- Objetivo:
-- Insertar un mensaje comprobando:
-- 1. Que el match existe y está activo.
-- 2. Que el emisor pertenece al match.
-- 3. Que ambos usuarios están activos.
-- 4. Que no existe un bloqueo.
-- 5. Que el contenido no está vacío.
--
-- El ID se calcula solo para estas pruebas.

SET @nuevo_id_mensaje = (
    SELECT COALESCE(MAX(id_mensaje), 0) + 1
    FROM MENSAJE
);

INSERT INTO MENSAJE (
    id_mensaje,
    id_match,
    id_emisor,
    contenido,
    fecha_envio,
    fecha_lectura
)

SELECT
    @nuevo_id_mensaje,
    m.id_match,
    em.id_usuario,
    TRIM(@contenido_nuevo),
    NOW(),
    NULL

FROM MATCH_USUARIO m

INNER JOIN USUARIO em
    ON em.id_usuario = @id_usuario_chat

INNER JOIN USUARIO otro
    ON otro.id_usuario = CASE
        WHEN m.id_usuario1 = em.id_usuario
        THEN m.id_usuario2
        ELSE m.id_usuario1
    END

WHERE m.id_match = @id_match_chat
    AND m.estado = 'Activo'

    AND em.id_usuario IN (
        m.id_usuario1,
        m.id_usuario2
    )

    AND em.estado_cuenta = 'activo'
    AND otro.estado_cuenta = 'activo'

    AND @contenido_nuevo IS NOT NULL
    AND CHAR_LENGTH(TRIM(@contenido_nuevo))
        BETWEEN 1 AND 2000

    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE (
            b.id_bloqueador = em.id_usuario
            AND b.id_bloqueado = otro.id_usuario
        )
        OR (
            b.id_bloqueador = otro.id_usuario
            AND b.id_bloqueado = em.id_usuario
        )
    );

-- Comprobar si se ha insertado el mensaje.

SELECT ROW_COUNT() AS mensajes_insertados;


-- =====================================================
-- Q22: CONTAR LOS MENSAJES SIN LEER
-- =====================================================
-- Tipo: SELECT
-- Tablas: MENSAJE, MATCH_USUARIO, BLOQUEO
--
-- Relación:
-- MENSAJE.id_match -> MATCH_USUARIO.id_match
--
-- Objetivo:
-- Contar los mensajes que el usuario ha recibido
-- y todavía no ha leído.
--
-- Se consideran sin leer aquellos mensajes
-- cuya fecha_lectura sea NULL.
-- Excluye mensajes propios y matches no disponibles.

SELECT
    COUNT(*) AS total_mensajes_sin_leer

FROM MENSAJE msg

INNER JOIN MATCH_USUARIO m
    ON m.id_match = msg.id_match

WHERE @id_usuario_chat IN (
    m.id_usuario1,
    m.id_usuario2
)

AND m.estado = 'Activo'
AND msg.id_emisor <> @id_usuario_chat
AND msg.fecha_lectura IS NULL

AND NOT EXISTS (
    SELECT 1
    FROM BLOQUEO b
    WHERE (
        b.id_bloqueador = m.id_usuario1
        AND b.id_bloqueado = m.id_usuario2
    )
    OR (
        b.id_bloqueador = m.id_usuario2
        AND b.id_bloqueado = m.id_usuario1
    )
);


-- =====================================================
-- Q23: MARCAR LOS MENSAJES COMO LEÍDOS
-- =====================================================
-- Tipo: UPDATE
-- Tablas: MENSAJE, MATCH_USUARIO, BLOQUEO
--
-- Relación:
-- MENSAJE.id_match -> MATCH_USUARIO.id_match
--
-- Objetivo:
-- Actualizar la fecha de lectura de los mensajes
-- recibidos por el usuario dentro de un match activo.
--
-- Solo actualiza mensajes enviados por la otra persona.

UPDATE MENSAJE msg

INNER JOIN MATCH_USUARIO m
    ON m.id_match = msg.id_match

SET msg.fecha_lectura = NOW()

WHERE m.id_match = @id_match_chat
    AND m.estado = 'Activo'

    AND @id_usuario_chat IN (
        m.id_usuario1,
        m.id_usuario2
    )

    AND msg.id_emisor <> @id_usuario_chat
    AND msg.fecha_lectura IS NULL

    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE (
            b.id_bloqueador = m.id_usuario1
            AND b.id_bloqueado = m.id_usuario2
        )
        OR (
            b.id_bloqueador = m.id_usuario2
            AND b.id_bloqueado = m.id_usuario1
        )
    );

-- Comprobar cuántos mensajes se han actualizado.

SELECT ROW_COUNT() AS mensajes_marcados_como_leidos;


-- =====================================================
-- FINALIZAR LAS PRUEBAS
-- =====================================================
-- Deshacer las modificaciones de Q21 y Q23.
-- Los 399 registros originales permanecen intactos.

ROLLBACK;

-- =====================================================
-- FIN DEL BLOQUE 4
-- =====================================================


USE nebritinder;

-- =====================================================
-- BLOQUE 5: PRIVACIDAD, BLOQUEOS Y DENUNCIAS
-- =====================================================
-- Q24 - Q28
--
-- Q24 y Q27: Consultas de lectura.
-- Q25: UPDATE.
-- Q26 y Q28: INSERT.
--
-- Los cambios se deshacen al finalizar.
-- Pruebas con los usuarios 8 y 9.

SET @id_usuario = 8;
SET @id_otro_usuario = 9;
SET @activar_modo_discreto = 1;
SET @mostrar_en_descubrimiento = 1;
SET @motivo_denuncia = 'spam';
SET @descripcion_denuncia =
    'He recibido mensajes promocionales no solicitados.';

START TRANSACTION;


-- =====================================================
-- Q24: CONSULTAR CONFIGURACION DE PRIVACIDAD
-- =====================================================
-- Tipo: SELECT
-- Tablas:
-- USUARIO, CONFIGURACION_PRIVACIDAD,
-- SUSCRIPCION, PLAN
--
-- Relaciones:
-- CONFIGURACION_PRIVACIDAD.id_usuario
--     = USUARIO.id_usuario
-- SUSCRIPCION.id_usuario = USUARIO.id_usuario
-- SUSCRIPCION.id_plan = PLAN.id_plan
--
-- Objetivo:
-- Consultar la privacidad del usuario y comprobar
-- si tiene acceso al modo discreto mediante su plan.

SELECT
    u.id_usuario,
    u.email,
    cp.solicita_modo_discreto,
    cp.mostrar_en_descubrimiento,
    cp.fecha_actualizacion,

    CASE
        WHEN EXISTS (
            SELECT 1
            FROM SUSCRIPCION s
            INNER JOIN PLAN pl
                ON s.id_plan = pl.id_plan
            WHERE s.id_usuario = u.id_usuario
                AND s.estado = 'activa'
                AND s.inicio <= NOW()
                AND s.fin > NOW()
                AND pl.modo_discreto_incluido = 1
        )
        THEN 1
        ELSE 0
    END AS modo_discreto_permitido

FROM USUARIO u

INNER JOIN CONFIGURACION_PRIVACIDAD cp
    ON u.id_usuario = cp.id_usuario

WHERE u.id_usuario = @id_usuario;


-- =====================================================
-- Q25: MODIFICAR CONFIGURACION DE PRIVACIDAD
-- =====================================================
-- Tipo: UPDATE
-- Tablas:
-- CONFIGURACION_PRIVACIDAD, USUARIO,
-- SUSCRIPCION, PLAN
--
-- Objetivo:
-- Permitir activar o desactivar el modo discreto.
--
-- Reglas propuestas:
-- 1. El usuario debe tener la cuenta activa.
-- 2. Su plan debe permitir el modo discreto.
-- 3. Al activarlo, el perfil deja de aparecer
--    en descubrimiento.
-- 4. Al desactivarlo, se aplica la visibilidad
--    seleccionada por el usuario.

UPDATE CONFIGURACION_PRIVACIDAD cp

INNER JOIN USUARIO u
    ON cp.id_usuario = u.id_usuario

SET
    cp.solicita_modo_discreto = @activar_modo_discreto,

    cp.mostrar_en_descubrimiento =
        CASE
            WHEN @activar_modo_discreto = 1 THEN 0
            ELSE @mostrar_en_descubrimiento
        END,

    cp.fecha_actualizacion = NOW()

WHERE cp.id_usuario = @id_usuario
    AND u.estado_cuenta = 'activo'

    AND @activar_modo_discreto IN (0, 1)
    AND @mostrar_en_descubrimiento IN (0, 1)

    AND (
        @activar_modo_discreto = 0

        OR EXISTS (
            SELECT 1
            FROM SUSCRIPCION s
            INNER JOIN PLAN pl
                ON s.id_plan = pl.id_plan
            WHERE s.id_usuario = u.id_usuario
                AND s.estado = 'activa'
                AND s.inicio <= NOW()
                AND s.fin > NOW()
                AND pl.modo_discreto_incluido = 1
        )
    );

SELECT ROW_COUNT() AS configuraciones_actualizadas;


-- =====================================================
-- Q26: BLOQUEAR A OTRO USUARIO
-- =====================================================
-- Tipo: INSERT
-- Tablas: BLOQUEO, USUARIO
--
-- Relaciones:
-- BLOQUEO.id_bloqueador = USUARIO.id_usuario
-- BLOQUEO.id_bloqueado = USUARIO.id_usuario
--
-- Objetivo:
-- Registrar el bloqueo de un usuario.
--
-- Comprobaciones:
-- 1. Ambos usuarios existen.
-- 2. No puede bloquearse a sí mismo.
-- 3. No se repite el mismo bloqueo.
-- 4. El bloqueador tiene la cuenta activa.
--
-- MAX(id)+1 se utiliza solo para pruebas locales.

SET @nuevo_id_bloqueo = (
    SELECT COALESCE(MAX(id_bloqueo), 0) + 1
    FROM BLOQUEO
);

INSERT INTO BLOQUEO (
    id_bloqueo,
    id_bloqueador,
    id_bloqueado,
    fecha_bloqueo
)

SELECT
    @nuevo_id_bloqueo,
    bloqueador.id_usuario,
    bloqueado.id_usuario,
    NOW()

FROM USUARIO bloqueador

INNER JOIN USUARIO bloqueado
    ON bloqueado.id_usuario = @id_otro_usuario

WHERE bloqueador.id_usuario = @id_usuario
    AND bloqueador.estado_cuenta = 'activo'
    AND bloqueador.id_usuario <> bloqueado.id_usuario

    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE b.id_bloqueador = bloqueador.id_usuario
          AND b.id_bloqueado = bloqueado.id_usuario
    );

SELECT ROW_COUNT() AS bloqueos_insertados;


-- =====================================================
-- Q27: COMPROBAR BLOQUEOS ENTRE DOS USUARIOS
-- =====================================================
-- Tipo: SELECT
-- Tabla: BLOQUEO
--
-- Objetivo:
-- Comprobar si existe un bloqueo en cualquiera
-- de las dos direcciones.
--
-- Resultado:
-- 1 = Existe bloqueo.
-- 0 = No existe bloqueo.
--
-- Esta consulta servirá para impedir que los
-- usuarios bloqueados interactúen entre sí.

SELECT EXISTS (
    SELECT 1
    FROM BLOQUEO b

    WHERE (
        b.id_bloqueador = @id_usuario
        AND b.id_bloqueado = @id_otro_usuario
    )

    OR (
        b.id_bloqueador = @id_otro_usuario
        AND b.id_bloqueado = @id_usuario
    )
) AS existe_bloqueo;


-- =====================================================
-- Q28: REGISTRAR UNA DENUNCIA
-- =====================================================
-- Tipo: INSERT
-- Tablas: DENUNCIA, USUARIO
--
-- Relaciones:
-- DENUNCIA.id_denunciante = USUARIO.id_usuario
-- DENUNCIA.id_denunciado = USUARIO.id_usuario
-- DENUNCIA.id_administrador = USUARIO.id_usuario
--
-- Objetivo:
-- Registrar una denuncia contra otro usuario.
--
-- Comprobaciones:
-- 1. Ambos usuarios deben existir.
-- 2. Un usuario no puede denunciarse a sí mismo.
-- 3. El motivo no puede estar vacío.
-- 4. La descripción debe contener información.
-- 5. La denuncia se registra como pendiente.
--
-- El administrador se asignará posteriormente.

SET @nuevo_id_denuncia = (
    SELECT COALESCE(MAX(id_denuncia), 0) + 1
    FROM DENUNCIA
);

INSERT INTO DENUNCIA (
    id_denuncia,
    id_denunciante,
    id_denunciado,
    motivo,
    descripcion,
    fecha_denuncia,
    estado,
    id_administrador
)

SELECT
    @nuevo_id_denuncia,
    denunciante.id_usuario,
    denunciado.id_usuario,
    TRIM(@motivo_denuncia),
    TRIM(@descripcion_denuncia),
    NOW(),
    'pendiente',
    NULL

FROM USUARIO denunciante

INNER JOIN USUARIO denunciado
    ON denunciado.id_usuario = @id_otro_usuario

WHERE denunciante.id_usuario = @id_usuario
    AND denunciante.estado_cuenta = 'activo'
    AND denunciante.id_usuario <> denunciado.id_usuario

    AND @motivo_denuncia IS NOT NULL
    AND CHAR_LENGTH(TRIM(@motivo_denuncia))
        BETWEEN 1 AND 100

    AND @descripcion_denuncia IS NOT NULL
    AND CHAR_LENGTH(TRIM(@descripcion_denuncia))
        BETWEEN 10 AND 2000;

SELECT ROW_COUNT() AS denuncias_insertadas;


-- =====================================================
-- FINALIZAR LAS PRUEBAS
-- =====================================================
-- Deshacer las modificaciones realizadas:
-- Q25: Configuracion de privacidad.
-- Q26: Bloqueo de usuario.
-- Q28: Registro de denuncia.
--
-- Los 399 registros originales permanecen intactos
-- si se ejecuta todo el bloque sin errores.

ROLLBACK;

-- =====================================================
-- FIN DEL BLOQUE 5
-- =====================================================


USE nebritinder;

-- =====================================================
-- BLOQUE 6: CONEXIONES A CIEGAS (Q29 - Q33)
-- =====================================================
-- Tablas:
-- PREGUNTA_A_CIEGAS, SESION_A_CIEGAS,
-- RESPUESTA_CIEGAS, ACTIVACION_SERVICIO,
-- SERVICIO, USUARIO, BLOQUEO y PERFIL.
--
-- Q29, Q32: SELECT.
-- Q30: UPDATE + INSERT.
-- Q31: INSERT.
-- Q33: UPDATE + SELECT.
--
-- Prueba: usuario 8 inicia una sesion con usuario 10
-- mediante la activacion 5 (CIEGAS_EXTRA).
--
-- Los ID actuales NO tienen AUTO_INCREMENT.
-- MAX(id)+1 se utiliza solo para pruebas locales.

SET @id_usuario_ciegas = 8;
SET @id_otra_persona = 10;
SET @id_activacion_ciegas = 5;
SET @id_pregunta_ciegas = 11;
SET @respuesta_nueva =
    'Me gustaria aprender fotografia y viajar mas.';


-- =====================================================
-- Q29: CONSULTAR LAS PREGUNTAS ACTIVAS
-- =====================================================
-- Tipo: SELECT
-- Tabla: PREGUNTA_A_CIEGAS
-- Objetivo: Mostrar las preguntas disponibles
-- para utilizar en una sesion a ciegas.

SELECT
    p.id_pregunta,
    p.enunciado,
    p.categoria
FROM PREGUNTA_A_CIEGAS p
WHERE p.activa = 1
ORDER BY p.categoria, p.id_pregunta;


START TRANSACTION;


-- =====================================================
-- Q30: CREAR UNA SESION A CIEGAS
-- =====================================================
-- Tipo: UPDATE + INSERT
-- Tablas:
-- ACTIVACION_SERVICIO, SERVICIO, USUARIO,
-- BLOQUEO y SESION_A_CIEGAS
--
-- Relaciones:
-- ACTIVACION_SERVICIO.id_usuario -> USUARIO
-- ACTIVACION_SERVICIO.id_servicio -> SERVICIO
-- SESION_A_CIEGAS.id_usuario1 -> USUARIO
-- SESION_A_CIEGAS.id_usuario2 -> USUARIO
-- SESION_A_CIEGAS.id_activacion_consumida
--     -> ACTIVACION_SERVICIO
--
-- Objetivo:
-- Crear una sesion entre dos usuarios distintos,
-- comprobando que:
-- 1. Ambos usuarios tienen cuentas activas.
-- 2. No existe un bloqueo.
-- 3. No existe una sesion abierta entre ambos.
-- 4. El iniciador dispone de un credito valido.
--
-- Regla propuesta: el iniciador consume un credito.

-- Reservar un credito disponible.

UPDATE ACTIVACION_SERVICIO a

INNER JOIN SERVICIO sv
    ON sv.id_servicio = a.id_servicio

INNER JOIN USUARIO u1
    ON u1.id_usuario = a.id_usuario

INNER JOIN USUARIO u2
    ON u2.id_usuario = @id_otra_persona

SET a.creditos_usados = a.creditos_usados + 1

WHERE a.id_activacion = @id_activacion_ciegas
    AND a.id_usuario = @id_usuario_ciegas
    AND sv.codigo = 'CIEGAS_EXTRA'
    AND sv.activo = 1
    AND a.estado = 'activa'
    AND a.inicio <= NOW()
    AND a.fin > NOW()
    AND a.creditos_usados < a.creditos_total
    AND u1.estado_cuenta = 'activo'
    AND u2.estado_cuenta = 'activo'
    AND u1.id_usuario <> u2.id_usuario

    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE (
            b.id_bloqueador = u1.id_usuario
            AND b.id_bloqueado = u2.id_usuario
        )
        OR (
            b.id_bloqueador = u2.id_usuario
            AND b.id_bloqueado = u1.id_usuario
        )
    )

    AND NOT EXISTS (
        SELECT 1
        FROM SESION_A_CIEGAS s
        WHERE s.estado = 'En proceso'
            AND (
                (
                    s.id_usuario1 = u1.id_usuario
                    AND s.id_usuario2 = u2.id_usuario
                )
                OR (
                    s.id_usuario1 = u2.id_usuario
                    AND s.id_usuario2 = u1.id_usuario
                )
            )
    );

-- Comprobar si se ha reservado el credito.

SET @credito_reservado = ROW_COUNT();

-- Marcar la activacion como consumida
-- si ya no quedan creditos.

UPDATE ACTIVACION_SERVICIO
SET estado = 'consumida'
WHERE id_activacion = @id_activacion_ciegas
    AND @credito_reservado = 1
    AND creditos_usados >= creditos_total;

-- Obtener un ID para la prueba local.

SET @nuevo_id_sesion = (
    SELECT COALESCE(MAX(id_sesion), 0) + 1
    FROM SESION_A_CIEGAS
);

-- Crear la sesion si se ha reservado el credito.

INSERT INTO SESION_A_CIEGAS (
    id_sesion,
    id_usuario1,
    id_usuario2,
    fecha_inicio,
    fecha_fin,
    estado,
    aceptar_revelar1,
    aceptar_revelar2,
    id_activacion_consumida
)

SELECT
    @nuevo_id_sesion,
    @id_usuario_ciegas,
    @id_otra_persona,
    NOW(),
    NULL,
    'En proceso',
    0,
    0,
    @id_activacion_ciegas

FROM ACTIVACION_SERVICIO a

WHERE a.id_activacion = @id_activacion_ciegas
    AND a.id_usuario = @id_usuario_ciegas
    AND @credito_reservado = 1;

SET @sesion_creada = ROW_COUNT();

SELECT
    @credito_reservado AS creditos_reservados,
    @sesion_creada AS sesiones_creadas;


-- =====================================================
-- Q31: RESPONDER A UNA PREGUNTA
-- =====================================================
-- Tipo: INSERT
-- Tablas:
-- RESPUESTA_CIEGAS, SESION_A_CIEGAS,
-- PREGUNTA_A_CIEGAS
--
-- Relaciones:
-- RESPUESTA_CIEGAS.id_sesion
--     -> SESION_A_CIEGAS.id_sesion
-- RESPUESTA_CIEGAS.id_pregunta
--     -> PREGUNTA_A_CIEGAS.id_pregunta
-- RESPUESTA_CIEGAS.id_usuario
--     -> USUARIO.id_usuario
--
-- Objetivo:
-- Guardar la respuesta de un participante.
-- Evitar respuestas duplicadas a la misma
-- pregunta dentro de una sesion.

SET @nuevo_id_respuesta = (
    SELECT COALESCE(MAX(id_respuesta), 0) + 1
    FROM RESPUESTA_CIEGAS
);

INSERT INTO RESPUESTA_CIEGAS (
    id_respuesta,
    id_sesion,
    id_pregunta,
    id_usuario,
    respuesta,
    fecha_respuesta
)

SELECT
    @nuevo_id_respuesta,
    s.id_sesion,
    p.id_pregunta,
    @id_usuario_ciegas,
    TRIM(@respuesta_nueva),
    NOW()

FROM SESION_A_CIEGAS s

INNER JOIN PREGUNTA_A_CIEGAS p
    ON p.id_pregunta = @id_pregunta_ciegas

WHERE s.id_sesion = @nuevo_id_sesion
    AND @sesion_creada = 1
    AND s.estado = 'En proceso'
    AND @id_usuario_ciegas IN (
        s.id_usuario1,
        s.id_usuario2
    )
    AND p.activa = 1
    AND @respuesta_nueva IS NOT NULL
    AND CHAR_LENGTH(TRIM(@respuesta_nueva))
        BETWEEN 1 AND 2000

    AND NOT EXISTS (
        SELECT 1
        FROM RESPUESTA_CIEGAS r
        WHERE r.id_sesion = s.id_sesion
            AND r.id_pregunta = p.id_pregunta
            AND r.id_usuario = @id_usuario_ciegas
    );

SELECT ROW_COUNT() AS respuestas_insertadas;


-- =====================================================
-- Q32: CONSULTAR PREGUNTAS Y RESPUESTAS
-- =====================================================
-- Tipo: SELECT
-- Tablas:
-- SESION_A_CIEGAS, PREGUNTA_A_CIEGAS,
-- RESPUESTA_CIEGAS, PERFIL
--
-- Objetivo:
-- Mostrar las preguntas y respuestas
-- de una sesion a sus participantes.
--
-- La identidad del otro participante permanece
-- oculta hasta que ambos acepten revelarla.

SELECT
    s.id_sesion,
    s.estado AS estado_sesion,
    p.id_pregunta,
    p.enunciado,
    p.categoria,

    CASE
        WHEN r.id_respuesta IS NULL THEN NULL

        WHEN r.id_usuario = @id_usuario_ciegas
            THEN 'Tu respuesta'

        WHEN s.aceptar_revelar1 = 1
            AND s.aceptar_revelar2 = 1
            THEN COALESCE(per.nombre, 'Otra persona')

        ELSE 'Participante anonimo'
    END AS autor_respuesta,

    r.respuesta,
    r.fecha_respuesta

FROM SESION_A_CIEGAS s

CROSS JOIN PREGUNTA_A_CIEGAS p

LEFT JOIN RESPUESTA_CIEGAS r
    ON r.id_sesion = s.id_sesion
    AND r.id_pregunta = p.id_pregunta

LEFT JOIN PERFIL per
    ON per.id_usuario = r.id_usuario

WHERE s.id_sesion = @nuevo_id_sesion
    AND @id_usuario_ciegas IN (
        s.id_usuario1,
        s.id_usuario2
    )
    AND p.activa = 1

ORDER BY
    p.id_pregunta,
    r.fecha_respuesta,
    r.id_respuesta;


-- =====================================================
-- Q33: ACEPTAR REVELAR LA IDENTIDAD
-- =====================================================
-- Tipo: UPDATE + SELECT
-- Tablas: SESION_A_CIEGAS, PERFIL
--
-- Objetivo:
-- Registrar la decision del usuario.
-- La identidad solo se revela cuando
-- los dos participantes han aceptado.
--
-- Cada usuario modifica unicamente su decision.

UPDATE SESION_A_CIEGAS s

SET
    s.aceptar_revelar1 = CASE
        WHEN s.id_usuario1 = @id_usuario_ciegas
            THEN 1
        ELSE s.aceptar_revelar1
    END,

    s.aceptar_revelar2 = CASE
        WHEN s.id_usuario2 = @id_usuario_ciegas
            THEN 1
        ELSE s.aceptar_revelar2
    END

WHERE s.id_sesion = @nuevo_id_sesion
    AND s.estado = 'En proceso'
    AND @id_usuario_ciegas IN (
        s.id_usuario1,
        s.id_usuario2
    );

-- Consultar si las identidades pueden revelarse.

SELECT
    s.id_sesion,

    CASE
        WHEN s.aceptar_revelar1 = 1
            AND s.aceptar_revelar2 = 1
            THEN 1
        ELSE 0
    END AS identidades_reveladas,

    CASE
        WHEN s.aceptar_revelar1 = 1
            AND s.aceptar_revelar2 = 1
            THEN p_otro.nombre
        ELSE NULL
    END AS nombre_otro_usuario

FROM SESION_A_CIEGAS s

LEFT JOIN PERFIL p_otro
    ON p_otro.id_usuario = CASE
        WHEN s.id_usuario1 = @id_usuario_ciegas
            THEN s.id_usuario2
        ELSE s.id_usuario1
    END

WHERE s.id_sesion = @nuevo_id_sesion
    AND @id_usuario_ciegas IN (
        s.id_usuario1,
        s.id_usuario2
    );


-- =====================================================
-- FINALIZAR LAS PRUEBAS
-- =====================================================
-- Se deshacen los INSERT y UPDATE.
-- No se modifican los 399 registros originales.

ROLLBACK;

-- =====================================================
-- FIN DEL BLOQUE 6
-- =====================================================


USE nebritinder;

-- =====================================================
-- BLOQUE 7: EVENTOS Y MINIMAPA
-- =====================================================
-- Q34 - Q38
--
-- Q34, Q35, Q37 y Q38: SELECT.
-- Q36: INSERT.
--
-- Solo Q36 modifica registros.
-- La transaccion permite deshacer el cambio.
--
-- Variables para realizar las pruebas.

SET @codigo_zona_eventos = 'CAN';
SET @id_evento = 3;
SET @id_usuario_evento = 8;
SET @visible_en_evento = 1;

SET @id_usuario_mapa = 8;
SET @codigo_zona_mapa = 'ALI';


-- =====================================================
-- Q34: BUSCAR EVENTOS DISPONIBLES POR ZONA
-- =====================================================
-- Tipo: SELECT
-- Tablas: EVENTO, ZONA_MAPA
-- Relacion:
-- EVENTO.id_zona = ZONA_MAPA.id_zona
-- Cardinalidad: N:1
--
-- Objetivo: Mostrar eventos disponibles,
-- filtrando por zona y fecha.
-- Se excluyen eventos cancelados, terminados
-- o con fechas incoherentes.
--
-- Para consultar todas las zonas:
-- SET @codigo_zona_eventos = NULL;

SELECT
    e.id_evento,
    e.nombre AS nombre_evento,
    e.tipo,
    e.ciudad,
    z.codigo_zona,
    z.nombre_zona,
    e.inicio,
    e.fin,
    e.organizador,
    e.estado
FROM EVENTO e

INNER JOIN ZONA_MAPA z
    ON e.id_zona = z.id_zona

WHERE e.estado IN ('programado', 'en_curso')
    AND e.fin > NOW()
    AND e.fin > e.inicio

    AND (
        @codigo_zona_eventos IS NULL
        OR z.codigo_zona = @codigo_zona_eventos
    )

ORDER BY e.inicio ASC
LIMIT 30;


-- =====================================================
-- Q35: CONSULTAR LOS DETALLES DE UN EVENTO
-- =====================================================
-- Tipo: SELECT
-- Tablas:
-- EVENTO, ZONA_MAPA, PARTICIPACION_EVENTO
--
-- Relaciones:
-- EVENTO.id_zona = ZONA_MAPA.id_zona
-- PARTICIPACION_EVENTO.id_evento = EVENTO.id_evento
--
-- Objetivo: Mostrar los detalles de un evento,
-- el numero de inscritos y cuantos han aceptado
-- aparecer como participantes visibles.

SELECT
    e.id_evento,
    e.nombre,
    e.tipo,
    e.ciudad,
    z.nombre_zona,
    e.inicio,
    e.fin,
    e.organizador,
    e.estado,

    COUNT(pe.id_participacion)
        AS total_inscritos,

    COUNT(
        CASE
            WHEN pe.visible_en_evento = 1
            THEN 1
        END
    ) AS inscritos_visibles

FROM EVENTO e

INNER JOIN ZONA_MAPA z
    ON z.id_zona = e.id_zona

LEFT JOIN PARTICIPACION_EVENTO pe
    ON pe.id_evento = e.id_evento

WHERE e.id_evento = @id_evento

GROUP BY
    e.id_evento,
    e.nombre,
    e.tipo,
    e.ciudad,
    z.nombre_zona,
    e.inicio,
    e.fin,
    e.organizador,
    e.estado;


-- =====================================================
-- INICIAR TRANSACCION DE PRUEBA
-- =====================================================

START TRANSACTION;


-- =====================================================
-- Q36: INSCRIBIR A UN USUARIO EN UN EVENTO
-- =====================================================
-- Tipo: INSERT
-- Tablas:
-- PARTICIPACION_EVENTO, USUARIO, EVENTO
--
-- Relaciones:
-- PARTICIPACION_EVENTO.id_usuario
--     = USUARIO.id_usuario
-- PARTICIPACION_EVENTO.id_evento
--     = EVENTO.id_evento
--
-- Objetivo: Registrar a un usuario en un evento.
--
-- Condiciones:
-- 1. Usuario activo y con email verificado.
-- 2. Evento programado y futuro.
-- 3. No existe otra inscripcion del usuario.
-- 4. El usuario elige su visibilidad.
--
-- MAX(id)+1 se utiliza solo para pruebas
-- locales y no es seguro en produccion.

SET @nuevo_id_participacion = (
    SELECT COALESCE(MAX(id_participacion), 0) + 1
    FROM PARTICIPACION_EVENTO
);

INSERT INTO PARTICIPACION_EVENTO (
    id_participacion,
    id_usuario,
    id_evento,
    fecha_checkin,
    fecha_checkout,
    visible_en_evento
)

SELECT
    @nuevo_id_participacion,
    u.id_usuario,
    e.id_evento,
    NULL,
    NULL,
    @visible_en_evento

FROM USUARIO u

INNER JOIN EVENTO e
    ON e.id_evento = @id_evento

WHERE u.id_usuario = @id_usuario_evento
    AND u.estado_cuenta = 'activo'
    AND u.email_verificado = 1
    AND @visible_en_evento IN (0, 1)
    AND e.estado = 'programado'
    AND e.inicio > NOW()
    AND e.fin > e.inicio

    AND NOT EXISTS (
        SELECT 1
        FROM PARTICIPACION_EVENTO pe
        WHERE pe.id_evento = e.id_evento
            AND pe.id_usuario = u.id_usuario
    );

SELECT ROW_COUNT() AS inscripciones_insertadas;


-- =====================================================
-- Q37: MOSTRAR PARTICIPANTES VISIBLES DEL EVENTO
-- =====================================================
-- Tipo: SELECT
-- Tablas:
-- EVENTO, PARTICIPACION_EVENTO, USUARIO,
-- PERFIL, CONFIGURACION_PRIVACIDAD, BLOQUEO
--
-- Objetivo: Mostrar los usuarios inscritos que
-- han aceptado aparecer en el evento.
--
-- Solo permite consultar a usuarios inscritos.
-- Excluye perfiles en modo discreto, bloqueados
-- y al propio usuario.
--
-- No confundir inscripcion con asistencia:
-- fecha_checkin puede seguir siendo NULL.

SELECT
    e.id_evento,
    u.id_usuario,
    p.nombre AS participante,
    p.ciudad,
    pe.fecha_checkin

FROM EVENTO e

INNER JOIN PARTICIPACION_EVENTO pe
    ON pe.id_evento = e.id_evento

INNER JOIN USUARIO u
    ON u.id_usuario = pe.id_usuario

INNER JOIN PERFIL p
    ON p.id_usuario = u.id_usuario

INNER JOIN CONFIGURACION_PRIVACIDAD cp
    ON cp.id_usuario = u.id_usuario

WHERE e.id_evento = @id_evento
    AND pe.visible_en_evento = 1
    AND u.id_usuario <> @id_usuario_evento
    AND u.estado_cuenta = 'activo'
    AND u.email_verificado = 1
    AND cp.solicita_modo_discreto = 0

    -- El usuario que consulta debe estar inscrito.

    AND EXISTS (
        SELECT 1
        FROM PARTICIPACION_EVENTO propia
        WHERE propia.id_evento = e.id_evento
            AND propia.id_usuario = @id_usuario_evento
    )

    -- Comprobar bloqueos en ambas direcciones.

    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE (
            b.id_bloqueador = @id_usuario_evento
            AND b.id_bloqueado = u.id_usuario
        )
        OR (
            b.id_bloqueador = u.id_usuario
            AND b.id_bloqueado = @id_usuario_evento
        )
    )

ORDER BY p.nombre ASC;


-- =====================================================
-- Q38: MOSTRAR USUARIOS VISIBLES EN EL MINIMAPA
-- =====================================================
-- Tipo: SELECT
-- Tablas:
-- PRESENCIA_MAPA, ZONA_MAPA, USUARIO, PERFIL,
-- CONFIGURACION_MAPA, CONFIGURACION_PRIVACIDAD,
-- SUSCRIPCION, PLAN, BLOQUEO
--
-- Relaciones:
-- PRESENCIA_MAPA.id_zona = ZONA_MAPA.id_zona
-- PRESENCIA_MAPA.id_usuario = USUARIO.id_usuario
-- CONFIGURACION_MAPA.id_usuario = USUARIO.id_usuario
-- SUSCRIPCION.id_usuario = USUARIO.id_usuario
-- SUSCRIPCION.id_plan = PLAN.id_plan
--
-- Objetivo: Mostrar usuarios con presencia
-- temporal en una zona determinada.
--
-- Comprobaciones:
-- 1. El usuario que consulta tiene acceso al minimapa.
-- 2. El usuario mostrado ha dado consentimiento.
-- 3. Su perfil no esta en modo discreto.
-- 4. Su presencia no ha caducado.
-- 5. No existe un bloqueo entre los usuarios.
-- 6. No se muestra una ubicacion GPS exacta.

SELECT
    u.id_usuario,
    pf.nombre,
    z.codigo_zona,
    z.nombre_zona,
    z.tipo_zona,
    pm.ultima_actualizacion,
    pm.fecha_expiracion

FROM PRESENCIA_MAPA pm

INNER JOIN USUARIO u
    ON pm.id_usuario = u.id_usuario

INNER JOIN PERFIL pf
    ON pf.id_usuario = u.id_usuario

INNER JOIN ZONA_MAPA z
    ON z.id_zona = pm.id_zona

INNER JOIN CONFIGURACION_MAPA cm
    ON cm.id_usuario = u.id_usuario

INNER JOIN CONFIGURACION_PRIVACIDAD cp
    ON cp.id_usuario = u.id_usuario

WHERE u.id_usuario <> @id_usuario_mapa
    AND u.estado_cuenta = 'activo'
    AND u.email_verificado = 1
    AND cm.consentimiento = 1
    AND cm.visible_mapa = 1
    AND cp.solicita_modo_discreto = 0
    AND pm.fecha_expiracion > NOW()
    AND z.codigo_zona = @codigo_zona_mapa

    -- Comprobar que el usuario que consulta
    -- tiene un plan activo con minimapa incluido.

    AND EXISTS (
        SELECT 1
        FROM USUARIO solicitante

        INNER JOIN SUSCRIPCION s
            ON s.id_usuario = solicitante.id_usuario

        INNER JOIN PLAN pl
            ON pl.id_plan = s.id_plan

        WHERE solicitante.id_usuario = @id_usuario_mapa
            AND solicitante.estado_cuenta = 'activo'
            AND solicitante.email_verificado = 1
            AND s.estado = 'activa'
            AND s.inicio <= NOW()
            AND s.fin > NOW()
            AND pl.minimapa_incluido = 1
            AND pl.activo = 1
    )

    -- Excluir usuarios bloqueados.

    AND NOT EXISTS (
        SELECT 1
        FROM BLOQUEO b
        WHERE (
            b.id_bloqueador = @id_usuario_mapa
            AND b.id_bloqueado = u.id_usuario
        )
        OR (
            b.id_bloqueador = u.id_usuario
            AND b.id_bloqueado = @id_usuario_mapa
        )
    )

ORDER BY pm.ultima_actualizacion DESC;


-- =====================================================
-- FINALIZAR LAS PRUEBAS
-- =====================================================
-- Deshacer la inscripcion realizada en Q36.

ROLLBACK;

-- =====================================================
-- FIN DEL BLOQUE 7
-- =====================================================


USE nebritinder;

-- =====================================================
-- BLOQUE 8: PLANES, SUSCRIPCIONES Y SERVICIOS
-- =====================================================
-- Q39 - Q43
--
-- Q39, Q40, Q41: SELECT
-- Q42, Q43: INSERT
--
-- Relaciones principales:
-- USUARIO 1:N SUSCRIPCION
-- PLAN 1:N SUSCRIPCION
-- USUARIO 1:N COMPRA_SERVICIO
-- SERVICIO 1:N COMPRA_SERVICIO
-- COMPRA_SERVICIO 1:0..1 ACTIVACION_SERVICIO
--
-- Las pruebas de escritura utilizan ROLLBACK.
-- No se realizan pagos reales.
--
-- MAX(id)+1 se utiliza solo en pruebas locales.
-- No es seguro para producción con usuarios simultáneos.

SET @id_usuario_servicio = 8;
SET @codigo_servicio = 'MAPA_24H';


-- =====================================================
-- Q39: CONSULTAR LOS PLANES DISPONIBLES
-- =====================================================
-- Tipo: SELECT
-- Tabla: PLAN
-- Objetivo: Mostrar los planes activos,
-- precios y funcionalidades incluidas.

SELECT
    p.id_plan,
    p.nombre AS nombre_plan,
    p.precio_mensual,
    p.likes_diarios,
    p.sesiones_ciegas_mes,
    p.minimapa_incluido,
    p.modo_discreto_incluido,
    p.filtros_avanzados,
    p.prioridad_descubrimiento

FROM PLAN p

WHERE p.activo = 1

ORDER BY p.precio_mensual ASC;


-- =====================================================
-- Q40: OBTENER LA SUSCRIPCION VIGENTE DE UN USUARIO
-- =====================================================
-- Tipo: SELECT
-- Tablas: USUARIO, SUSCRIPCION, PLAN
--
-- Relaciones:
-- USUARIO.id_usuario = SUSCRIPCION.id_usuario
-- SUSCRIPCION.id_plan = PLAN.id_plan
--
-- Objetivo:
-- Consultar el plan contratado, la fecha de
-- caducidad y las funcionalidades disponibles.

SELECT
    u.id_usuario,
    u.email,
    s.id_suscripcion,
    p.nombre AS nombre_plan,
    s.precio_contratado,
    s.inicio,
    s.fin,
    s.estado,
    s.renovacion_automatica,
    p.likes_diarios,
    p.sesiones_ciegas_mes,
    p.minimapa_incluido,
    p.modo_discreto_incluido,
    p.filtros_avanzados,
    p.prioridad_descubrimiento

FROM USUARIO u

INNER JOIN SUSCRIPCION s
    ON s.id_usuario = u.id_usuario

INNER JOIN PLAN p
    ON p.id_plan = s.id_plan

WHERE u.id_usuario = @id_usuario_servicio
    AND u.estado_cuenta = 'activo'
    AND s.estado = 'activa'
    AND s.inicio <= NOW()
    AND s.fin > NOW()
    AND p.activo = 1

ORDER BY
    s.inicio DESC,
    s.id_suscripcion DESC

LIMIT 1;


-- =====================================================
-- Q41: CONSULTAR SERVICIOS Y CREDITOS DISPONIBLES
-- =====================================================
-- Tipo: SELECT
-- Tablas: SERVICIO, ACTIVACION_SERVICIO
--
-- Relaciones:
-- ACTIVACION_SERVICIO.id_servicio
--     = SERVICIO.id_servicio
-- ACTIVACION_SERVICIO.id_usuario
--     = USUARIO.id_usuario
--
-- Objetivo:
-- Mostrar servicios especiales disponibles:
-- HOT_BOOST, CIEGAS_EXTRA y MAPA_24H.
--
-- Ademas, consultar las activaciones vigentes
-- y los creditos restantes del usuario.

SELECT
    sv.id_servicio,
    sv.codigo,
    sv.nombre AS servicio,
    sv.precio,
    sv.duracion_horas,
    sv.creditos AS creditos_por_compra,

    COUNT(a.id_activacion)
        AS activaciones_vigentes,

    COALESCE(
        SUM(
            a.creditos_total - a.creditos_usados
        ), 0
    ) AS creditos_disponibles,

    MAX(a.fin) AS ultima_fecha_expiracion

FROM SERVICIO sv

LEFT JOIN ACTIVACION_SERVICIO a
    ON a.id_servicio = sv.id_servicio
    AND a.id_usuario = @id_usuario_servicio
    AND a.estado = 'activa'
    AND a.inicio <= NOW()
    AND a.fin > NOW()

WHERE sv.activo = 1

GROUP BY
    sv.id_servicio,
    sv.codigo,
    sv.nombre,
    sv.precio,
    sv.duracion_horas,
    sv.creditos

ORDER BY
    sv.precio ASC,
    sv.nombre ASC;


-- =====================================================
-- INICIAR TRANSACCION DE PRUEBA
-- =====================================================
-- Q42 y Q43 deben ejecutarse juntas.
-- Si hay algun error antes del ROLLBACK,
-- ejecutarlo manualmente en la misma conexion.

START TRANSACTION;


-- =====================================================
-- Q42: REGISTRAR UNA COMPRA CONFIRMADA
-- =====================================================
-- Tipo: INSERT
-- Tablas: COMPRA_SERVICIO, USUARIO, SERVICIO
--
-- Relaciones:
-- COMPRA_SERVICIO.id_usuario
--     = USUARIO.id_usuario
-- COMPRA_SERVICIO.id_servicio
--     = SERVICIO.id_servicio
--
-- Objetivo:
-- Registrar una compra ficticia de un servicio.
--
-- Condiciones:
-- 1. Usuario activo y verificado.
-- 2. Servicio activo.
-- 3. Importe obtenido del catalogo.
-- 4. Referencia de pago unica.
--
-- IMPORTANTE:
-- Esta query simula un pago ya confirmado.
-- En produccion, solo el backend puede confirmar
-- una compra tras verificar el pago real.

SET @nuevo_id_compra = (
    SELECT COALESCE(MAX(id_compra), 0) + 1
    FROM COMPRA_SERVICIO
);

SET @referencia_demo_compra = CONCAT(
    'PAGO-DEMO-B08-',
    REPLACE(UUID(), '-', '')
);

INSERT INTO COMPRA_SERVICIO (
    id_compra,
    id_usuario,
    id_servicio,
    importe_pagado,
    estado,
    proveedor_pago,
    referencia_pago,
    fecha_compra,
    fecha_confirmacion
)

SELECT
    @nuevo_id_compra,
    u.id_usuario,
    sv.id_servicio,
    sv.precio,
    'confirmada',
    'demo',
    @referencia_demo_compra,
    NOW(),
    NOW()

FROM USUARIO u

INNER JOIN SERVICIO sv
    ON sv.codigo = @codigo_servicio

WHERE u.id_usuario = @id_usuario_servicio
    AND u.estado_cuenta = 'activo'
    AND u.email_verificado = 1
    AND sv.activo = 1

    AND (
        sv.duracion_horas > 0
        OR sv.creditos > 0
    );

SET @compra_creada = ROW_COUNT();

SELECT
    @compra_creada AS compras_insertadas;


-- =====================================================
-- Q43: ACTIVAR UN SERVICIO ADQUIRIDO
-- =====================================================
-- Tipo: INSERT
-- Tablas:
-- ACTIVACION_SERVICIO, COMPRA_SERVICIO,
-- USUARIO, SERVICIO
--
-- Relaciones:
-- ACTIVACION_SERVICIO.id_compra
--     = COMPRA_SERVICIO.id_compra
-- ACTIVACION_SERVICIO.id_servicio
--     = SERVICIO.id_servicio
-- ACTIVACION_SERVICIO.id_usuario
--     = USUARIO.id_usuario
--
-- Objetivo:
-- Activar un servicio comprado y confirmado.
--
-- Condiciones:
-- 1. La compra existe y esta confirmada.
-- 2. Usuario y servicio coinciden.
-- 3. No existe otra activacion de esa compra.
-- 4. Los creditos se inicializan sin consumir.
--
-- Servicios temporales:
-- Caducan segun duracion_horas.
--
-- Servicios de creditos sin duracion:
-- Se propone vigencia de 30 dias.
-- Esta regla debe aprobarse con el equipo.

SET @nuevo_id_activacion = (
    SELECT COALESCE(MAX(id_activacion), 0) + 1
    FROM ACTIVACION_SERVICIO
);

INSERT INTO ACTIVACION_SERVICIO (
    id_activacion,
    id_usuario,
    id_servicio,
    id_compra,
    id_suscripcion,
    inicio,
    fin,
    creditos_total,
    creditos_usados,
    estado
)

SELECT
    @nuevo_id_activacion,
    c.id_usuario,
    c.id_servicio,
    c.id_compra,
    NULL,
    NOW(),

    CASE
        WHEN sv.duracion_horas > 0
        THEN DATE_ADD(
            NOW(),
            INTERVAL sv.duracion_horas HOUR
        )
        ELSE DATE_ADD(
            NOW(),
            INTERVAL 30 DAY
        )
    END,

    sv.creditos,
    0,
    'activa'

FROM COMPRA_SERVICIO c

INNER JOIN SERVICIO sv
    ON sv.id_servicio = c.id_servicio

INNER JOIN USUARIO u
    ON u.id_usuario = c.id_usuario

WHERE c.id_compra = @nuevo_id_compra
    AND @compra_creada = 1
    AND c.id_usuario = @id_usuario_servicio
    AND c.estado = 'confirmada'
    AND c.fecha_confirmacion <= NOW()
    AND u.estado_cuenta = 'activo'
    AND sv.activo = 1

    AND (
        sv.duracion_horas > 0
        OR sv.creditos > 0
    )

    AND NOT EXISTS (
        SELECT 1
        FROM ACTIVACION_SERVICIO a
        WHERE a.id_compra = c.id_compra
    );

SET @activacion_creada = ROW_COUNT();

SELECT
    @nuevo_id_compra AS id_compra_prueba,
    @compra_creada AS compras_insertadas,
    @activacion_creada AS activaciones_insertadas;


-- Comprobar la activacion registrada.

SELECT
    c.id_compra,
    c.estado AS estado_compra,
    sv.nombre AS servicio,
    a.id_activacion,
    a.inicio,
    a.fin,
    a.creditos_total,
    a.creditos_usados

FROM COMPRA_SERVICIO c

LEFT JOIN ACTIVACION_SERVICIO a
    ON a.id_compra = c.id_compra

INNER JOIN SERVICIO sv
    ON sv.id_servicio = c.id_servicio

WHERE c.id_compra = @nuevo_id_compra
    AND @compra_creada = 1;


-- =====================================================
-- FINALIZAR LAS PRUEBAS
-- =====================================================
-- Deshacer las inserciones de Q42 y Q43.

ROLLBACK;

-- Comprobar que no quedan registros nuevos.

SELECT
    (
        SELECT COUNT(*)
        FROM COMPRA_SERVICIO
        WHERE id_compra = @nuevo_id_compra
    ) AS compras_restantes,

    (
        SELECT COUNT(*)
        FROM ACTIVACION_SERVICIO
        WHERE id_activacion = @nuevo_id_activacion
    ) AS activaciones_restantes;


-- =====================================================
-- FIN DEL BLOQUE 8
-- =====================================================


USE nebritinder;

-- =============================================================
-- BLOQUE 9: PROMOCIONES, QR Y TOKENS (Q44 - Q48)
-- =============================================================
-- Tablas: USUARIO, EVENTO, PARTICIPACION_EVENTO,
--         TOKEN_PROMOCIONAL y CANJE_TOKEN.
--
-- Los tokens de este modelo corresponden a un usuario y evento.
-- NO existe todavia una tabla CAMPANA ni un saldo NebriPoints.
-- El SQL no dibuja el QR: genera/valida un codigo que una futura
-- aplicacion podra incluir en un QR.
--
-- Q44 y Q46 escriben; el ROLLBACK final deshace ambas pruebas.
-- MAX(id)+1 es SOLO para pruebas locales (no concurrencia).
-- Valores elegidos: usuario 6, inscrito en el evento 3,
-- programado para el 12/12/2026 en los datos de ejemplo.

SET @id_usuario_token = 6;
SET @id_evento_token = 3;
SET @punto_canje = 'Acceso de prueba al evento';

START TRANSACTION;

-- =============================================================
-- Q44: EMITIR UN TOKEN PROMOCIONAL PARA UN EVENTO
-- =============================================================
-- Tipo: INSERT
-- Relaciones:
-- TOKEN_PROMOCIONAL.id_usuario = USUARIO.id_usuario
-- TOKEN_PROMOCIONAL.id_evento = EVENTO.id_evento
-- PARTICIPACION_EVENTO(id_usuario, id_evento) asocia asistente/evento.
-- Objetivo: crear un codigo aleatorio para un usuario inscrito.
-- Se almacena solamente su SHA-256, nunca el codigo en claro.
-- Reglas de negocio propuestas: un unico token vigente por usuario
-- y evento; usuario activo/verificado; evento programado y futuro.

SET @codigo_qr_demo = LOWER(HEX(RANDOM_BYTES(24)));
SET @nuevo_id_token = (
    SELECT COALESCE(MAX(id_token), 0) + 1
    FROM TOKEN_PROMOCIONAL
);

INSERT INTO TOKEN_PROMOCIONAL (
    id_token, id_usuario, id_evento, codigo_hash,
    fecha_emision, fecha_expiracion, estado
)
SELECT DISTINCT
    @nuevo_id_token, u.id_usuario, e.id_evento,
    SHA2(@codigo_qr_demo, 256), NOW(),
    LEAST(DATE_ADD(NOW(), INTERVAL 7 DAY), e.fin),
    'emitido'
FROM USUARIO u
INNER JOIN PARTICIPACION_EVENTO pe
    ON pe.id_usuario = u.id_usuario
INNER JOIN EVENTO e
    ON e.id_evento = pe.id_evento
WHERE u.id_usuario = @id_usuario_token
    AND e.id_evento = @id_evento_token
    AND u.estado_cuenta = 'activo'
    AND u.email_verificado = 1
    AND e.estado = 'programado'
    AND e.inicio > NOW()
    AND e.fin > e.inicio
    AND NOT EXISTS (
        SELECT 1
        FROM TOKEN_PROMOCIONAL t
        WHERE t.id_usuario = u.id_usuario
          AND t.id_evento = e.id_evento
          AND t.estado = 'emitido'
          AND t.fecha_expiracion > NOW()
    );

SET @token_emitido = ROW_COUNT();
SELECT @token_emitido AS tokens_emitidos;

-- SOLO EN ESTA PRUEBA LOCAL: valor destinado al futuro QR.
-- No incluir el codigo en logs ni respuestas publicas de produccion.
SELECT IF(@token_emitido = 1, @codigo_qr_demo, NULL)
    AS codigo_para_qr_demo;


-- =============================================================
-- Q45: COMPROBAR SI UN TOKEN PRESENTADO ES VALIDO
-- =============================================================
-- Tipo: SELECT
-- Tablas: TOKEN_PROMOCIONAL, EVENTO, CANJE_TOKEN
-- Relacion: TOKEN_PROMOCIONAL.id_evento = EVENTO.id_evento
--          CANJE_TOKEN.id_token = TOKEN_PROMOCIONAL.id_token
-- Objetivo: verificar el codigo recibido desde un QR.
-- No se muestran datos personales del propietario.

SELECT
    t.id_token,
    e.nombre AS evento,
    t.fecha_expiracion,
    CASE
        WHEN t.estado = 'emitido'
         AND t.fecha_expiracion > NOW()
         AND e.estado IN ('programado', 'en_curso')
         AND e.fin > NOW()
         AND c.id_canje IS NULL
        THEN 1 ELSE 0
    END AS token_valido
FROM TOKEN_PROMOCIONAL t
INNER JOIN EVENTO e
    ON e.id_evento = t.id_evento
LEFT JOIN CANJE_TOKEN c
    ON c.id_token = t.id_token
WHERE t.codigo_hash = SHA2(@codigo_qr_demo, 256);
-- Si no devuelve filas, el codigo no existe.


-- =============================================================
-- Q46: CANJEAR EL TOKEN UNA SOLA VEZ
-- =============================================================
-- Tipo: UPDATE + INSERT (misma transaccion)
-- Relaciones: CANJE_TOKEN.id_token = TOKEN_PROMOCIONAL.id_token
--             CANJE_TOKEN.id_operador = USUARIO.id_usuario (opcional)
-- Objetivo: marcarlo canjeado y registrar el canje.
-- En esta demo es autoservicio, por eso id_operador = NULL.
-- El UNIQUE(CANJE_TOKEN.id_token) evita un segundo canje.
-- Si alguna instruccion falla: ejecutar ROLLBACK en la misma sesion.

UPDATE TOKEN_PROMOCIONAL t
SET t.estado = 'canjeado'
WHERE t.id_token = @nuevo_id_token
    AND @token_emitido = 1
    AND t.id_usuario = @id_usuario_token
    AND t.codigo_hash = SHA2(@codigo_qr_demo, 256)
    AND t.estado = 'emitido'
    AND t.fecha_expiracion > NOW()
    AND EXISTS (
        SELECT 1 FROM EVENTO e
        WHERE e.id_evento = t.id_evento
          AND e.estado IN ('programado', 'en_curso')
          AND e.fin > NOW()
    )
    AND NOT EXISTS (
        SELECT 1 FROM CANJE_TOKEN c
        WHERE c.id_token = t.id_token
    );

SET @token_marcado = ROW_COUNT();
SET @nuevo_id_canje = (
    SELECT COALESCE(MAX(id_canje), 0) + 1
    FROM CANJE_TOKEN
);

INSERT INTO CANJE_TOKEN (
    id_canje, id_token, id_operador, fecha_canje, punto_canje
)
SELECT
    @nuevo_id_canje, t.id_token, NULL, NOW(), @punto_canje
FROM TOKEN_PROMOCIONAL t
WHERE t.id_token = @nuevo_id_token
    AND t.estado = 'canjeado'
    AND @token_marcado = 1
    AND NOT EXISTS (
        SELECT 1 FROM CANJE_TOKEN c
        WHERE c.id_token = t.id_token
    );

SET @canje_creado = ROW_COUNT();
SELECT @token_marcado AS tokens_marcados,
       @canje_creado AS canjes_insertados;


-- =============================================================
-- Q47: CONSULTAR MIS TOKENS Y SU ESTADO REAL
-- =============================================================
-- Tipo: SELECT
-- Tablas: TOKEN_PROMOCIONAL, EVENTO, CANJE_TOKEN
-- Objetivo: mostrar un historial sin exponer codigos secretos.
-- Un token 'emitido' cuya fecha paso aparece como 'caducado'.

SELECT
    t.id_token,
    e.nombre AS evento,
    t.fecha_emision,
    t.fecha_expiracion,
    CASE
        WHEN c.id_canje IS NOT NULL THEN 'canjeado'
        WHEN t.estado = 'emitido' AND t.fecha_expiracion <= NOW()
            THEN 'caducado'
        ELSE t.estado
    END AS estado_actual,
    c.fecha_canje,
    c.punto_canje
FROM TOKEN_PROMOCIONAL t
INNER JOIN EVENTO e
    ON e.id_evento = t.id_evento
LEFT JOIN CANJE_TOKEN c
    ON c.id_token = t.id_token
WHERE t.id_usuario = @id_usuario_token
ORDER BY t.fecha_emision DESC, t.id_token DESC;


-- =============================================================
-- Q48: ESTADISTICAS DE TOKENS POR EVENTO
-- =============================================================
-- Tipo: SELECT
-- Tablas: EVENTO, TOKEN_PROMOCIONAL, CANJE_TOKEN
-- Objetivo: medir cuantos codigos se emitieron y canjearon.

SELECT
    e.id_evento,
    e.nombre AS evento,
    COUNT(t.id_token) AS tokens_emitidos,
    COUNT(c.id_canje) AS tokens_canjeados,
    COALESCE(SUM(CASE
        WHEN t.estado = 'emitido'
         AND t.fecha_expiracion > NOW()
         AND c.id_canje IS NULL
        THEN 1 ELSE 0
    END), 0) AS tokens_disponibles
FROM EVENTO e
LEFT JOIN TOKEN_PROMOCIONAL t
    ON t.id_evento = e.id_evento
LEFT JOIN CANJE_TOKEN c
    ON c.id_token = t.id_token
WHERE e.id_evento = @id_evento_token
GROUP BY e.id_evento, e.nombre;


-- =============================================================
-- FIN DE PRUEBA BLOQUE 9: DESHACER INSERCION Y CANJE
-- =============================================================
ROLLBACK;
-- Se mantienen intactos los 399 registros de partida.



USE nebritinder;

-- =============================================================
-- BLOQUE 10: ADMINISTRACION Y NOTIFICACIONES (Q49 - Q53)
-- =============================================================
-- Tablas: DENUNCIA, USUARIO, PERFIL, NOTIFICACION,
--         MATCH_USUARIO, EVENTO, TOKEN_PROMOCIONAL.
--
-- Las consultas Q49 y Q53 contienen informacion administrativa:
-- el futuro backend debe restringirlas a administradores.
-- Q50 comprueba ademas el rol en la propia consulta SQL.
-- ATENCION: en los 399 datos de ejemplo no existe ningun
-- usuario con rol='administrador'. Por eso Q50 devuelve 0
-- mientras no se cree/configure un administrador autorizado.
--
-- Q50 y Q52 modifican registros y se deshacen al final.

SET @id_administrador = 1;  -- SOLO ejemplo, actualmente NO es admin
SET @id_denuncia = 6;      -- En los datos de prueba: 'en_revision'
SET @nuevo_estado_denuncia = 'aceptada';
SET @id_usuario_notificaciones = 8;


-- =============================================================
-- Q49: VER DENUNCIAS PENDIENTES Y EN REVISION
-- =============================================================
-- Tipo: SELECT
-- Tablas: DENUNCIA, USUARIO, PERFIL
-- Relaciones:
-- DENUNCIA.id_denunciante = USUARIO.id_usuario
-- DENUNCIA.id_denunciado  = USUARIO.id_usuario
-- DENUNCIA.id_administrador = USUARIO.id_usuario (opcional)
-- Objetivo: mostrar una bandeja de moderacion.
-- Esta SELECT solo se debe ejecutar desde el area admin.

SELECT
    d.id_denuncia,
    d.id_denunciante,
    p1.nombre AS denunciante,
    d.id_denunciado,
    p2.nombre AS denunciado,
    d.motivo,
    d.descripcion,
    d.fecha_denuncia,
    d.estado,
    d.id_administrador
FROM DENUNCIA d
INNER JOIN PERFIL p1
    ON p1.id_usuario = d.id_denunciante
INNER JOIN PERFIL p2
    ON p2.id_usuario = d.id_denunciado
WHERE d.estado IN ('pendiente', 'en_revision')
ORDER BY d.fecha_denuncia ASC, d.id_denuncia ASC;


START TRANSACTION;

-- =============================================================
-- Q50: RESOLVER UNA DENUNCIA COMO ADMINISTRADOR
-- =============================================================
-- Tipo: UPDATE
-- Tablas: DENUNCIA, USUARIO
-- Objetivo: pasar una denuncia 'en_revision' a 'aceptada'
-- o 'rechazada', registrando al administrador responsable.
-- No cambia nada cuando @id_administrador no tiene rol admin.

UPDATE DENUNCIA d
INNER JOIN USUARIO admin
    ON admin.id_usuario = @id_administrador
SET
    d.estado = @nuevo_estado_denuncia,
    d.id_administrador = admin.id_usuario
WHERE d.id_denuncia = @id_denuncia
    AND d.estado = 'en_revision'
    AND @nuevo_estado_denuncia IN ('aceptada', 'rechazada')
    AND admin.rol = 'administrador'
    AND admin.estado_cuenta = 'activo';

SELECT ROW_COUNT() AS denuncias_resueltas;


-- =============================================================
-- Q51: CONSULTAR NOTIFICACIONES DE UN USUARIO
-- =============================================================
-- Tipo: SELECT
-- Tablas: NOTIFICACION, USUARIO
-- Relacion: NOTIFICACION.id_usuario = USUARIO.id_usuario
-- Objetivo: mostrar las notificaciones mas recientes del usuario.

SELECT
    n.id_notificacion,
    n.tipo,
    n.contenido,
    n.fecha_creacion,
    n.leida
FROM NOTIFICACION n
INNER JOIN USUARIO u
    ON u.id_usuario = n.id_usuario
WHERE u.id_usuario = @id_usuario_notificaciones
ORDER BY n.fecha_creacion DESC, n.id_notificacion DESC
LIMIT 30;


-- =============================================================
-- Q52: MARCAR MIS NOTIFICACIONES COMO LEIDAS
-- =============================================================
-- Tipo: UPDATE
-- Tabla: NOTIFICACION
-- Objetivo: cambiar a leidas las notificaciones pendientes
-- exclusivamente del usuario indicado.

UPDATE NOTIFICACION n
SET n.leida = 1
WHERE n.id_usuario = @id_usuario_notificaciones
    AND n.leida = 0;

SELECT ROW_COUNT() AS notificaciones_marcadas;


-- =============================================================
-- Q53: ESTADISTICAS GENERALES PARA PANEL ADMIN
-- =============================================================
-- Tipo: SELECT
-- Tablas: USUARIO, MATCH_USUARIO, DENUNCIA, EVENTO,
--         TOKEN_PROMOCIONAL, CANJE_TOKEN
-- Objetivo: mostrar un cuadro de mando resumido.
-- Solo debe exponerse a usuarios administradores desde backend.

SELECT
    (SELECT COUNT(*) FROM USUARIO
        WHERE estado_cuenta = 'activo') AS usuarios_activos,
    (SELECT COUNT(*) FROM MATCH_USUARIO
        WHERE estado = 'Activo') AS matches_activos,
    (SELECT COUNT(*) FROM DENUNCIA
        WHERE estado IN ('pendiente', 'en_revision'))
        AS denuncias_por_revisar,
    (SELECT COUNT(*) FROM EVENTO
        WHERE estado = 'programado'
          AND inicio > NOW()
          AND fin > inicio) AS eventos_programados,
    (SELECT COUNT(*) FROM CANJE_TOKEN) AS tokens_canjeados;


-- =============================================================
-- FIN DE PRUEBA BLOQUE 10
-- =============================================================
ROLLBACK;
-- No se cambia ningun registro permanentemente.
