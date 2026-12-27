# Vacaciones

Vacaciones is a full-stack travel planner built with Angular, Spring Boot, and MySQL. Travelers can plan a trip day by day, keep booking details alongside their plans, and see how much they have left to spend.

> **V2 preview** · The screenshots below show the local development build with sample trips. The source on `main` is the original capstone version.

## From planning to travel day

Before departure, the dashboard highlights the next trip. Once a trip begins, it moves to the front and the Travel Companion shows today's stops, times, and neighborhoods. In this Tokyo example, the day starts at Tsukiji Outer Market and ends at Shibuya Sky.

![Dashboard showing day three in Tokyo and three scheduled stops](vacaciones-screens/dashboard.jpg)

## Inside a trip

Select a screenshot to see the full page.

| Trip overview | Daily itinerary |
| --- | --- |
| [![Japan trip summary with upcoming plans and seasonal tips](vacaciones-screens/overview.jpg)](vacaciones-screens/overview.jpg) | [![Eight-day itinerary with activities grouped by date](vacaciones-screens/itinerary.jpg)](vacaciones-screens/itinerary.jpg) |
| **Reservations** | **Budget** |
| [![Flights, hotel stays and experiences grouped by type](vacaciones-screens/reservations.jpg)](vacaciones-screens/reservations.jpg) | [![Trip budget with remaining funds and costs by category](vacaciones-screens/budget.jpg)](vacaciones-screens/budget.jpg) |

<details>
<summary>Saved places</summary>

![Saved destinations and attractions for the Japan trip](vacaciones-screens/saved-places.jpg)

</details>

<details>
<summary>Landing page, sign-in and registration</summary>

![Vacaciones landing page featuring Copenhagen](vacaciones-screens/landing.jpg)

| Sign in | Create an account |
| --- | --- |
| ![Sign-in form beside a photo of the Amalfi Coast](vacaciones-screens/login.jpg) | ![Registration form with an optional travel profile](vacaciones-screens/register.jpg) |

</details>

## How it works

The Angular client uses TypeScript and calls a Java Spring Boot REST API. Spring Data JPA and Hibernate persist trip data in MySQL.

The original capstone on `main` includes account registration, BCrypt password hashing, trip management, and integrations with Leaflet, OpenWeather, and OpenAI for maps, weather, and travel suggestions.

### V2 engineering changes

- **Account boundaries** — Spring Security manages sessions and CSRF protection. The backend checks trip ownership before granting access to trip data.
- **Budget calculations** — The backend uses Java `BigDecimal` for monetary amounts and tracks booking costs separately from payments to avoid counting the same expense twice.
- **Database changes** — Flyway applies versioned migrations so existing databases can follow the same schema changes as new installations.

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
