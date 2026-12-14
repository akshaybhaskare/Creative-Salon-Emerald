# Creative Unisex Salon

Extract the entire ZIP. In this folder, use Node.js 24 LTS and run

    node server.cjs

Open http://localhost:3000 in Chrome. No npm installation or keys are needed. Keep the terminal open. In a second terminal on the same server run

    node server.cjs --list

This prints private appointment requests, newest first. Received timestamps are UTC. Appointment times are IST. Contact customers manually to confirm availability. WhatsApp opens a draft for the customer to send and does not save a separate database entry. There is no automatic staff notification, calendar locking or payment collection.

## Hosting

Run node server.cjs on a single persistent Node host behind HTTPS. Set PORT if needed. DB_PATH can point to an absolute SQLite file on a private persistent volume. Default is appointments.sqlite beside server.cjs. Keep it outside public, restrict access to staff, secure backups, and delete old personal data according to your retention policy. Serve through the Node server only. Static hosting or opening index.html directly cannot save bookings. Configure per-client rate limits at your reverse proxy. The built-in limit is 60 submissions per source IP per 10 minutes, shared behind a proxy. Test a booking and check --list after deployment.

## Before publishing

- Approve services, durations and indicative prices in public/menu.js. The final number on individual services specifies filters (1 him, 2 her, 3 bridal, combined as digits).
- Replace sample testimonials, verify statistics, certifications, brands, hygiene and bridal policies in public/index.html. Facebook is generic. Verify exact location and replace the neighbourhood map with the shop pin. Add canonical and og:url once your public domain is available.
- Stock lookbook images represent style inspiration. Replace the simulated comparisons with authorised matched photographs in public/app.js (types callback), remove the simulation filters and update the disclosure.
- Google Fonts, map and CDN resources use the internet. The requested Tailwind browser CDN is intended for development. For a hardened public deployment compile Tailwind locally with preflight disabled and use a static stylesheet instead. GSAP and ScrollTrigger include local fallback copies.
