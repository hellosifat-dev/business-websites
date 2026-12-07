# Meridian

A website for a fictional global freight company, staged as a scroll-driven film of world trade.

**Live:** https://meridian-logistics.sifat.codes/

![Meridian website preview](preview.jpg)

## About
- One full-bleed three.js film directs the home page. A planet with day and night sides, city lights, atmospheric scattering, cloud wisps and glowing ship, plane and rail tracers on 21 real-corridor lanes. Ten chapters fly the camera from orbit to Asia, Europe and the Americas, drop a container from orbit onto a procedural Chattogram port with cranes and stacks, then fly a tracked shipment's route while a timeline scrubs its scan events. Scrolling stays native; sections pin while the camera moves. Bloom, grain, vignette and a loading curtain with real progress.
- Shipment tracking works with demo numbers, for example `MRD-4827-1093`. It shows a scan-event timeline, ETA and status, and flies the route on the globe. You can share a link with `?track=`.
- A quote calculator works out volumetric weight, chargeable weight, a price range and transit time from the network data. It comes with a request form that checks each field.
- There are hub pages (`hub.html?id=CTG` and the others) with services, cut-off times, contacts and lanes. There are also sections for services, network performance, industries and solutions, and a careers list with filters.
- The layout is responsive from 360px to 1920px and up. It has a skip link, keyboard focus styles and a hub list that does the same job as the globe without 3D. With reduced motion the chapters become plain sections over still frames, and without WebGL you see a drawn SVG globe. Hub pages open with a view transition from the hub link.

## Use it
Free to use under the MIT license: take the code for your own project.

    npx serve .

Open http://localhost:3000. It has no build step; three.js is bundled in `vendor/`.

Brand content, people, addresses and shipments are fictional. Photos are from Unsplash.

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
