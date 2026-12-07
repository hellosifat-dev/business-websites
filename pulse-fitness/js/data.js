// Pulse Fitness content. Everything the pages render comes from here.
// Fictional club, fictional people. Photos: Unsplash.

export const img = (id, w = 1200, q = 80) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;
export const srcset = (id, widths = [480, 800, 1200, 1600]) =>
  widths.map((w) => `${img(id, w)} ${w}w`).join(', ');

export const club = {
  name: 'Pulse Fitness',
  street: '214 Kent Avenue',
  city: 'Brooklyn, NY 11249',
  phone: '+1 (555) 019-3344',
  tel: '+15550193344',
  email: 'hello@pulse-fitness.club',
  capacity: 14,
  // [open, close] in minutes after midnight, Monday first
  hours: [[330, 1380], [330, 1380], [330, 1380], [330, 1380], [330, 1380], [420, 1200], [420, 1200]],
};

// Heart-rate zones double as the brand's data palette.
export const zones = [
  { id: 1, name: 'Recovery', pct: [50, 60], color: '#7F8BFF', use: 'Warm-ups, cool-downs, the day after a hard session.' },
  { id: 2, name: 'Endurance', pct: [60, 70], color: '#2FD6C3', use: 'Long steady work. Builds the base that every other zone sits on.' },
  { id: 3, name: 'Tempo', pct: [70, 80], color: '#E6FF00', use: 'Comfortably hard. Most strength classes live here between sets.' },
  { id: 4, name: 'Threshold', pct: [80, 90], color: '#FF9A1F', use: 'Pad rounds and intervals. Raises the pace you can hold.' },
  { id: 5, name: 'Max', pct: [90, 100], color: '#FF4130', use: 'Short all-out efforts: sled pushes, finishers, the last round.' },
];

export const programs = [
  {
    id: 'strength', name: 'Strength', color: '#E6FF00', photo: '1517963879433-6ad2b056d712',
    alt: 'Lifter setting up a heavy barbell deadlift on rubber flooring',
    line: 'Barbell cycles in 6-week blocks. Squat, press, pull, tested every block.',
    perWeek: 14, length: '60 min', level: 'All levels',
  },
  {
    id: 'boxing', name: 'Boxing', color: '#FF4130', photo: '1517438322307-e67111335449',
    alt: 'Boxer throwing a punch at focus mitts held by a coach',
    line: 'Pad work, footwork and bag rounds. Technique first, then the engine.',
    perWeek: 11, length: '50 min', level: 'Gloves provided',
  },
  {
    id: 'engine', name: 'Engine', color: '#FF9A1F', photo: '1599058917212-d750089bc07e',
    alt: 'Athlete slamming battle ropes in an industrial gym',
    line: 'Ropes, sleds, rowers and bikes. Heart-rate zones on screen, live.',
    perWeek: 11, length: '45 min', level: 'HR tracked',
  },
  {
    id: 'build', name: 'Build', color: '#2FD6C3', photo: '1585152968992-d2b9444408cc',
    alt: 'Coach spotting an athlete during a heavy dumbbell press',
    line: 'Hypertrophy with a coach on every set. Grow muscle, not injuries.',
    perWeek: 6, length: '60 min', level: 'Intermediate',
  },
  {
    id: 'mobility', name: 'Mobility', color: '#7F8BFF', photo: '1544367567-0f2fcb009e0b',
    alt: 'Member holding a deep lunge stretch against a sunset sky',
    line: 'Hips, shoulders, spine. The class that keeps the other four possible.',
    perWeek: 5, length: '45 min', level: 'Recovery',
  },
];

export const rooms = {
  rack: { name: 'Rack room', size: '210 m²', kit: '10 competition racks, calibrated plates, chalk stations' },
  platforms: { name: 'Platforms', size: '96 m²', kit: '6 lifting platforms, bumper plates, jerk blocks' },
  ring: { name: 'Ring', size: '140 m²', kit: '20 ft ring, 12 heavy bags, double-end bags, gloves and wraps' },
  turf: { name: 'Turf', size: '180 m²', kit: '30 m sled lanes, ropes, rowers, ski ergs, live HR screens' },
  bikes: { name: 'Bike bay', size: '70 m²', kit: '18 air bikes and watt bikes, fans, HR screens' },
  floorb: { name: 'Floor B', size: '160 m²', kit: 'Dumbbells to 60 kg, cables, machines, benches' },
  studio: { name: 'Studio', size: '85 m²', kit: 'Sprung floor, mats, blocks, bands, mirrors' },
  recovery: { name: 'Recovery room', size: '48 m²', kit: 'Cold plunge, two saunas, compression boots' },
};

