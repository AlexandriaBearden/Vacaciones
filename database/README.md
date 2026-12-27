# Vacaciones database setup

## Fresh local installation

Use a new Compose project only for an empty installation. Check for previous containers and volumes first. The database has no published port. The existing Compose setup uses an anonymous MySQL volume, so preserve its identity and back it up before recreating containers.

1. Copy the root .env.example to .env only if .env does not already exist. Generate three independent random 64-character hexadecimal passwords in a password manager. Keep .env out of Git.
2. Run `docker compose config -q` and then `docker compose up --build` from the project root.
3. MySQL initializes the migration account and runs database/init.sh once to create the runtime account. Spring runs Flyway before Hibernate validates the schema. The backend process has both sets of credentials. Only the regular application connection pool uses the runtime account.

For IntelliJ with a separate local MySQL server, provision the accounts below and set SPRING_DATASOURCE_URL, SPRING_DATASOURCE_USERNAME (vacaciones_app), SPRING_DATASOURCE_PASSWORD, FLYWAY_USER (vacaciones_migrate) and FLYWAY_PASSWORD in the local run configuration. Compose does not populate IntelliJ environment variables.

## Existing database

1. Stop application writes. Record the current volume and database version. Make a verified backup and restore it into a disposable MySQL 8 instance with enforced CHECK constraints (8.0.16 or newer). Never remove the existing volume. Changing .env does not change passwords on an initialized database.
2. Rotate the old tracked root password wherever it was used. Update dependent clients. Using an administrator, create vacaciones_migrate with schema privileges on vacaciones.* and vacaciones_app with SELECT, INSERT, UPDATE and DELETE on vacaciones.* only. Use distinct passwords. Keep root credentials out of the API.
3. Compare SHOW CREATE TABLE for users, trip, booking and activity against V1 in backend/vacaciones-api/src/main/resources/db/migration. Reconcile differences before baselining. Check estimated_budget, actual_cost and cost for negatives, values at or above 10000000000000 or values unequal to ROUND(value, 2). Resolve discrepancies with the data owner before migration.
4. Only on a verified V1-equivalent schema without Flyway history, configure the Flyway CLI with FLYWAY_URL pointing to the restored database and the migration credentials. Run `flyway -baselineVersion=1 baseline`. Confirm the target before every command. Automatic baselining stays off.
5. Start the API against the restored database. Verify V2 succeeded in flyway_schema_history, compare row counts and amounts to the backup, and test reading and editing a trip. MySQL DDL can commit per statement. If an upgrade partially fails, restore the backup before retrying.
6. Repeat the verified procedure on the intended database during a maintenance window. Keep the backup until verification is complete.
