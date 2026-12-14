# Saltmere

A website for a fictional public aquarium in an old lifeboat station. The whole site is one tank of water: it has a waterline that splashes, leans and settles, and scrolling down takes you deeper.

**Live:** https://saltmere.sifat.codes/

![Saltmere](preview.jpg)

## What is in it

- **The dive** (`index.html`): one 3D scene from the surface to nine hundred metres and back. Drop the letters of the name in the sea, feed four hundred herring, scratch a turtle, push the jellies, and find five things with a torch.
- **Who lives here** (`animals.html`): eleven animals in order of depth. They swim past as you scroll, and you can filter them by place, by waking hours, and by whether they like being touched.
- **Plan your day** (`today.html`): the waterline is the shape of the day's tide. Sail a boat along it to see what is on, build a route from how long you have, and check when the beach path is dry.
- **After dark** (`nights.html`): glowing plankton you can stir, a torch, sharks doing laps of a sleeping bag, and a booking form.
- **Book tickets** (`tickets.html`): each arrival time is a glass jar, filled to how busy it is. The ticket floats beside the form and fills itself in.

## How it is made

Static HTML, CSS and JavaScript. No build step, no framework. [three.js](https://threejs.org) is in `vendor/`.

| File | Job |
| --- | --- |
| `js/water.js` | One row of springs. Every waterline on the site asks it for a height |
| `js/sea.js` | The shaders: water colour by depth, light shafts, caustics, the front glass, the torch |
| `js/life.js` | Every animal as code: no model files. Their skins are in `tex/`. The shoal is a few instanced meshes and one set of rules |
| `js/home.js` | The dive, stop by stop, and everything you can touch in it |
| `js/core.js` | Menu, forms, sound, leaning headings, the 2D tank on the other pages, the crab |
| `tools/` | Where the pictures come from: skins, sand and shore are drawn or modelled in code, lit, and saved to `tex/` and `img/` |
| `js/data.js` | Animals, feeding times, prices, tide, how full each hour is |

Headings use the tilt axes of the Tilt Warp typeface, so they lean when the water does. Sound only plays after you press something. With reduced motion turned on, the water holds still and everything still works. Without WebGL, the home page shows still pictures.

Add `?reel` to the home page or to `today.html` to watch it play by itself.

## Run it

```
npx serve .
```

Any static server works. Opening the files directly does not, because the scripts are modules.

## Licence

MIT. The aquarium, its people and its turtle are made up. The biology is real. Fonts: Tilt Warp and Atkinson Hyperlegible Next, both SIL Open Font License.

Made by [Sifat Ahmed](https://sifat.codes/).