// Class formats. hr = average heart rate as % of max, kcal for a 75 kg member.
export const formats = {
  'heavy-lower': { name: 'Heavy Lower', program: 'strength', min: 60, level: 4, room: 'rack', hr: 72, kcal: 420,
    about: 'Squat and hinge at working weights from your current block, then single-leg accessories and a short carry finisher.',
    bring: 'Flat shoes, a belt if you own one. We have chalk.' },
  'heavy-upper': { name: 'Heavy Upper', program: 'strength', min: 60, level: 4, room: 'rack', hr: 70, kcal: 380,
    about: 'Bench or overhead press as the main lift, weighted pull-ups, and two supersets for the upper back.',
    bring: 'Flat shoes and a towel for the bench.' },
  'push-pull': { name: 'Push Pull', program: 'strength', min: 60, level: 3, room: 'rack', hr: 68, kcal: 360,
    about: 'A full-body session built around one push and one pull, paired to keep the work moving.',
    bring: 'Flat shoes.' },
  'olympic': { name: 'Olympic Lifts', program: 'strength', min: 60, level: 4, room: 'platforms', hr: 70, kcal: 380,
    about: 'Snatch and clean & jerk technique, built from positions to full lifts. Small groups, lots of feedback.',
    bring: 'Lifting shoes help; flat shoes are fine.' },
  'clinic': { name: 'Strength Clinic', program: 'strength', min: 75, level: 3, room: 'rack', hr: 64, kcal: 340,
    about: 'Saturday technique lab. Film your lifts, fix one thing, test a new working weight.',
    bring: 'Your phone for video.' },
  'pads': { name: 'Pad Rounds', program: 'boxing', min: 50, level: 3, room: 'ring', hr: 80, kcal: 520,
    about: 'Partner rounds on pads with a coach calling combinations. Six three-minute rounds plus core.',
    bring: 'Hand wraps. Gloves are provided.' },
  'fight-camp': { name: 'Fight Camp', program: 'boxing', min: 50, level: 5, room: 'ring', hr: 86, kcal: 610,
    about: 'Bag rounds, sprawls and conditioning in fight-length intervals. The hardest 50 minutes on the timetable.',
    bring: 'Wraps, water, a second shirt.' },
  'sparring': { name: 'Open Sparring', program: 'boxing', min: 60, level: 4, room: 'ring', hr: 82, kcal: 540,
    about: 'Controlled, coached sparring for members cleared after six boxing classes. Headgear and mouthguard required.',
    bring: 'Mouthguard. Headgear is provided.' },
  'footwork': { name: 'Footwork Lab', program: 'boxing', min: 45, level: 2, room: 'ring', hr: 66, kcal: 330,
    about: 'Stance, angles and ring movement with ladders and shadow rounds. Ideal first boxing class.',
    bring: 'Trainers with good grip.' },
  'engine-45': { name: 'Engine 45', program: 'engine', min: 45, level: 5, room: 'turf', hr: 84, kcal: 560,
    about: 'Intervals across rowers, bikes, ropes and sleds with your heart-rate zones live on the wall.',
    bring: 'Your HR strap if you have one; we lend them.' },
  'sled': { name: 'Sled Day', program: 'engine', min: 45, level: 5, room: 'turf', hr: 85, kcal: 540,
    about: 'Push, drag and carry over the 30 m lanes. Short, heavy and very honest.',
    bring: 'Trainers you do not mind scuffing.' },
  'zone2': { name: 'Zone 2 Ride', program: 'engine', min: 50, level: 2, room: 'bikes', hr: 65, kcal: 440,
    about: 'A steady ride held in zone 2, coached by heart rate. Builds the base that makes hard days possible.',
    bring: 'Water and a towel.' },
  'team-engine': { name: 'Team Engine', program: 'engine', min: 60, level: 5, room: 'turf', hr: 83, kcal: 640,
    about: 'Saturday partner workout. Share the reps, split the pain, finish together.',
    bring: 'A friend, if you like. Guests train free on Saturdays.' },
  'build-upper': { name: 'Build: Upper', program: 'build', min: 60, level: 3, room: 'floorb', hr: 66, kcal: 340,
    about: 'Chest, back and arms. Controlled tempo, tracked load, a coach checking every working set.',
    bring: 'A notebook or the app for your numbers.' },
  'build-lower': { name: 'Build: Lower', program: 'build', min: 60, level: 3, room: 'floorb', hr: 68, kcal: 380,
    about: 'Quads, hamstrings and glutes with machines and dumbbells. Hard sets taken close to failure, safely.',
    bring: 'Flat shoes.' },
  'build-full': { name: 'Build: Full', program: 'build', min: 60, level: 3, room: 'floorb', hr: 67, kcal: 360,
    about: 'Whole-body hypertrophy for weekend schedules. Four supersets, progressive load.',
    bring: 'Water.' },
  'mobility': { name: 'Mobility Flow', program: 'mobility', min: 45, level: 1, room: 'studio', hr: 52, kcal: 160,
    about: 'Joint-by-joint mobility and breathing. Leaves you looser for tomorrow’s session.',
    bring: 'Comfortable clothes.' },
  'core': { name: 'Core & Carry', program: 'mobility', min: 30, level: 2, room: 'studio', hr: 60, kcal: 200,
    about: 'Anti-rotation, loaded carries and trunk strength in thirty focused minutes.',
    bring: 'Nothing. We have the kit.' },
};

