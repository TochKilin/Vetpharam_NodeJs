======MySql=========

user(it, name, password, email)
sign up
sign in

product(id=> primary key, productName, const, price, quantity, stock)

## Password recovery

Run `migrations/001_password_resets.sql` against the VetPharma database before using password recovery. The migration creates the table used for hashed, single-use reset tokens.

For local development without SMTP, submit the Forgot password form and copy the reset URL printed in the backend terminal. To email reset links, configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, and `FRONTEND_URL` in `backend/.env`. Reset links expire after 30 minutes.
