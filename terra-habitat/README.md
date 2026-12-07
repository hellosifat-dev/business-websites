# Terra Habitat

Nine storeys of terraced apartments and penthouses, sold off-plan from an interactive architect's model.

**Live:** https://terra-habitat.sifat.codes/

![Terra Habitat website preview](preview.jpg)

## About
- Sales site for a fictional terraced residential building, told as a short architectural film that plays as you scroll, followed by the residences explorer, availability table, amenities, floor plans, payment plan, developer and viewing booking.
- The film: a white 1:200 architect's model sits on a dark table in front of a giant "Terra". Scroll and the plaster gives way to the real building on the south bank, with the river (a real planar reflection on desktop), neighbouring blocks rising as soft volumes, trees moving in the wind, and people and boats going about their day. A day then passes from dawn to golden hour to blue hour, with the sun arc, sky, long soft shadows and window lights following the scroll. The camera flies down to the terrace gardens, the facade slides away so the lit homes read by type, residence 5.02's floor plan rises from its slab with room names and sizes, and the camera pulls up to a map of the neighbourhood with walking-time pins.
- Everything in 3D is built in code with three.js: no models or textures are downloaded. ACES tone mapping, soft shadows, subtle bloom on the lights, grain and a vignette. A preloader stays up until the shaders are compiled and the first frame is drawn.
- The interactive 3D explorer follows the film: hover or tap a floor or a single home, or use the level buttons, to see its homes. You can orbit, zoom and switch between day and evening light.
- One data file (`data/units.js`) holds all 43 homes and drives the model, the table and every page. The table filters by bedrooms, floor range, price and availability and can be sorted. Its state is kept in the URL, and highlighting a row highlights the home in 3D, and the other way round.
- Pages: `index.html`; `unit.html?id=5.02` (floor plan drawn from the data as SVG, room sizes, views, location in the building, mortgage calculator and similar homes); `shortlist.html` (homes saved with the heart button, kept in localStorage, compared side by side); and `404.html`.
- The viewing form has a date and time-slot picker, checks each field and confirms inline without sending anything. Pages move between each other with view transitions, and a residence number grows into the title of its page. The layout is responsive and accessible: skip link, keyboard-friendly tabs and controls, every film chapter repeated in text, and an SVG drawing when WebGL is not available. When the system asks for reduced motion, the film becomes a set of still frames beside plain sections.

## Use it
Free to use under the MIT license: take the code for your own project.

    npx serve .

Open http://localhost:3000. It has no build step; three.js is bundled in `vendor/`.

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