export const coaches = [
  {
    id: 'marcus-hale', name: 'Marcus Hale', role: 'Head of strength', years: 12, photo: '1579758629938-03607ccdbaba',
    alt: 'Coach Marcus Hale resting on a bench in the gym', programs: ['strength'],
    hook: 'Powerlifting, 280 kg deadlift',
    quote: 'Strength is a skill. We practise it like one: the same lifts, done better every week.',
    bio: [
      'Marcus competed in raw powerlifting for eight years, with a best total of 712 kg at 93 kg bodyweight. He started coaching in a garage in Red Hook with four lifters and a borrowed rack.',
      'He built the Pulse strength system: six-week blocks, a test day at the end of each, and every working weight logged. Members on his blocks add an average of 31% to their squat in twelve weeks.',
      'He is the coach who will lower your weight to fix your depth, and then tell you exactly when you have earned it back.',
    ],
    certs: ['NSCA CSCS', 'USA Powerlifting Club Coach', 'Precision Nutrition L1'],
    stats: [['280', 'kg deadlift'], ['712', 'kg best total'], ['1,400+', 'members coached']],
    style: [['Technical detail', 92], ['Intensity', 70], ['Programming', 96], ['Humour', 58]],
    gallery: ['1526506118085-60ce8714f8c5', '1517836357463-d25dfeac3438', '1590487988256-9ed24133863e'],
    review: { text: 'Marcus took my deadlift from 90 to 165 kg in a year without a single tweak. He notices everything.', who: 'Priya N., member since 2022' },
  },
  {
    id: 'dani-okafor', name: 'Dani Okafor', role: 'Barbell & mobility lead', years: 9, photo: '1541534741688-6078c6bfb5c5',
    alt: 'Coach Dani Okafor pressing a barbell overhead', programs: ['strength', 'mobility'],
    hook: 'Olympic lifting, mobility',
    quote: 'If you can get into the position, you can lift from it. Most of my job is opening doors in your hips.',
    bio: [
      'Dani lifted for the Nigerian national weightlifting squad as a junior and moved to New York for a physiotherapy degree. She brings both to the platform.',
      'Her Olympic lifting classes start from positions, not percentages. Her Mobility Flow is the most booked class we run before 7 am.',
      'Outside the club she coaches a Saturday youth lifting group in Bushwick and is slowly learning the cello.',
    ],
    certs: ['USA Weightlifting L2', 'Doctor of Physical Therapy', 'FRC Mobility Specialist'],
    stats: [['105', 'kg clean & jerk'], ['2,000+', 'mobility classes'], ['6', 'national medals']],
    style: [['Technical detail', 96], ['Intensity', 54], ['Programming', 82], ['Humour', 74]],
    gallery: ['1532029837206-abbe2b7620e3', '1566241142559-40e1dab266c6', '1534367610401-9f5ed68180aa'],
    review: { text: 'My shoulders stopped hurting in week three of her mobility block. I overhead squat now. I did not think that was possible.', who: 'Tom R., member since 2024' },
  },
  {
    id: 'rui-santos', name: 'Rui Santos', role: 'Boxing & engine', years: 8, photo: '1567013127542-490d757e51fc',
    alt: 'Coach Rui Santos training with a kettlebell', programs: ['boxing', 'engine'],
    hook: 'Amateur boxing champion',
    quote: 'Hands up, chin down, breathe. Everything else is detail, and I love the detail.',
    bio: [
      'Rui fought 46 amateur bouts out of Lisbon and won the national middleweight title twice before moving to Brooklyn. He has coached boxing at Pulse since the day the ring went in.',
      'He runs Pad Rounds, Fight Camp and Saturday sparring, and designs the interval maps for Engine 45.',
      'He believes anyone can learn to box well in a year, and keeps a board of members who proved him right.',
    ],
    certs: ['USA Boxing Level 2', 'NASM CPT', 'First Aid & CPR'],
    stats: [['46', 'amateur bouts'], ['2×', 'national champion'], ['380', 'members boxing']],
    style: [['Technical detail', 88], ['Intensity', 94], ['Programming', 74], ['Humour', 86]],
    gallery: ['1549719386-74dfcbf7dbed', '1517438322307-e67111335449', '1599058917212-d750089bc07e'],
    review: { text: 'I had never thrown a punch. Six months of Rui and I did my first sparring round. Best hour of my year.', who: 'Alana W., member since 2024' },
  },
  {
    id: 'lena-voss', name: 'Lena Voss', role: 'Build program lead', years: 7, photo: '1546483875-ad9014c88eba',
    alt: 'Coach Lena Voss performing a dumbbell row on a bench', programs: ['build'],
    hook: 'Physique & nutrition',
    quote: 'Muscle is built in the boring middle. I make the middle feel like progress.',
    bio: [
      'Lena competed in natural bodybuilding for five seasons and holds a master’s in sports nutrition. She designed the Build program around progressive overload that is logged, not guessed.',
      'Her members track every set in the app and see the curve go up. She runs the nutrition check-ins on our Coached 1:1 plan.',
      'She is the reason the Floor B playlist is mostly 2000s pop. She will not apologise for it.',
    ],
    certs: ['MSc Sports Nutrition', 'NSCA CPT', 'Precision Nutrition L2'],
    stats: [['5', 'competition seasons'], ['+4.1', 'kg avg lean mass, 6 months'], ['220', 'nutrition clients']],
    style: [['Technical detail', 84], ['Intensity', 72], ['Programming', 94], ['Humour', 80]],
    gallery: ['1585152968992-d2b9444408cc', '1581009146145-b5ef050c2e1e', '1583454110551-21f2fa2afe61'],
    review: { text: 'Lena gave me a plan I could actually stick to. Twelve weeks, 3 kg of muscle, and I still eat pizza on Fridays.', who: 'Jordan K., member since 2023' },
  },
  {
    id: 'jo-brandt', name: 'Jo Brandt', role: 'Conditioning coach', years: 6, photo: '1550345332-09e3ac987658',
    alt: 'Coach Jo Brandt in black and white between sets', programs: ['engine', 'mobility'],
    hook: 'Ironman finisher, HR training',
    quote: 'Your heart rate never lies. I just help you listen to it.',
    bio: [
      'Jo raced triathlon for a decade, including three Ironman finishes, and coached endurance athletes online before joining Pulse to build the Engine program.',
      'She set up our heart-rate system: every member gets a strap, every class shows zones live, and your weekly time in each zone lands in the app.',
      'Her Zone 2 Rides are quiet, steady and secretly the reason our members recover so well.',
    ],
    certs: ['USA Triathlon L1', 'ACSM Exercise Physiologist', 'TrainingPeaks Certified'],
    stats: [['3', 'Ironman finishes'], ['48', 'resting HR'], ['9,600', 'HR sessions reviewed']],
    style: [['Technical detail', 80], ['Intensity', 78], ['Programming', 90], ['Humour', 66]],
    gallery: ['1599058917212-d750089bc07e', '1540497077202-7c8a3999166f', '1571902943202-507ec2618e8f'],
    review: { text: 'Jo’s zone 2 rides changed how I train. My resting heart rate dropped 9 beats in four months.', who: 'Sam O., member since 2023' },
  },
  {
    id: 'kofi-mensah', name: 'Kofi Mensah', role: 'Strength & engine coach', years: 5, photo: '1611672585731-fa10603fb9e0',
    alt: 'Coach Kofi Mensah between sets beside the dumbbell rack', programs: ['strength', 'engine', 'build'],
    hook: 'Strongman, sled specialist',
    quote: 'Pick it up, carry it, put it down. Then do it again, a little heavier.',
    bio: [
      'Kofi played college football at linebacker, then found strongman and never looked back. He placed third at the 2025 Northeast Strongman Open.',
      'He coaches Sled Day, Heavy Upper and the early Push Pull classes, and leads our Saturday Team Engine.',
      'Ask him about yoke walks and you will be in the Turf for an hour.',
    ],
    certs: ['NSCA CSCS', 'StrongFirst SFG I', 'Sports Nutrition Specialist'],
    stats: [['3rd', 'NE Strongman Open'], ['180', 'kg yoke, 20 m'], ['600+', 'sled sessions run']],
    style: [['Technical detail', 74], ['Intensity', 96], ['Programming', 78], ['Humour', 92]],
    gallery: ['1534438327276-14e5300c3a48', '1576678927484-cc907957088c', '1558611848-73f7eb4001a1'],
    review: { text: 'Kofi makes 6 am feel like a party. Somehow I push a sled with 200 kg on it now.', who: 'Mei L., member since 2025' },
  },
];

