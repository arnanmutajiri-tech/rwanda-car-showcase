# MAISON ARNAN

A car showcase for Rwanda: change gear to switch between seven cars, scroll through a light tunnel around the Land Cruiser 300, drive out to the showroom and pick a car.

Static site, no build step. On Vercel, import the repository and deploy with the default settings.

- `index.html`, `css/style.css`
- `js/cars.js`: every car, number, source link and caption. Edit this to change text or facts.
- `js/buy.js`: everyday facts, inside views, seller offers, tax and shipping rates, the WhatsApp number. Prices carry the day they were read: refresh them there, with the date.
- `js/app.js`: car screens, scroll film, rev counter, sound, showroom, open door, inside view, price page.
- `media/`: the tour in four parts (`-m` = phone size) and posters.
- `img/`: cut-out cars (`c1`-`c7` for the car screens, `p1`-`p7` for the fact pages, `d1`-`d7` with the front door open; `in/n*` dashboards, `in/s*` back seats), walls and rooms.
- `vercel.json`: security headers and caching.

To change the site name: edit it in `index.html` (title, header, footer) and in this file. The sign on the roof is part of the tour film (`media/d.mp4`, `media/d-m.mp4`).

Keys: arrows, `1` to `6` and `R` change car, `F` full view, `Esc` back.

On phones and tablets (`hand` in `js/app.js`): a row of all seven cars in the showroom, swipe the car to change it, and inside a car drag, pinch, double tap, the place buttons (`SPOTS`) or the small pictures. Swiping past the edge switches between front and back seats. The phone's Back button closes the open layer. `manifest.webmanifest` and `img/icon-*.png` are for adding the site to a home screen.

Built with GSAP and Lenis. Font: Archivo (SIL Open Font License). Fan project, not affiliated with the car brands.

A request gets a number (`MA-1223-K7DP`), is shown in full with a copy button, then opens WhatsApp with the message ready. The site stores nothing, takes no payment and works with no dealer. The outline of each open door, which swings on its hinge, is in `js/buy.js`.
