# NoteBridge

NoteBridge is a personal sync space for notes, code, future plans and files.
Write on your phone, open it on your laptop — and the other way around.

## Use it now

**[Open NoteBridge](https://nafi-notes.vercel.app)** — create an account with
your email and start using it on phone and laptop. Nothing to install.

## Download

**[Download the full source code (ZIP)](https://github.com/rafiulqadornafi/notebridge/archive/refs/heads/main.zip)**

You can also use the green **Code** button on this repository and choose
**Download ZIP**, or clone it:

```bash
git clone https://github.com/rafiulqadornafi/notebridge.git
```

## Features

- Email/password accounts with private per-user data
- Realtime sync between phone and laptop
- Quick notes, code snippets, life notes, future plans and a vault
- Large code storage with chunked saving — only changed parts are rewritten
- Private PDF and image uploads (up to 20 MB per file)
- Rename attached files and find them later by searching the file name
- Image compression before upload
- Pin, search, tags and Drive/PDF links
- Manual version save and restore
- JSON backup export and import
- Offline cache and installable PWA shell
- Admin panel with storage stats and saved links

## Tech stack

- Vanilla HTML, CSS and JavaScript
- Firebase Authentication
- Cloud Firestore
- Vercel hosting and serverless functions
- Vercel Blob private file storage

## How it works

The note list loads lightweight metadata only. Full content is fetched when a
note is opened, and large content is split into small chunks so one big note
never makes the whole database heavy. Files are stored separately in private
object storage; every upload, download and delete is checked against the
signed-in user's token, so files are only reachable from their own account.

## Run your own copy

1. Create a Firebase project and enable Email/Password authentication.
2. Create a Cloud Firestore database and publish `firestore.rules`.
3. Copy `firebase-config.example.js` to `firebase-config.js` and fill in your
   own Firebase web config.
4. Deploy to Vercel and connect a private Vercel Blob store.
5. Add your deployment domain to Firebase Authentication authorized domains.
