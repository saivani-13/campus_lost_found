# CampusConnect – Campus Lost & Found Portal

A responsive full-stack lost-and-found portal built with HTML, CSS, JavaScript ES modules, Node.js, Express and MongoDB.

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- VS Code and Postman

## Setup
1. Open the `backend` folder in the VS Code terminal:
   ```bash
   cd backend
   npm install
   ```
2. Edit `.env`. Set `MONGO_URI` to your MongoDB connection string and replace `JWT_SECRET` with a long random secret.
3. Seed demo records:
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5000`.

## Separate student and administrator accounts

Students and administrators use separate credentials and roles.

- Admin email: `admin@campusconnect.edu`
- Admin password: `Admin123!`
- Student email: `student@campusconnect.edu`
- Student password: `Student123!`

Student registration always creates a `student` account. The administrator role is not selectable from the public registration form. A student does not see the Admin navigation link and is redirected away from `/admin.html`; the backend also rejects administrator API requests from student accounts.

After a student reports a lost or found item, it is automatically listed under **My lost & found reports** on the student dashboard. Claims the student submits appear under **My claims**, while claims made by other students on the student's reports appear under **Claims on my items**.

## About page

Use the **About** button in the navigation to open `/about.html`. It explains the student workflow, claims workflow and separate administrator access.

Change these demo passwords and the JWT secret before deployment. The seed script only creates the sample records when the items collection is empty.

## Main API routes
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/items`, `GET /api/items/:id`, `POST /api/items`, `PUT /api/items/:id`, `DELETE /api/items/:id`
- `GET /api/items/mine`
- `POST /api/claims`, `GET /api/claims/mine`, `GET /api/claims/received`, `PATCH /api/claims/:id/status`
- `GET /api/admin/stats`, `GET /api/items/admin/all`, `GET /api/claims/admin/all`

For protected requests, add `Authorization: Bearer YOUR_TOKEN`.

## Postman test checklist
1. Register a new student – expect 201.
2. Login with correct credentials – expect 200 and token.
3. Login with incorrect password – expect 401.
4. GET `/api/items` – expect item array.
5. POST `/api/items` without token – expect 401.
6. POST `/api/items` with token and valid multipart fields – expect 201.
7. POST `/api/items` with missing required fields – expect 400.
8. GET `/api/items/mine` with token – expect current user's items.
9. POST `/api/claims` with token and a valid `itemId` – expect 201.
10. PATCH `/api/claims/:id/status` as item owner – expect 200.
11. GET `/api/admin/stats` as student – expect 403.
12. GET `/api/admin/stats` as admin – expect 200.

## Security and project notes
- Passwords are hashed with bcrypt.
- JWT tokens expire after two days.
- User-owned reports can only be edited/deleted by their owner or an admin.
- Admin-only endpoints check the user's database role.
- Uploaded images are limited to 5 MB and image MIME types.
- For production, use HTTPS, a strong secret stored in the hosting provider's environment settings, secure token storage (prefer httpOnly cookies), upload storage such as Cloudinary/S3, rate limiting, and stricter campus email verification.
- This is a learning project starter. Review and understand the code, test it, and adapt it to your instructor's exact requirements before submission.

## Separate Student and Admin Registration

- Student registration: `/register.html`
- Admin registration: `/admin-register.html`
- Login: `/login.html` (one login page; role-based redirect)
- Admin registration requires the `ADMIN_REGISTRATION_KEY` in `backend/.env`.
- Current admin setup key: `CampusAdmin@2026`
- Seed admin: `admin@campusconnect.edu` / `Admin123!`
- Seed demo student: `student@campusconnect.edu` / `Student123!`

Students are always created with the `student` role. Admin accounts can only be created through the admin registration endpoint with the setup key. Admin-only API routes are protected server-side, and students are redirected away from the admin dashboard.
