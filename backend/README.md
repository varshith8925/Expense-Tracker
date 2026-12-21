# SettleUp Backend

Spring Boot backend for the SettleUp group expense application.

## Requirements

- Java 17+
- Maven 3.9+
- PostgreSQL

## Configure PostgreSQL

Set these environment variables (or edit `src/main/resources/application.yml`):

```text
DB_URL=jdbc:postgresql://<host>:5432/settleup
DB_USERNAME=<postgres-user>
DB_PASSWORD=<postgres-password>
JWT_SECRET=<long-random-secret>
CORS_ORIGIN=http://localhost:5173
```

For a local PostgreSQL instance:

```sql
CREATE DATABASE settleup;
```

## Run

```powershell
cd backend
mvn spring-boot:run
```

Swagger UI: `http://localhost:8080/swagger-ui/index.html`

API base URL: `http://localhost:8080/api/v1`

## Demo admin

The first application administrator must be created directly in PostgreSQL or through a controlled migration. A user's `role` column is `ADMIN` or `USER`.
