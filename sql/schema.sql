-- Touhid Enterprise - Petty Cash : MySQL / MariaDB schema (used by scripts/init-db.mjs)
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(40) NOT NULL UNIQUE,
  pass_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','staff') NOT NULL DEFAULT 'staff',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS transactions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type ENUM('inc','exp') NOT NULL,
  tx_date DATE NOT NULL,
  cat TINYINT UNSIGNED NOT NULL DEFAULT 0,
  descr VARCHAR(255) NOT NULL DEFAULT '',
  amount DECIMAL(14,2) NOT NULL CHECK (amount > 0),
  who VARCHAR(120) NOT NULL DEFAULT '',
  ref VARCHAR(120) NOT NULL DEFAULT '',
  rem VARCHAR(255) NOT NULL DEFAULT '',
  method VARCHAR(40) NOT NULL DEFAULT '',
  created_by VARCHAR(40) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_date (tx_date), KEY idx_type (type)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS settings (k VARCHAR(40) PRIMARY KEY, v VARCHAR(255) NOT NULL DEFAULT '') ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS audit_log (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  username VARCHAR(40) NOT NULL DEFAULT '-',
  action VARCHAR(60) NOT NULL,
  detail VARCHAR(255) NOT NULL DEFAULT '',
  KEY idx_at (at)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS sessions (
  token CHAR(64) PRIMARY KEY,
  username VARCHAR(40) NULL,
  role ENUM('admin','staff') NULL,
  csrf CHAR(32) NOT NULL,
  tries INT NOT NULL DEFAULT 0,
  last_seen TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_seen (last_seen)
) ENGINE=InnoDB;
INSERT IGNORE INTO settings (k,v) VALUES
 ('company_name','TOUHID ENTERPRISE'),('company_addr',''),('company_phone','01531327171'),
 ('company_mail','touhidenterpriseorg2@gmail.com'),('opening_balance','0');
