# Vacaciones

## Local Docker setup

For a new database, copy `.env.example` to `.env` beside `docker-compose.yml`.
Generate two different random passwords with a password manager and fill in both values.
Use 32 or more random letters and digits for each. Keep the file local.
Run `docker compose config --quiet`, then `docker compose up --build`.
Open http://localhost:4200. MySQL stays on the Compose network.

For an existing database, back it up before recreating containers. The previous
Compose file used an anonymous MySQL volume. Preserve that volume and verify
your backup. Initialization variables only apply to an empty data directory.
Rotate the previously published root password in MySQL, create the
`vacaciones_app` user with privileges limited to the `vacaciones` database,
and match the new credentials in your local environment. Changing the file
alone does not rotate existing database credentials.