// Weekly timetable. [time, format, coach id, spots booked of 14]
const W = {
  Mon: [['06:00', 'heavy-lower', 'marcus-hale', 5], ['06:00', 'mobility', 'dani-okafor', 9], ['07:15', 'engine-45', 'jo-brandt', 12], ['12:15', 'pads', 'rui-santos', 14], ['17:30', 'build-upper', 'lena-voss', 8], ['17:30', 'sled', 'kofi-mensah', 11], ['18:45', 'fight-camp', 'rui-santos', 13], ['20:00', 'mobility', 'dani-okafor', 3]],
  Tue: [['06:00', 'olympic', 'dani-okafor', 9], ['06:00', 'push-pull', 'kofi-mensah', 7], ['07:15', 'sled', 'kofi-mensah', 14], ['12:15', 'engine-45', 'jo-brandt', 7], ['17:30', 'heavy-upper', 'marcus-hale', 11], ['18:45', 'pads', 'rui-santos', 6], ['18:45', 'build-lower', 'lena-voss', 10], ['20:00', 'zone2', 'jo-brandt', 2]],
  Wed: [['06:00', 'push-pull', 'marcus-hale', 8], ['07:15', 'fight-camp', 'rui-santos', 13], ['12:15', 'build-lower', 'lena-voss', 10], ['12:15', 'core', 'dani-okafor', 4], ['17:30', 'engine-45', 'jo-brandt', 14], ['18:45', 'olympic', 'dani-okafor', 11], ['18:45', 'footwork', 'rui-santos', 6], ['20:00', 'mobility', 'dani-okafor', 4]],
  Thu: [['06:00', 'heavy-lower', 'marcus-hale', 7], ['07:15', 'pads', 'rui-santos', 9], ['12:15', 'sled', 'kofi-mensah', 12], ['17:30', 'build-upper', 'lena-voss', 14], ['17:30', 'heavy-upper', 'kofi-mensah', 9], ['18:45', 'engine-45', 'jo-brandt', 10], ['20:00', 'zone2', 'jo-brandt', 5]],
  Fri: [['06:00', 'heavy-upper', 'marcus-hale', 11], ['07:15', 'engine-45', 'kofi-mensah', 8], ['12:15', 'pads', 'rui-santos', 10], ['12:15', 'core', 'dani-okafor', 6], ['17:30', 'fight-camp', 'rui-santos', 14], ['18:45', 'push-pull', 'dani-okafor', 6]],
  Sat: [['08:00', 'team-engine', 'kofi-mensah', 11], ['09:15', 'sparring', 'rui-santos', 8], ['10:30', 'clinic', 'marcus-hale', 4], ['12:00', 'build-full', 'lena-voss', 9]],
  Sun: [['09:00', 'zone2', 'jo-brandt', 2], ['10:15', 'mobility', 'dani-okafor', 1], ['11:30', 'pads', 'rui-santos', 7]],
};
export const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const timetable = days.flatMap((d, di) => W[d].map(([time, f, coach, booked], i) => ({
  id: `${d.toLowerCase()}-${time.replace(':', '')}-${f}`,
  day: d, dayIndex: di, time, format: f, coach, booked, order: i,
  ...formats[f],
})));

