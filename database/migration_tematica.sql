USE regalos_peter;

CREATE TABLE IF NOT EXISTS site_settings (
  `key` VARCHAR(50) PRIMARY KEY,
  value VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

INSERT INTO site_settings (`key`, value)
SELECT 'tematica_activa', 'spiderman'
WHERE NOT EXISTS (
  SELECT 1 FROM site_settings WHERE `key` = 'tematica_activa'
);

-- Si la columna ya existe, omite el ALTER.
ALTER TABLE gifts
  ADD COLUMN tematica VARCHAR(20) NOT NULL DEFAULT 'spiderman'
  COMMENT 'spiderman | navidad'
  AFTER price;