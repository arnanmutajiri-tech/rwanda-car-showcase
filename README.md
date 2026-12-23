# MAISON ARNAN

A car showcase for Rwanda: change gear to switch between seven cars, scroll through a light tunnel around the Land Cruiser 300, drive out to the showroom and pick a car.

Static site, no build step. On Vercel, import the repository and deploy with the default settings.

- `index.html`, `css/style.css`
- `js/cars.js`: every car, number, source link and caption. Edit this to change text or facts.
- `js/buy.js`: everyday facts, inside views, seller offers, tax and shipping rates, the WhatsApp number. Prices carry the day they were read: refresh them there, with the date.
- `js/app.js`: car screens, scroll film, rev counter, sound, showroom, open door, inside view, price page.
- `media/`: the tour in four parts (`-m` = phone size) and posters.
- `img/`: cut-out cars (`c1`-`c7` for the car screens, `p1`-`p7` for the fact pages, `d2` `d3` `d5` `d7` with the door open; `in/n*` dashboards, `in/s*` back seats), walls and rooms.
- `vercel.json`: security headers and caching.

To change the site name: edit it in `index.html` (title, header, footer) and in this file. The sign on the roof is part of the tour film (`media/d.mp4`, `media/d-m.mp4`).

Keys: arrows, `1` to `6` and `R` change car, `F` full view, `Esc` back.

Built with GSAP and Lenis. Font: Archivo (SIL Open Font License). Fan project, not affiliated with the car brands.

A request opens WhatsApp with a ready message. The site stores nothing, takes no payment and works with no dealer. Cars without an open-door picture (`door:false`) go straight inside: add `img/dN.webp` and `img/dN-s.webp`, then set the door outline in `js/buy.js`.
