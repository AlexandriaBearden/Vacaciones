# Vacaciones

## Local Docker setup

Follow the [database setup guide](database/README.md) before starting Compose.
For a fresh installation use three different 64-character random hexadecimal
passwords in the local, ignored `.env` file. Keep the root, migration and
application credentials separate. For an existing installation, back up the
database and rotate previously published passwords before recreating containers.
Changing `.env` alone does not rotate existing credentials.

Run `docker compose config --quiet` and then `docker compose up --build`.
Open http://localhost:4200. The frontend and API bind to localhost only.
MySQL stays on the Compose network.