export const plans = [
  {
    id: 'open', name: 'Open gym', m: 59, y: 49, blurb: 'The whole floor, on your own schedule.',
    cta: 'Try Open gym free',
    features: ['Full gym floor, 5:30 to 23:00', 'Day-one body scan and strength test', 'Lockers, towels, recovery room'],
  },
  {
    id: 'unlimited', name: 'Unlimited', m: 119, y: 99, hot: true, blurb: 'Every class, every program, coached.',
    cta: 'Start 7 free days',
    features: ['Everything in Open gym', 'Unlimited classes, all five programs', 'Heart-rate strap and live tracking', '12-week progress reviews', 'Bring a friend free, twice a month'],
  },
  {
    id: 'coached', name: 'Coached 1:1', m: 249, y: 209, blurb: 'A coach who writes your week and checks in daily.',
    cta: 'Book a consult',
    features: ['Everything in Unlimited', '4 private sessions a month', 'Written program, updated weekly', 'Nutrition plan and check-ins', 'Coach on chat, 7 days a week'],
  },
];

// Comparison table: value per plan [open, unlimited, coached]. true / false / text
export const compare = [
  ['Training', [
    ['Gym floor access', ['5:30 to 23:00', '5:30 to 23:00', '5:30 to 23:00']],
    ['Coached classes', [false, 'Unlimited', 'Unlimited']],
    ['Book ahead', ['', '7 days', '14 days']],
    ['Private sessions', [false, false, '4 a month']],
    ['Written program', [false, 'Class blocks', 'Personal, weekly']],
  ]],
  ['Tracking', [
    ['Body scan and strength test', ['Day one', 'Every 12 weeks', 'Every 6 weeks']],
    ['Heart-rate strap', [false, true, true]],
    ['Progress reviews', [false, 'Every 12 weeks', 'Monthly']],
  ]],
  ['Extras', [
    ['Recovery room', [true, true, true]],
    ['Nutrition coaching', ['Add-on', 'Add-on', true]],
    ['Guest passes', [false, '2 a month', '4 a month']],
    ['Pause membership', ['8 weeks a year', '8 weeks a year', '12 weeks a year']],
  ]],
];

