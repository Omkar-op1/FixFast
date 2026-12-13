# FixFast

FixFast is a Next.js repair-booking app backed by MongoDB and Prisma.

## Local setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to your MongoDB Atlas connection string, including a database name. The sample uses `fixfast` and `authSource=admin`.
3. Configure `NEXTAUTH_SECRET`, SMTP settings, and Razorpay keys.
4. Apply the Prisma schema and generate the client:

   ```bash
   npm run db:push
   npm run db:generate
   ```

   When upgrading a database with existing bookings, run `npm run db:backfill-booking-numbers` once before `npm run db:push`.

5. Start the development server:

   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000).

## Booking and payments

- Customers can register and sign in with a password or use an email verification code.
- Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and optionally `SMTP_FROM` to send verification emails. For Gmail, enable 2-Step Verification and use a Google App Password for `SMTP_PASSWORD`, not the regular account password.
- Contact-form messages are sent to `SUPPORT_EMAIL` when set, or to the configured `SMTP_FROM`/`SMTP_USER` address otherwise.
- Online checkout requires Razorpay test or live credentials in `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. A booking is marked paid only after the server verifies the payment signature and capture status.
- Customer-facing booking references use the format `FF-YYYY-000001`; MongoDB ObjectIds remain internal for relations.
- Keep MongoDB, SMTP, NextAuth, and Razorpay secrets in environment variables. Do not commit `.env`.

Before deploying, configure production environment values and apply schema changes to the intended MongoDB database with `npm run db:push`.
