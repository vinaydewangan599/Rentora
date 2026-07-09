# Rentora Backend — Auth Module

## Tech Stack
- Java 17 + Spring Boot 3.2
- Spring Security 6 (stateless JWT)
- MySQL + Flyway migrations
- Gmail SMTP (async email)
- Lombok

---

## Quick Setup

### 1. Create MySQL database
```sql
CREATE DATABASE rentora_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Configure credentials
Edit `src/main/resources/application.yml` **or** set environment variables:

| Variable | Description |
|---|---|
| `DB_USERNAME` | MySQL username (default: root) |
| `DB_PASSWORD` | MySQL password |
| `MAIL_USERNAME` | Your Gmail address |
| `MAIL_PASSWORD` | Gmail **App Password** (NOT your Gmail password) |
| `JWT_SECRET` | 64-char hex string (default provided for dev) |
| `APP_BASE_URL` | Frontend URL for email links (default: http://localhost:3000) |

### 3. Gmail App Password
1. Enable 2FA on your Google account
2. Go to https://myaccount.google.com/apppasswords
3. Create an app password for "Mail"
4. Use that 16-character password as `MAIL_PASSWORD`

### 4. Run
```bash
mvn spring-boot:run
```
Flyway will auto-create all tables and seed the admin user.

---

## API Endpoints

Base URL: `http://localhost:8080/api/v1`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | Public | Create account |
| POST | `/auth/login` | Public | Login (email or phone) |
| POST | `/auth/refresh-token` | Public | Rotate tokens |
| POST | `/auth/logout` | Public | Revoke refresh token |
| POST | `/auth/forgot-password` | Public | Send reset email |
| POST | `/auth/reset-password` | Public | Set new password |
| GET  | `/auth/me` | 🔐 Bearer | Get current user |

### Response Format (all endpoints)
```json
{
  "success": true,
  "message": "Login successful",
  "data": { ... },
  "timestamp": "2025-05-22T10:30:00"
}
```

### Auth Response (register / login / refresh)
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "uuid-string",
    "tokenType": "Bearer",
    "expiresIn": 900,
    "user": {
      "id": 1,
      "fullName": "John Doe",
      "email": "john@example.com",
      "phoneNumber": "9876543210",
      "role": "USER",
      "enabled": true,
      "createdAt": "2025-05-22T10:00:00"
    }
  }
}
```

---

## Default Admin Account
- Email: `admin@rentora.com`
- Password: `Admin@1234`

Change these in `application.yml` or via env vars before going to production.

---

## Postman
Import `Rentora-Auth.postman_collection.json`.
The Register and Login requests automatically save tokens to collection variables.

---

## JWT Tokens
- **Access token**: 15 minutes (use for API calls in `Authorization: Bearer <token>` header)
- **Refresh token**: 7 days (stored in DB, rotated on each use, revoked on logout/password-reset)
