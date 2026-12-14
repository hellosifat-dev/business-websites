// Everything the club says about itself. Change it here and every page follows.
export const DEPTHS = [
  { id: 0, name: 'Shallow end', m: '0.9 m', who: 'Never done it, or not since you were nine.', short: 'New to it' },
  { id: 1, name: 'Middle', m: '1.8 m', who: 'You can clear a waist-high wall and roll out of a landing.', short: 'Can vault and roll' },
  { id: 2, name: 'Deep end', m: '3.8 m', who: 'You have trained for a year or more and know when to stop.', short: 'A year or more' },
];
export const LANES = ['Boxes and rails', 'Walls', 'Climbing wall', 'Foam pit'];
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const COACHES = {
  ines: { name: 'Ines Duarte', hair: 'bun', says: 'Good landings are quiet. I listen before I look.' },
  kofi: { name: 'Kofi Mensah', hair: 'none', says: 'Nobody learns a vault by being shouted over one.' },
  bryn: { name: 'Bryn Halloran', hair: 'tail', says: 'If you are scared, good. Make the wall lower.' },
  mei: { name: 'Mei Tan', hair: 'puff', says: 'Climb with your feet. Your arms will thank you on Tuesday.' },
};
// day 0 is Monday; at is minutes after midnight
const C = (id, name, day, at, mins, lane, lo, hi, depth, coach, price, size, about) => ({ id, name, day, at, mins, lane, ages: [lo, hi], depth, coach, price, size, about });
export const CLASSES = [
  C('tumble-tots', 'Little Hoppers', 5, 570, 45, 0, 4, 6, 0, 'ines', 7, 10, 'Jumping off small things with a grown-up standing close.'),
  C('little-midweek', 'Little Hoppers', 2, 960, 45, 0, 4, 6, 0, 'ines', 7, 10, 'Jumping off small things with a grown-up standing close.'),
  C('first-falls-kids', 'First Falls', 0, 990, 60, 0, 7, 11, 0, 'bryn', 8, 14, 'How to land, how to roll, and how to bail out of both.'),
  C('first-falls-sat', 'First Falls', 5, 630, 60, 0, 7, 11, 0, 'kofi', 8, 14, 'How to land, how to roll, and how to bail out of both.'),
  C('first-falls-teens', 'First Falls, teens', 1, 1020, 75, 0, 12, 17, 0, 'kofi', 9, 14, 'The same first term, with nobody under twelve watching.'),
  C('first-falls-adults', 'First Falls, adults', 1, 1170, 75, 0, 18, 80, 0, 'bryn', 11, 14, 'For people who last did a forward roll in school.'),
  C('lunch-fall', 'Lunch Break Landing', 3, 735, 45, 0, 18, 80, 0, 'ines', 9, 12, 'Forty-five minutes, no shower needed. Nearly.'),
  C('grey-cats', 'Grey Cats', 2, 630, 60, 0, 55, 90, 0, 'ines', 6, 12, 'Balance, getting down to the floor, and getting up from it again.'),
  C('wall-kids', 'Small Walls', 3, 990, 75, 1, 8, 11, 1, 'bryn', 9, 12, 'Vaults and climb-ups on walls the right height for you.'),
  C('wall-teens', 'Wall Club', 4, 1020, 90, 1, 12, 17, 1, 'kofi', 10, 14, 'Cat leaps, wall runs and stringing three moves together.'),
  C('wall-adults', 'Wall Club, adults', 0, 1170, 90, 1, 18, 80, 1, 'kofi', 12, 14, 'Cat leaps, wall runs and stringing three moves together.'),
  C('sunday-lines', 'Sunday Lines', 6, 660, 90, 1, 14, 80, 1, 'bryn', 12, 16, 'Pick a start and a finish. Work out the middle between you.'),
  C('holds-kids', 'First Holds', 5, 720, 60, 2, 6, 11, 0, 'mei', 8, 10, 'Yellow routes, soft floor, and a bell at the top.'),
  C('holds-teens', 'Rope Free', 2, 1035, 75, 2, 12, 17, 0, 'mei', 9, 12, 'Bouldering from the beginning, no harness to argue with.'),
  C('holds-adults', 'After Work Wall', 3, 1110, 90, 2, 18, 80, 0, 'mei', 11, 16, 'Come straight from your desk. Shoes are in the basket.'),
  C('overhang', 'The Overhang', 1, 1140, 90, 2, 16, 80, 2, 'mei', 13, 10, 'The steep end of the wall, and how to fall off it well.'),
  C('crimp-kids', 'Corner Crew', 6, 600, 75, 2, 9, 13, 1, 'mei', 9, 10, 'White routes, and setting one of your own.'),
  C('flip-teens', 'Into the Foam', 4, 1125, 75, 3, 12, 17, 1, 'ines', 11, 10, 'First flips, always into the pit and always with a spotter.'),
  C('flip-adults', 'Into the Foam, adults', 2, 1170, 75, 3, 18, 80, 1, 'ines', 13, 10, 'First flips. You will say a word on the way down.'),
  C('deep-teens', 'Deep End Squad', 5, 840, 120, 3, 13, 17, 2, 'kofi', 13, 12, 'Long drops, big swings and films of both to study.'),
  C('deep-adults', 'Deep End', 6, 780, 120, 3, 18, 80, 2, 'kofi', 14, 12, 'Long drops, big swings, and an honest chat about your knees.'),
  C('early-mon', 'Before Work Landing', 0, 540, 50, 0, 18, 80, 0, 'ines', 9, 12, 'Awake by the second roll. There is toast upstairs after.'),
  C('cats-mon', 'Grey Cats', 0, 660, 60, 0, 55, 90, 0, 'ines', 6, 12, 'Balance, getting down to the floor, and getting up from it again.'),
  C('holds-mon', 'First Holds', 0, 1005, 60, 2, 6, 11, 0, 'mei', 8, 10, 'Yellow routes, soft floor, and a bell at the top.'),
  C('foam-mon', 'Open Pit', 0, 1080, 75, 3, 12, 80, 1, 'kofi', 10, 14, 'Bring the jump you are working on. Somebody will film it.'),
  C('walls-tue', 'Small Walls', 1, 990, 75, 1, 8, 11, 1, 'ines', 9, 12, 'Vaults and climb-ups on walls the right height for you.'),
  C('holds-lunch', 'Lunch Wall', 1, 735, 50, 2, 18, 80, 0, 'mei', 9, 14, 'Two routes and a sandwich. Order is up to you.'),
  C('walls-wed', 'Wall Club, adults', 2, 1110, 90, 1, 18, 80, 1, 'kofi', 12, 14, 'Cat leaps, wall runs and stringing three moves together.'),
  C('deep-thu', 'Deep End', 3, 1170, 90, 3, 18, 80, 2, 'kofi', 14, 12, 'Long drops, big swings, and an honest chat about your knees.'),
  C('hoppers-fri', 'Little Hoppers', 4, 600, 45, 0, 4, 6, 0, 'ines', 7, 10, 'Jumping off small things with a grown-up standing close.'),
  C('falls-fri', 'First Falls', 4, 990, 60, 0, 7, 11, 0, 'bryn', 8, 14, 'How to land, how to roll, and how to bail out of both.'),
  C('overhang-fri', 'The Overhang', 4, 1080, 90, 2, 16, 80, 2, 'mei', 13, 10, 'The steep end of the wall, and how to fall off it well.'),
  C('walls-sat', 'Wall Club', 5, 660, 90, 1, 12, 17, 1, 'kofi', 10, 14, 'Cat leaps, wall runs and stringing three moves together.'),
  C('family', 'Bring Your Grown-Up', 6, 540, 60, 0, 5, 80, 0, 'bryn', 12, 12, 'One child, one adult, one price. The child is usually better.'),
];
export const klass = (id) => CLASSES.find((c) => c.id === id);
export const clock = (m) => `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const agesText = ([a, b]) => b >= 80 ? (a >= 18 ? (a === 18 ? 'Adults' : `${a} and over`) : `${a} and over`) : `Ages ${a} to ${b}`;
export const VOICES = [
  { q: 'He used to climb the wardrobe. Now he climbs the wardrobe properly.', by: 'Shona, mum of Finlay, 8' },
  { q: 'I fell off a kerb at 61 and rolled. Got up, said thank you to Ines out loud.', by: 'Derek, Grey Cats' },
  { q: 'It is the only hour of the week my daughter forgets she has a phone.', by: 'Anjali, mum of Priya, 14' },
];