export const addons = [
  { id: 'nutrition', name: 'Nutrition coaching', price: 39, per: 'month', text: 'Macro targets, a weekly check-in and a coach on chat.' },
  { id: 'strap', name: 'Your own HR strap', price: 49, per: 'once', text: 'Keep it. Works with the class screens and your phone.' },
  { id: 'locker', name: 'Permanent locker', price: 15, per: 'month', text: 'Leave your shoes and belt. Fresh towels daily.' },
];

export const faqs = [
  ['I have never trained before. Is Pulse for me?', 'Yes. About a third of our members started with us. Every class has a scaled option, coaches know your numbers from the day-one test, and your first week includes a 20-minute intro with a coach.'],
  ['How does the 7-day trial work?', 'Pick any plan, choose a start date and come in. You get every class on that plan for seven days, plus the body scan. No card is taken until day eight, and you can cancel from the app in two taps.'],
  ['Can I pause or cancel?', 'Cancel any time with no fee. You can pause for up to 8 weeks a year (12 on Coached 1:1), for travel, injury or just life.'],
  ['What is the heart-rate strap for?', 'It shows your live zone on the class screens so the coach can push or ease off for you. After class, your time in each zone lands in the app.'],
  ['How big are classes?', 'Never more than 14 people, with one coach on the floor. Strength and Olympic classes are capped at 10 per coach.'],
  ['Is there parking?', 'Street parking on Kent Avenue, and a bike room by the entrance. Bedford Av on the L line is a six-minute walk.'],
];

