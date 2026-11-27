# Momo's Liverpool

Website for **Momo's**, a family-owned Nepalese restaurant at 72 Lime Street, Liverpool.

**Live site:** [momoslvp.com](https://momoslvp.com)

## Pages

| Page | Route | Content |
| --- | --- | --- |
| Home | `/` | Introduction, location and Google Map |
| Menu | `/menu` | Chef Specials, Momos, Nepalese Street Spice, Nepalese Tea |
| Delivery | `/delivery` | Links to Uber Eats delivery and online pick-up ordering |
| About | `/about` | The restaurant, the food and the team |
| Contact | `/contact` | Contact form, address and map link |

## Features

- **Contact form that sends email.** The server sends each message to the restaurant inbox through Gmail (Nodemailer). The reply-to address is the customer's email.
- **Form protection.** The server validates and cleans the input (`validator`). It accepts a maximum of 5 submissions per IP address in 15 minutes (`express-rate-limit`). A hidden honeypot field rejects simple bots.
- **Security headers.** Helmet sets HTTP security headers and a Content Security Policy.
- **Mobile navigation.** A full-screen menu overlay on small screens.
- **SEO.** Meta description, Open Graph tags and `sitemap.xml`.

## Tech stack

- Node.js and Express
- HTML, CSS and vanilla JavaScript 
- Nodemailer, Helmet, express-rate-limit, validator, dotenv
- Hosting: Render 

## Project structure

```
momosliverpool/
├── server/
│   └── server.js      # Express server: page routes, contact form, security
├── public/            # HTML pages, CSS, fonts, images (content/), sitemap.xml
├── src/
│   └── script.js      # Navigation overlay, hero effect, contact form submit
└── package.json
```

## Run locally

1. Install the dependencies:
   ```bash
   npm install
   ```
2. Make a `.env` file in the project root:
   ```
   EMAIL_USER=your-gmail-address
   EMAIL_PASS=your-gmail-app-password
   ```
   `EMAIL_PASS` must be a Gmail App Password, not the normal account password.
3. Start the server:
   ```bash
   npm start
   ```
4. Open http://localhost:3000.

The server uses the `PORT` environment variable if it is set. Otherwise, it uses port 3000.

## Deployment

The site runs as a Render web service with the start command `npm start`. Set `EMAIL_USER` and `EMAIL_PASS` in the Render environment settings.


## Author

Built and maintained by [Dmytro Honchar](https://getdima.co.uk).
