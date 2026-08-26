# Nexo authentication email

Use `confirmation.html` as the Supabase **Confirm signup** email body.

- Subject: `Welcome to Nexo — confirm your email`
- Sender name: `Nexo`
- Sender email: `info@formawebsite.com`

The template uses Supabase's token-hash confirmation flow so the link works even when it is opened in a different browser or on a different device from the signup.

Resend SMTP settings belong in the Supabase dashboard and must never be committed:

- Host: `smtp.resend.com`
- Port: `465`
- Username: `resend`
- Password: the Nexo Resend API key