export const stories = [
  { quote: 'I came for a free week. I stayed for the 100 kg squat.', name: 'Maya Ortiz', since: 'Member since 2023', program: 'Strength', result: ['Squat 55 to 100 kg', '−9 kg'], photo: '1574680096145-d05b474e2155', alt: 'Member holding a barbell across her back before a squat' },
  { quote: 'Fight Camp is the only hour of the week where I am not thinking about work.', name: 'Daniel Cho', since: 'Member since 2024', program: 'Boxing', result: ['Resting HR 71 to 58', '3 sparring rounds'] },
  { quote: 'I was scared of the rack room. Now I teach new members where the collars go.', name: 'Ruth Adebayo', since: 'Member since 2022', program: 'Strength, Mobility', result: ['Deadlift 140 kg', 'Back pain gone'] },
  { quote: 'The heart-rate screens made it a game. I wanted the orange minutes.', name: 'Leo Martins', since: 'Member since 2025', program: 'Engine', result: ['5 k row 23:40 to 20:12', '−6 kg'] },
];

// A 50-minute Engine 45 class, sampled every 10 s, as % of max heart rate.
// Phases drive the narrative on the home page.
export const session = {
  minutes: 50,
  phases: [
    { name: 'Warm-up', from: 0, to: 8, text: 'Rower and mobility. Heart rate climbs from rest into zone 2 while joints wake up.' },
    { name: 'Build', from: 8, to: 18, text: 'Three blocks of rising pace. Each one ends a little higher than the last.' },
    { name: 'Intervals', from: 18, to: 38, text: 'Forty seconds on, twenty off, across bikes, ropes and sleds. Zone 4 lives here.' },
    { name: 'Finisher', from: 38, to: 44, text: 'Sled sprints for the whole room. Two minutes in zone 5 is the point.' },
    { name: 'Cool-down', from: 44, to: 50, text: 'Easy spin and breathing. The fastest recovery wins the next session.' },
  ],
};
export function sessionCurve() {
  const pts = [];
  const n = session.minutes * 6;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  for (let i = 0; i <= n; i++) {
    const m = i / 6;
    let v;
    if (m < 8) v = 52 + (m / 8) * 16 + Math.sin(m * 2.2) * 1.5;
    else if (m < 18) { const b = (m - 8) / 10; v = 68 + b * 12 + Math.sin(((m - 8) / 10) * Math.PI * 6) * 3.4; }
    else if (m < 38) { const t = ((m - 18) * 60) % 60; const on = t < 40; const k = (m - 18) / 20; v = (on ? 80 + (t / 40) * 9 : 89 - ((t - 40) / 20) * 7) + k * 3; }
    else if (m < 44) { const t = ((m - 38) * 60) % 90; v = 88 + Math.min(1, t / 30) * 8 - (t > 60 ? (t - 60) / 30 * 5 : 0); }
    else { const k = (m - 44) / 6; v = 90 - k * 30 - Math.sin(k * 3) * 2; }
    pts.push([m, Math.max(50, Math.min(98, v + rnd() * 1.6))]);
  }
  return pts;
}

// Average back-squat 1RM across a member's first 12 weeks (kg), 2,140 members, 2025.
export const squatCurve = [52, 55, 58, 60, 61, 65, 66, 68, 70, 71, 74, 76, 79];
