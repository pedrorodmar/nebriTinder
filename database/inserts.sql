-- Permitir valores nulos en fotografías antiguas
ALTER TABLE fotografia
MODIFY COLUMN public_id VARCHAR(255) NULL DEFAULT NULL;

-- Sustituir los valores vacíos por NULL
UPDATE fotografia
SET public_id = NULL
WHERE public_id = '';

-- Evitar identificadores de Cloudinary duplicados
ALTER TABLE fotografia
ADD CONSTRAINT uq_fotografia_public_id UNIQUE (public_id);