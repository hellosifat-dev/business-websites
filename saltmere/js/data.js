// Everybody who lives here, what they eat and when, and what a visit costs. All made up, apart from the biology.
export const pounds = (n) => '£' + n.toFixed(2).replace('.00', '');
export const ANIMALS = [
  { id: 'lump', name: 'Lumpsucker', who: 'Clementine', depth: 4, zone: 'shore', awake: 'day', food: 'Shrimp', text: 'Her belly fins have grown into a sucker. She has held on to the same pane of glass since March.' },
  { id: 'herring', name: 'Atlantic herring', who: 'All four hundred', depth: 9, zone: 'kelp', awake: 'day', food: 'Plankton', text: 'Each one copies the nearest six. That is the whole trick.' },
  { id: 'turtle', name: 'Loggerhead turtle', who: 'Edith', depth: 18, zone: 'shore', awake: 'day', food: 'Squid and crab', text: 'Washed up here in the winter of 2009, a long way from Florida. One flipper never healed, so she stayed.' },
  { id: 'wrasse', name: 'Cuckoo wrasse', who: 'Malcolm', depth: 26, zone: 'kelp', awake: 'day', food: 'Mussels', text: 'Born female, orange and modest. Turned blue and male the week the last male died.' },
  { id: 'crab', name: 'Spider crab', who: 'Aunt Vi', depth: 35, zone: 'kelp', awake: 'night', food: 'Anything', text: 'Plants weed on her own back as a disguise. She prunes it.' },
  { id: 'ray', name: 'Thornback ray', who: 'Biscuit', depth: 48, zone: 'sand', awake: 'day', touch: true, food: 'Sand eels', text: 'Comes up to the side of the low pool to be stroked. Two fingers, flat hand, no poking.' },
  { id: 'star', name: 'Common sunstar', who: 'Fourteen arms, no name', depth: 60, zone: 'sand', awake: 'night', touch: true, food: 'Other starfish', text: 'Chases its dinner at two metres a minute, which the other starfish find terrifying.' },
  { id: 'shark', name: 'Small-spotted catshark', who: 'Pepper and Pots', depth: 80, zone: 'sand', awake: 'night', food: 'Whelks', text: 'Asleep in a heap until closing time. Their eggs are the mermaid’s purses on the beach.' },
  { id: 'jelly', name: 'Moon jelly', who: 'Seventy or so', depth: 120, zone: 'deep', awake: 'night', food: 'Brine shrimp', text: 'No brain, no heart, no bones. Doing fine for five hundred million years.' },
  { id: 'conger', name: 'Conger eel', who: 'Wilf', depth: 170, zone: 'deep', awake: 'night', food: 'Whole mackerel', text: 'Two metres long and lives in a drainpipe. He chose the drainpipe.' },
  { id: 'angler', name: 'Deep-sea angler', who: 'Not alive, sorry', depth: 900, zone: 'deep', awake: 'night', food: 'Batteries', text: 'Nobody has ever kept one. Ours is a full-size model with a working lamp, built by the night keeper.' },
];
export const ZONES = { shore: 'The shore', kelp: 'The kelp', sand: 'The sand', deep: 'The deep' };
// minutes after midnight; days: 0 Sunday to 6 Saturday, open every day
export const OPEN = [600, 1050], LAST = 990;
export const EVENTS = [
  { id: 'wake', at: 615, len: 15, name: 'Lights on in the kelp', where: 'The kelp', text: 'The shoal wakes up and goes off like a firework.', kids: true, quiet: false, animal: 'herring' },
  { id: 'rays', at: 660, len: 25, name: 'Hands in the ray pool', where: 'The sand', text: 'Roll your sleeves up. Biscuit comes to you.', kids: true, touch: true, animal: 'ray' },
  { id: 'edith', at: 705, len: 20, name: 'Edith has her squid', where: 'The shore', text: 'She is slow, then she is not.', kids: true, feed: true, animal: 'turtle' },
  { id: 'lump', at: 750, len: 10, name: 'Is Clementine still stuck?', where: 'The shore', text: 'A very short daily ceremony. She always is.', kids: true, animal: 'lump' },
  { id: 'crab', at: 795, len: 15, name: 'Aunt Vi goes gardening', where: 'The kelp', text: 'We put out weed. She tries things on.', touch: false, animal: 'crab' },
  { id: 'shoal', at: 840, len: 15, name: 'Four hundred lunches', where: 'The kelp', text: 'Plankton in, silver everywhere.', kids: true, feed: true, animal: 'herring' },
  { id: 'jelly', at: 885, len: 30, name: 'Half an hour with the jellies', where: 'The deep', text: 'Beanbags, no talking, lights down.', quiet: true, animal: 'jelly' },
  { id: 'shark', at: 930, len: 20, name: 'Waking the catsharks', where: 'The sand', text: 'A bucket of whelks does it.', feed: true, kids: true, animal: 'shark' },
  { id: 'wilf', at: 975, len: 20, name: 'Wilf comes out of his pipe', where: 'The deep', text: 'One whole mackerel. Not for the squeamish.', feed: true, animal: 'conger' },
];
export const TICKETS = { adult: { name: 'Grown-up', note: '16 and over', price: 16.5 }, child: { name: 'Child', note: '4 to 15', price: 9 }, small: { name: 'Under four', note: 'And carers, always', price: 0 }, };
export const SLOTS = [600, 660, 720, 780, 840, 900, 960], JAR = 60;
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
export const key = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
// how many people have already booked a slot: steady for a given day, busier at weekends and at eleven
export const taken = (d, s) => Math.min(JAR, Math.round(JAR * Math.min(1, (0.22 + (d.getDay() % 6 === 0 ? 0.3 : 0)) + 0.36 * Math.exp(-(((s - 690) / 120) ** 2)) + hash(key(d) + s) * 0.34)));
export const clock = (m) => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
// the tide outside: two highs a day, moving on about fifty minutes each day
export const tide = (d, m) => { const days = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), h = days * 24 + m / 60; return 0.5 + 0.42 * Math.sin(h / 12.42 * 6.28318) + 0.06 * Math.sin(h / 6.21 * 6.28318 + 1); };
export const NIGHTS = [
  { id: 'torch', name: 'Torch night', when: 'Every Friday, 7 to 9 pm', price: 14, left: 11, text: 'We switch everything off and hand you a torch. The catsharks are up. So is Wilf.' },
  { id: 'glow', name: 'Glow swim', when: 'First Saturday of the month, 8 pm', price: 32, left: 4, text: 'Wetsuit on, down the old lifeboat slip and into the bay when the plankton is alight.' },
  { id: 'sleep', name: 'Sleep under the sharks', when: 'Last Saturday of the month', price: 48, left: 7, text: 'Bring a sleeping bag. The tunnel floor is carpeted and the sharks do laps. Porridge at seven.' },
];
