# Ayojon Smart Event Management - Web

This repository contains the full web version of Ayojon Smart Event Management.

## Repository Structure

- `Backend/` - Spring Boot REST API shared by all clients
- `Frontend/` - Angular web dashboard and attendee/organizer/admin UI
- `Database/event.sql` - MySQL database dump/schema seed

## Main Features

- Login, registration, forgot password with OTP email
- Role-based dashboard for Admin, Organizer, and Attendee
- Event management, booking, ticket QR, payment receipt PDF
- Category-wise ticket pricing, coupon, demo payment flow
- Refund request and organizer finance withdrawal workflow
- Profile photo, password change, notifications

## Backend Setup

Requirements:

- Java 17+
- MySQL 8+
- Maven wrapper included

Create a MySQL database named `event`, then import:

```bash
mysql -u root -p event < Database/event.sql
```

Run the backend:

```bash
cd Backend
./mvnw spring-boot:run
```

On Windows:

```bat
cd Backend
mvnw.cmd spring-boot:run
```

Default backend URL:

```text
http://localhost:8080
```

Useful environment variables:

```text
DB_USERNAME=root
DB_PASSWORD=root
MAIL_USERNAME=your-email@gmail.com
MAIL_APP_PASSWORD=your-gmail-app-password
MAIL_ENABLED=true
JWT_SECRET=change-this-secret
```

## Angular Frontend Setup

Requirements:

- Node.js
- Angular CLI 13 compatible environment

Install and run:

```bash
cd Frontend
npm install
npm start
```

Frontend URL:

```text
http://localhost:4200
```

The Angular app uses `Frontend/src/environments/environment.ts` for the API base URL.

## Build

```bash
cd Frontend
npm run build
```

```bash
cd Backend
./mvnw test
```

## Notes

Generated folders such as `node_modules`, `dist`, `target`, uploaded profile images, and local IDE files are intentionally not committed.