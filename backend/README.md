# Sahulat Server (Express + MongoDB + Socket.IO)

## Run
1. `npm install`
2. Copy `.env.example` to `.env` and fill it in
3. `npm run seed` then `npm run dev`

Seeded users (password = your `SEED_PASSWORD`): `admin@`, `customer@`, `provider@` (verified), `pending@` (all `@sahulat.test`).

## API (all JSON, `Authorization: Bearer <token>` except auth)
| Method | Path | Who |
|---|---|---|
| POST | /api/auth/signup, /login | public (admin needs `inviteCode`) |
| GET | /api/auth/me | any |
| POST | /api/providers/apply (multipart, `documents`) | provider |
| GET | /api/providers/me | provider |
| GET | /api/providers?category=&area= | customer |
| GET | /api/providers/admin/all?status= | admin |
| PATCH | /api/providers/:id/verify, /reject `{reason}` | admin |
| POST | /api/bookings | customer |
| GET | /api/bookings?status=&scope=open | role-scoped |
| GET | /api/bookings/:id, /:id/history | owner / assigned / admin |
| PATCH | /api/bookings/:id/status `{status, note}` | provider / customer / admin |
| GET, POST | /api/payments/wallet, /wallet/topup `{amount}` | customer |
| POST | /api/payments/bookings/:id/pay (header `Idempotency-Key`) | customer |
| GET | /api/payments/bookings/:id/receipt | owner / provider / admin |
| GET | /api/notifications, PATCH /:id/read, /read-all | any |
| GET | /api/admin/stats, /api/admin/bookings?search=&status=&category=&area= | admin |

## Socket.IO
Connect with `io(URL, { auth: { token } })`. Events: `notification:new`, `booking:status`.

## Notes / known limits (report honestly in the viva)
- Socket.IO needs a long-running server (Render, Railway, local). It will NOT work on Vercel serverless; REST still does.
- Without `providerId`, the booking price comes from the request body. Replace with a services catalogue from the data pack.
- Provider documents are stored as normal Cloudinary files; use authenticated delivery for real use.
- Payment: if the server crashes between debit and confirm, a `pending` payment remains (needs a cleanup job).
- No MongoDB transactions (works on standalone Mongo); atomic updates are used instead.
- Stretch goals (QR tracking, reviews, CSV/PDF export, availability calendar) not done.

## AI tools used
Declare here (required by the rules), e.g. Claude for scaffolding/code review.
