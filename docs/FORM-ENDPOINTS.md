# Connecting the Contact Form

The form posts to the URL in `js/config.js`:

```js
contact: {
  endpoint: "",              // ← paste your endpoint here
  endpointKind: "auto",      // "auto" | "formspree" | "json"
  ...
}
```

Honest behavior, guaranteed:

- **No endpoint** → demo mode: submitting shows a notice pointing here.
  The template **never fakes a success message**.
- **Endpoint set** → the button shows "Sending…", then a success message
  (and the form resets) or an error message with the HTTP status.
- Form fields sent: `name`, `email`, `message`, plus `service` and
  `budget` when a chip is selected.

## Option 1 — Formspree (easiest, no code)

1. Create a free form at formspree.io → you get a URL like
   `https://formspree.io/f/abcdwxyz`.
2. Paste it into `contact.endpoint`.
3. Done — `endpointKind: "auto"` detects Formspree and posts the right
   format. Confirm your email in the Formspree dashboard.

Getform, Basin, Web3Forms and similar services work the same way (for
Web3Forms choose `endpointKind: "json"` and check their required fields).

## Option 2 — Your own API

Any endpoint that accepts a POST works:

```js
endpoint: "https://api.yoursite.com/contact",
endpointKind: "json"   // sends { name, email, message, service, budget }
```

CORS: the endpoint must allow requests from your site's origin.

## Option 3 — Netlify Forms

In `index.html`, add `netlify` to the form tag:
`<form class="contact-form" id="contact-form" netlify novalidate>`
and set `endpoint` to the page path (`/`) with `endpointKind: "formspree"`.
Submissions appear in the Netlify dashboard.

## Secrets — important

Never put private API keys or tokens in `js/config.js` — everything in a
static site is public. Services like Formspree exist precisely because
they accept plain POSTs without keys. If your backend needs a secret,
put it in a serverless function / server route and point `endpoint` at
that route instead.

## Testing

- With no endpoint: submit → you should see the demo-mode notice.
- With an endpoint: submit empty → field errors; submit filled →
  "Sending…", then success; stop your endpoint or use a wrong URL →
  error state.
