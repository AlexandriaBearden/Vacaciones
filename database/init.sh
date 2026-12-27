#!/bin/bash
# Sourced by the official MySQL image on first initialization.
if [[ ! "$APP_PASSWORD" =~ ^[a-fA-F0-9]{64}$ ]]; then
    echo "APP_PASSWORD must be 64 hexadecimal characters" >&2
    exit 1
fi
MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql --protocol=socket -uroot <<SQL
CREATE USER 'vacaciones_app'@'%' IDENTIFIED BY '$APP_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE ON vacaciones.* TO 'vacaciones_app'@'%';
SQL
