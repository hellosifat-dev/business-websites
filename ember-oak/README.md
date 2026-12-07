# Ember & Oak

Moody, warm, book-a-table ready. A wood-fired kitchen and bar website.

**Live:** https://ember-oak.sifat.codes/

![Ember & Oak website preview](preview.jpg)

## About
- Seven pages: home, a filterable menu, dish pages (`dish.html?id=tomahawk`), table booking, a gift-card builder, the story and a 404. Header, footer and active nav are shared.
- A generative ember-and-smoke canvas in the hero that reacts to the cursor, with a serif wordmark whose letters heat up as you pass over them.
- Scroll-driven pieces: a pinned "from fire to plate" sequence drawn in line art with a live hearth thermometer, a day-long hearth temperature chart, and a story timeline that lights up as you read.
- Tools that remember you: menu filters and a "your table" order list, a booking flow with calendar, seats, time slots and a live ticket, and a gift card that tilts in 3D and keeps your draft. All saved in `localStorage`, all forms validated inline. Nothing is sent anywhere.
- Responsive from 390px phones to wide desktops, keyboard friendly, respects `prefers-reduced-motion`. Add `?reel` to the home page URL for an unattended tour.

## Use it
Free to use under the MIT license: take the code for your own project.

    npx serve .

Open http://localhost:3000. It has no build step and no libraries: vanilla HTML, CSS and JavaScript modules. Menu, farms, hours and team all live in `js/data.js`.

Brand content is fictional; photos are from [Unsplash](https://unsplash.com/license).

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
