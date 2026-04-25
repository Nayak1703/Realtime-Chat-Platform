# Chat App — Frontend

Next.js 15 + React 19 + Tailwind 4 frontend for the chat application.

Maintained by **yash-nayak**.

## Getting started

```bash
npm install
npm run dev
```

The app runs at http://localhost:3000.

## Stack

- Next.js 15 (App Router, Turbopack)
- React 19
- Tailwind CSS 4
- socket.io-client for realtime
- emoji-mart, lucide-react, react-hot-toast

## Backend services

This frontend talks to three Node services in [`../backend/`](../backend/):

- `user` — auth, users, OTP (port 3000)
- `mail` — RabbitMQ consumer + nodemailer (port 3001)
- `chat` — socket.io chat + Cloudinary uploads (port 3002)

Copy each service's `.env.example` to `.env` and fill in your own values before running.
