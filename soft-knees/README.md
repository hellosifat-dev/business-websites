# Soft Knees

Website for a parkour and climbing club that trains in a drained 1936 swimming bath.

**Live:** https://soft-knees.sifat.codes/

![Soft Knees website preview](preview.jpg)

## About

- The page is the course. A runner, drawn live in three.js, crosses it as you scroll: she leaps between the standing words of the headline, drops from box to box, vaults the "No running" sign, climbs back up when you scroll back and sits down when you stop.
- Four stages take her over on the way down: a strip of moves you can scrub frame by frame, a climbing wall where her hands and feet find the holds you tap, a pool length you run and jump with a tap or the space bar, and a foam pit to finish in.
- A class finder by age and nerve, a timetable strung on four lane ropes that wobble when you pull them, a library of eight moves, ninety years of the pool on one slider, and a trial booking that checks itself and hands you a locker band.
- Built with plain HTML, CSS and JavaScript. Every class, coach and price lives in `js/data.js`. Pages, links and forms still work with motion turned off or without WebGL.
- Soft Knees is a fictional brand made for this demo, so nothing is really booked and no message is sent.

## Use it

MIT licensed, so you can use it for your own projects. Run it locally with `npx serve .` and open http://localhost:3000. It has no build step; three.js is bundled in `vendor/`.

The people are made in Blender with [MakeHuman](https://static.makehumancommunity.org) assets (CC0) and packed into `model/`. Their running, jumping and rolling comes from the CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu). They are lit by the "Studio Small 09" HDRI from [Poly Haven](https://polyhaven.com) (CC0), reduced to nine light numbers in `js/rig.js`. The tiles, boxes, holds and mats are Blender renders made for this site.

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
