// BrightSmile Dental Studio: all site content lives here and is rendered into the pages.
// Brand, people and prices are fictional. Photos are from Unsplash.

export const U = (id, w = 1200, extra = '') =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=78${extra}`;

export const studio = {
  name: 'BrightSmile Dental Studio',
  phone: '(555) 014-2290',
  tel: '+15550142290',
  email: 'hello@brightsmile.studio',
  address: ['218 Linden Avenue, Suite 3', 'Maple Hill, OR 97210'],
  // 0 = Sunday. [open, close] in decimal hours, null = closed
  hours: [null, [8, 19], [8, 19], [8, 19], [8, 19], [8, 17], [9, 14]],
};

export const categories = ['Preventive', 'Cosmetic', 'Restorative', 'Orthodontics', 'Urgent care'];

export const coverLabels = {
  preventive: 'Usually covered 100%',
  basic: 'Usually covered 70–80%',
  major: 'Usually covered about 50%',
  ortho: 'Ortho benefit on some plans',
  cosmetic: 'Not covered by insurance',
};

export const treatments = [
  {
    id: 'checkup', name: 'Checkup & cleaning', cat: 'Preventive', cover: 'preventive', rank: 1,
    min: 145, max: 210, unit: 'per visit', minutes: 60, duration: '60 minutes', visits: '1 visit, twice a year',
    numbing: 'Not needed', recovery: 'None, eat straight away', team: ['ortiz', 'siddiqui', 'weiss'],
    img: '1606811841689-23dfddce3e95', alt: 'A dentist showing a patient her scan on a screen above the chair',
    gallery: [['1629909615184-74f495363b67', 'A bright treatment room with a mint dental chair'], ['1600170311833-c2cf5280ce49', 'A 3D scan of teeth on a tablet'], ['1607613009820-a29f7bb81c04', 'Bamboo toothbrushes in a glass jar']],
    short: 'A gentle clean, digital X-rays and a 3D scan, explained in plain words.',
    intro: [
      'Your checkup is the visit everything else is built on. A hygienist removes plaque and tartar with a quiet ultrasonic scaler and hand tools, polishes with a flavour you pick, and checks your gums tooth by tooth.',
      'Your dentist then looks over a fresh 3D scan and low-dose digital X-rays with you on the ceiling screen. You leave with a short written summary: what looks healthy, what to watch, and what (if anything) to do next, with prices.',
    ],
    goodFor: ['Everyone from age 13 up', 'Bleeding or tender gums', 'A fresh start after a long break', 'New patients'],
    steps: [
      ['Settle in', 'Warm towel, headphones, and a quick chat about anything that worries you.', '5 min'],
      ['3D scan and X-rays', 'A wand-sized scanner maps your teeth in about two minutes. No goopy impressions.', '10 min'],
      ['Gentle clean', 'Ultrasonic scaling, hand polishing and a floss check, at a pace you set.', '30 min'],
      ['Exam and plan', 'Your dentist walks you through the scan and writes up anything worth doing.', '15 min'],
    ],
    faq: [['Will it hurt if I have not been in years?', 'It may feel a little tender, never painful. We can numb sensitive areas and split a heavy clean into two shorter visits.'], ['How often should I come?', 'Every six months suits most people. If your gums need extra care we may suggest every three or four months for a while.']],
  },
  {
    id: 'kids', name: 'Kids’ checkup', cat: 'Preventive', cover: 'preventive', rank: 3,
    min: 95, max: 140, unit: 'per visit', minutes: 40, duration: '40 minutes', visits: '1 visit, twice a year',
    numbing: 'Not needed', recovery: 'None, plus a sticker', team: ['weiss'],
    img: '1471286174890-9c112ffca5b4', alt: 'A small boy in a red t-shirt flexing his arms and grinning',
    gallery: [['1609220136736-443140cffec6', 'A dad carrying two laughing children'], ['1643660526741-094639fbe53a', 'A blue dental chair under a colourful wall mural'], ['1607613009820-a29f7bb81c04', 'Bamboo toothbrushes in a glass jar']],
    short: 'Ceiling cartoons, a prize drawer and a dentist who never uses scary words.',
    intro: [
      'A child’s first visits shape how they feel about dentists for life, so we keep them short, playful and completely on their terms. Dr. Weiss counts teeth out loud, lets them hold the mirror, and saves the polishing for the end as a treat.',
      'Parents stay in the room. We check growth and spacing, apply fluoride varnish, and talk through brushing and snacks without a lecture. Sealants for back teeth are available from age six.',
    ],
    goodFor: ['First visit by age one', 'Children up to 12', 'Kids who are nervous', 'Siblings booked back to back'],
    steps: [
      ['Ride in the chair', 'Up, down, sunglasses on. Getting comfortable comes first.', '5 min'],
      ['Count the teeth', 'A look with the mirror and a tickle with the “tooth counter”.', '10 min'],
      ['Polish and varnish', 'A flavoured polish and a quick coat of fluoride.', '15 min'],
      ['Prize drawer', 'One prize, one tip for home, and the next date set.', '10 min'],
    ],
    faq: [['When should the first visit be?', 'By their first birthday or when the first tooth appears. Early visits are mostly about getting comfortable.'], ['Can siblings come together?', 'Yes. Book back-to-back slots and we will keep them in the same room.']],
  },
  {
    id: 'whitening', name: 'In-studio whitening', cat: 'Cosmetic', cover: 'cosmetic', rank: 4,
    min: 389, max: 489, unit: 'full treatment', minutes: 90, duration: '90 minutes', visits: '1 visit',
    numbing: 'Not needed', recovery: 'Skip coffee and red wine for 48 hours', team: ['ortiz', 'bell'],
    img: '1595152772835-219674b2a8a6', alt: 'A young man laughing with a wide, bright smile',
    gallery: [['1489424731084-a5d8b219a5bb', 'A woman with red lipstick smiling widely'], ['1629909613654-28e377c37b09', 'A treatment room with a garden view'], ['1542596594-649edbc13630', 'A woman in sunglasses laughing and making peace signs']],
    short: 'Up to eight shades brighter in one relaxed 90-minute visit.',
    intro: [
      'We protect your gums, apply a professional whitening gel in three short rounds, and finish with a desensitising coat. Most people go up four to eight shades on the shade guide in a single visit.',
      'Before we start we record your shade and check for any fillings or crowns that will not change colour, so the result looks even. A take-home tray and two syringes of top-up gel are included.',
    ],
    goodFor: ['Coffee and tea stains', 'Before a wedding or big event', 'Natural teeth without many crowns', 'Adults 18 and up'],
    steps: [
      ['Shade match', 'We record your starting shade so you can see the change.', '10 min'],
      ['Protect', 'A soft barrier covers your gums. Headphones on.', '10 min'],
      ['Three rounds of gel', 'Fifteen minutes each, with breaks between.', '55 min'],
      ['Reveal', 'Rinse, desensitise, and compare against your first shade.', '15 min'],
    ],
    faq: [['Is it sensitive?', 'Some people feel brief zings for a day. The desensitising coat and a gentle toothpaste usually take care of it.'], ['How long does it last?', 'One to three years. A short top-up with your take-home tray every few months keeps it bright.']],
  },
  {
    id: 'aligners', name: 'Clear aligners', cat: 'Orthodontics', cover: 'ortho', rank: 2,
    min: 3200, max: 5400, unit: 'full treatment', minutes: 720, duration: '6 to 14 months', visits: '6 to 10 short check-ins',
    numbing: 'Not needed', recovery: 'Mild pressure for a day with each new tray', team: ['bell'],
    img: '1609840114035-3c981b782dfe', alt: 'Hands fitting a clear aligner over teeth',
    gallery: [['1600170311833-c2cf5280ce49', 'A 3D scan of teeth on a tablet'], ['1468493858157-0da44aaf1d13', 'A clear model of teeth held in two hands'], ['1527980965255-d3b416303d12', 'A smiling young man in a scarf']],
    short: 'Nearly invisible trays, a 3D preview of your result, and monthly payments.',
    intro: [
      'Dr. Bell scans your teeth, plans every tooth movement on screen, and shows you the finished smile before you commit. You then wear a series of clear trays, switching every one to two weeks, for about 22 hours a day.',
      'Check-ins are short and spaced six to eight weeks apart. Most cases finish in six to fourteen months, and retainers are included in the price. Spread the cost at 0% over 18 months, or about $129 a month.',
    ],
    goodFor: ['Crowding and gaps', 'Teeth that moved after braces', 'Mild bite issues', 'Adults and teens'],
    steps: [
      ['Scan and preview', 'A 3D scan and a simulation of your finished smile.', 'Week 0'],
      ['Fit your first trays', 'We place small tooth-coloured grips and show you how to clip in.', 'Week 2'],
      ['Wear and switch', 'A new tray every one to two weeks, checked every couple of months.', 'Months 1–12'],
      ['Refine and retain', 'Fine-tuning trays if needed, then retainers to keep it.', 'Final month'],
    ],
    faq: [['Can I eat with them in?', 'Take them out to eat and drink anything but water, then brush and pop them back in.'], ['Does insurance help?', 'Many plans include a lifetime orthodontic benefit of $1,000 to $1,500. Our estimator shows the effect.']],
  },
  {
    id: 'fillings', name: 'Tooth-coloured fillings', cat: 'Restorative', cover: 'basic', rank: 6, perTooth: true,
    min: 160, max: 320, unit: 'per tooth', minutes: 45, duration: '30 to 60 minutes', visits: '1 visit',
    numbing: 'Local anaesthetic, with a numbing gel first', recovery: 'Eat once the numbness wears off', team: ['ortiz', 'siddiqui'],
    img: '1606811971618-4486d14f3f99', alt: 'A dental mirror and probe checking a patient’s lower teeth',
    gallery: [['1588776814546-1ffcf47267a5', 'A dentist reviewing X-rays on a light box'], ['1598256989800-fe5f95da9787', 'A treatment room with an orange chair'], ['1629909615184-74f495363b67', 'A bright treatment room with a mint dental chair']],
    short: 'Small cavities fixed in one visit with resin matched to your tooth.',
    intro: [
      'We remove the decay, shape the tooth and bond a composite resin in thin layers, each one set with a blue light. The shade is matched to your tooth, so nobody else will know it is there.',
      'Caught early, most cavities need a single small filling and around half an hour. We use a numbing gel before any injection, and the injection itself is given slowly enough that most people barely feel it.',
    ],
    goodFor: ['Small to medium cavities', 'Chipped edges', 'Replacing old silver fillings', 'Sensitive spots near the gumline'],
    steps: [
      ['Numb gently', 'Gel first, then a slow injection. We wait until you are fully numb.', '10 min'],
      ['Clean out decay', 'Only the damaged part of the tooth is removed.', '10 min'],
      ['Layer and set', 'Thin layers of resin, each hardened with a light.', '15 min'],
      ['Shape and polish', 'We check your bite and polish it smooth.', '10 min'],
    ],
    faq: [['How long do they last?', 'Seven to ten years on average, often longer with good care.'], ['Should I replace my old silver fillings?', 'Only if they are cracked or leaking. We will show you on the scan.']],
  },
  {
    id: 'rootcanal', name: 'Gentle root canal', cat: 'Restorative', cover: 'basic', rank: 8, perTooth: true,
    min: 850, max: 1300, unit: 'per tooth', minutes: 90, duration: '60 to 90 minutes', visits: '1 or 2 visits',
    numbing: 'Local anaesthetic, sedation available', recovery: 'Tender for 2 to 3 days', team: ['siddiqui'],
    img: '1588776814546-1ffcf47267a5', alt: 'A dentist holding up X-ray images to a light box',
    gallery: [['1606811971618-4486d14f3f99', 'A dental mirror checking a patient’s teeth'], ['1616391182219-e080b4d1043a', 'A treatment room with a red chair and city windows'], ['1606265752439-1f18756aa5fc', 'A dentist in a mask holding instruments']],
    short: 'Saves an infected tooth and stops the throbbing, usually in one visit.',
    intro: [
      'When the nerve inside a tooth is inflamed or infected, a root canal removes it, cleans the canals and seals them. It is the treatment that ends the toothache, not the cause of it.',
      'Dr. Siddiqui works with a microscope and rotary files, which makes most root canals a single, quiet visit. Afterwards the tooth usually needs a crown to protect it; we can often mill that the same day.',
    ],
    goodFor: ['Lingering pain with hot or cold', 'A swollen gum near one tooth', 'A dark or dying tooth', 'Deep cavities close to the nerve'],
    steps: [
      ['Numb and isolate', 'Full numbing and a soft rubber shield around the tooth.', '15 min'],
      ['Clean the canals', 'The nerve is removed and canals are shaped and rinsed.', '40 min'],
      ['Seal', 'Canals are filled and sealed to keep bacteria out.', '20 min'],
      ['Protect', 'A temporary filling now, or a same-day crown.', '15 min'],
    ],
    faq: [['Is it painful?', 'It feels like a long filling. The pain you had before is what it fixes.'], ['Could I just remove the tooth?', 'You could, but replacing it later costs more. We will lay out both options honestly.']],
  },
  {
    id: 'crown', name: 'Same-day ceramic crown', cat: 'Restorative', cover: 'major', rank: 5, perTooth: true,
    min: 1150, max: 1450, unit: 'per tooth', minutes: 150, duration: 'About 2½ hours', visits: '1 visit',
    numbing: 'Local anaesthetic', recovery: 'Chew carefully for the evening', team: ['siddiqui', 'ortiz'],
    img: '1600170311833-c2cf5280ce49', alt: 'A gloved hand pointing at a 3D tooth scan on a tablet',
    gallery: [['1468493858157-0da44aaf1d13', 'A clear dental model held in two hands'], ['1609207825181-52d3214556dd', 'A dentist working in a light treatment room'], ['1629909613654-28e377c37b09', 'A treatment room with a garden view']],
    short: 'Designed on screen and milled in the studio while you relax with a coffee.',
    intro: [
      'Instead of a temporary crown and a second visit, we scan the prepared tooth, design the crown on screen with you, and mill it from a block of ceramic in our in-studio mill.',
      'While it mills (about 15 minutes) you can read, nap or watch the machine work. We then glaze and fire it, check the fit and bite, and bond it in place. One visit, one numbing.',
    ],
    goodFor: ['Cracked or broken teeth', 'Large old fillings', 'After a root canal', 'People who cannot take two days off'],
    steps: [
      ['Prepare the tooth', 'Numbing, then shaping the tooth to hold the crown.', '40 min'],
      ['Scan and design', 'A 3D scan, and a crown designed on screen with you watching.', '20 min'],
      ['Mill and fire', 'The mill carves it from ceramic, then it is glazed in the oven.', '45 min'],
      ['Fit and bond', 'Fit check, bite check, bonded in place.', '30 min'],
    ],
    faq: [['Are same-day crowns as strong?', 'Yes. They are milled from the same high-strength ceramic used by dental labs.'], ['Will it match my other teeth?', 'We shade-match and hand-stain the crown before firing.']],
  },
  {
    id: 'implant', name: 'Dental implant', cat: 'Restorative', cover: 'major', rank: 7, perTooth: true,
    min: 3900, max: 4800, unit: 'per tooth', minutes: 4320, duration: '3 to 6 months start to finish', visits: '3 to 4 visits',
    numbing: 'Local anaesthetic, sedation available', recovery: 'Soft food for 3 to 5 days after placement', team: ['siddiqui'],
    img: '1468493858157-0da44aaf1d13', alt: 'Two hands holding a clear model of a set of teeth',
    gallery: [['1588776814546-1ffcf47267a5', 'A dentist reviewing X-rays'], ['1600170311833-c2cf5280ce49', 'A 3D tooth scan on a tablet'], ['1588776814546-daab30f310ce', 'A dental team working with a patient']],
    short: 'A permanent replacement tooth, planned in 3D, with a free first consult.',
    intro: [
      'An implant is a small titanium post placed in the jaw where a tooth is missing. Over a few months bone grows around it, and then a crown is fixed on top. It looks, feels and chews like your own tooth.',
      'Dr. Siddiqui plans the position in 3D before anything happens, and uses a printed guide so placement is quick and precise. The first consultation, with scan and written plan, is free.',
    ],
    goodFor: ['A single missing tooth', 'A failing tooth that cannot be saved', 'Loose partial dentures', 'People who want a fixed solution'],
    steps: [
      ['Free consult and 3D plan', 'Scan, bone check, and a written plan with prices.', 'Week 0'],
      ['Place the implant', 'A guided, numbed procedure of about an hour.', 'Week 2'],
      ['Let it settle', 'Bone fuses to the implant while you wear a temporary tooth.', '3–5 months'],
      ['Fit the crown', 'A custom crown is fixed in place.', 'Final visit'],
    ],
    faq: [['Am I too old for an implant?', 'Age is rarely the issue; bone and general health matter more. The free consult will tell us.'], ['How long do implants last?', 'With good care, decades. The crown on top may need replacing after 15 years or so.']],
  },
  {
    id: 'veneers', name: 'Porcelain veneers', cat: 'Cosmetic', cover: 'cosmetic', rank: 9, perTooth: true,
    min: 1100, max: 1600, unit: 'per tooth', minutes: 120, duration: '2 visits, 2 hours each', visits: '2 visits',
    numbing: 'Local anaesthetic', recovery: 'None after the final fit', team: ['ortiz'],
    img: '1542596594-649edbc13630', alt: 'A woman in sunglasses laughing and making peace signs',
    gallery: [['1489424731084-a5d8b219a5bb', 'A woman with red lipstick smiling widely'], ['1600170311833-c2cf5280ce49', 'A 3D scan on a tablet'], ['1629909615184-74f495363b67', 'A bright treatment room']],
    short: 'Thin porcelain shells that change shape and shade, previewed before you commit.',
    intro: [
      'Veneers are thin shells of porcelain bonded to the front of your teeth. They can close small gaps, even out worn or chipped edges and set a new shade that will not stain.',
      'We start with a “test drive”: a temporary resin mock-up placed directly over your teeth, so you can see and feel the new smile before any tooth is touched. Most people choose between four and eight veneers.',
    ],
    goodFor: ['Chipped or worn front teeth', 'Small gaps', 'Stains whitening cannot shift', 'Uneven edges'],
    steps: [
      ['Design and test drive', 'Photos, a scan and a mock-up you can try on.', 'Visit 1'],
      ['Gentle prep', 'A very thin layer of enamel is polished away and scanned.', 'Visit 1'],
      ['Lab crafting', 'A ceramist hand-layers each veneer.', '10 days'],
      ['Bond and polish', 'Each veneer is checked, bonded and polished.', 'Visit 2'],
    ],
    faq: [['Will they look fake?', 'Not when they are designed to your face. That is why we do the mock-up first.'], ['How long do they last?', 'Ten to fifteen years is typical.']],
  },
  {
    id: 'nightguard', name: 'Custom night guard', cat: 'Restorative', cover: 'major', rank: 10,
    min: 420, max: 560, unit: 'per guard', minutes: 30, duration: '2 short visits', visits: '2 visits, 20 to 30 minutes',
    numbing: 'Not needed', recovery: 'None', team: ['ortiz', 'bell'],
    img: '1606265752439-1f18756aa5fc', alt: 'A dentist in a mask holding two instruments',
    gallery: [['1600170311833-c2cf5280ce49', 'A 3D scan on a tablet'], ['1584515933487-779824d29309', 'Two hands clasped tightly together'], ['1598256989800-fe5f95da9787', 'A treatment room with an orange chair']],
    short: 'A thin, comfortable guard that protects teeth from night-time grinding.',
    intro: [
      'If you wake with a sore jaw, headaches or flattened teeth, you may be grinding at night. A custom guard spreads the force and protects enamel, crowns and fillings while you sleep.',
      'We scan your teeth and print a guard that is thinner and more comfortable than anything from a pharmacy. A follow-up visit fine-tunes the bite.',
    ],
    goodFor: ['Morning jaw pain or headaches', 'Worn or chipped edges', 'Protecting new crowns or veneers', 'Clenching under stress'],
    steps: [
      ['Scan', 'A two-minute 3D scan of both jaws.', 'Visit 1'],
      ['Print and finish', 'The guard is printed and hand-polished.', '1 week'],
      ['Fit and adjust', 'We fine-tune the bite until it feels right.', 'Visit 2'],
    ],
    faq: [['Will I be able to sleep with it?', 'Most people stop noticing it within a week.'], ['Does insurance cover it?', 'Some plans cover it as a major service at around 50%.']],
  },
  {
    id: 'emergency', name: 'Same-day emergency visit', cat: 'Urgent care', cover: 'basic', rank: 11,
    min: 95, max: 180, unit: 'exam and first aid', minutes: 45, duration: '30 to 60 minutes', visits: 'Same day',
    numbing: 'As needed', recovery: 'Depends on the treatment', team: ['ortiz', 'siddiqui', 'bell', 'weiss'],
    img: '1588776813677-77aaf5595b83', alt: 'A dentist wearing magnifying loupes and a mask',
    gallery: [['1588776814546-1ffcf47267a5', 'A dentist reviewing X-rays'], ['1609207825181-52d3214556dd', 'A dentist working in a light treatment room'], ['1616391182219-e080b4d1043a', 'A treatment room with city windows']],
    short: 'Toothache, a chipped tooth or a lost crown: call before 2 pm, seen the same day.',
    intro: [
      'Call before 2 pm, Monday to Saturday, and we will see you the same day. We find the cause, get you out of pain, and fix what can be fixed on the spot, often including a same-day crown.',
      'If you are an existing patient, emergency visits are never billed extra. If a tooth has been knocked out, keep it in milk and come straight in.',
    ],
    goodFor: ['Toothache or swelling', 'A chipped or broken tooth', 'A lost filling or crown', 'A knocked-out tooth'],
    steps: [
      ['Call us', 'Tell Rosa what happened; we hold the next free chair.', 'Before 2 pm'],
      ['Find the cause', 'A focused exam and X-ray of the sore area.', '15 min'],
      ['Out of pain', 'Numbing and first treatment, right away.', '20–40 min'],
      ['Next steps', 'A clear plan for anything that needs a follow-up.', '5 min'],
    ],
    faq: [['What if it happens on Sunday?', 'Call our main number. The message gives you the on-call dentist’s line.'], ['I am not a patient yet. Can I still come?', 'Yes. Emergency visits are open to everyone.']],
  },
];

export const dentists = [
  {
    id: 'ortiz', name: 'Dr. Lena Ortiz', role: 'Founder, general and cosmetic dentistry', img: '1594824476967-48c8b964273f',
    alt: 'Dr. Lena Ortiz in teal scrubs, arms folded, smiling', langs: ['English', 'Spanish'], since: 2012, days: [1, 2, 3, 4, 6],
    bio: 'Lena opened BrightSmile in 2012 after a decade in hospital dentistry, with a simple brief to the architect: make it feel like nobody is in a hurry. She is known for the gentlest numbing shot in Maple Hill and for drawing diagrams on the back of appointment cards.',
    edu: 'DMD, Oregon Health & Science University. Fellow, Academy of General Dentistry.', loves: 'Trail running, sourdough, very bad puns.',
  },
  {
    id: 'bell', name: 'Dr. Marcus Bell', role: 'Orthodontics and clear aligners', img: '1622253692010-333f2da6031d',
    alt: 'Dr. Marcus Bell in blue scrubs with a stethoscope', langs: ['English', 'French'], since: 2015, days: [1, 2, 4, 5],
    bio: 'Marcus has planned more than 2,000 aligner cases, including his own at 34. He likes to show patients the finished smile on screen before anyone commits, and he answers aligner questions by text in the evenings.',
    edu: 'DDS, University of Washington. Certificate in Orthodontics, McGill University.', loves: 'Cycling, film photography, Montreal bagels.',
  },
  {
    id: 'weiss', name: 'Dr. Hannah Weiss', role: 'Pediatric dentistry', img: '1559839734-2b71ea197ec2',
    alt: 'Dr. Hannah Weiss in a white coat, standing outdoors', langs: ['English', 'German'], since: 2017, days: [2, 3, 4, 5, 6],
    bio: 'Hannah keeps the prize drawer stocked and the vocabulary friendly. Before dentistry she taught primary school for three years, which explains the counting songs. She sees children from their first tooth to age twelve.',
    edu: 'DMD, Tufts University. Board-certified pediatric dentist.', loves: 'Picture books, gardening, her two very loud children.',
  },
  {
    id: 'siddiqui', name: 'Dr. Omar Siddiqui', role: 'Implants, crowns and root canals', img: '1612349317150-e413f6a5b16d',
    alt: 'Dr. Omar Siddiqui in a white coat with a stethoscope', langs: ['English', 'Urdu'], since: 2016, days: [1, 3, 4, 5],
    bio: 'Omar is board-certified in implant dentistry and runs the studio’s in-house crown mill. He has a soft spot for nervous patients and will happily stop every thirty seconds if that is what it takes.',
    edu: 'DDS, University of Michigan. Diplomate, American Board of Oral Implantology.', loves: 'Cricket, slow-cooked biryani, woodworking.',
  },
];

export const reviews = [
  { name: 'Clara M.', ctx: 'Clear aligners, finished 2025', img: '1494790108377-be9c29b29330', text: 'I avoided the dentist for nine years. Dr. Ortiz never once made me feel judged, and eleven months of aligners later I can’t stop smiling in photos.' },
  { name: 'Daniel K.', ctx: 'Emergency crown, a Saturday', img: '1507003211169-0a1dd7228f2d', text: 'Cracked a molar on a Saturday morning and was in the chair by noon. Crown designed, milled and fitted the same day.' },
  { name: 'Priya N.', ctx: 'Family patient since 2019', img: '1438761681033-6461ffad8d80', text: 'Both my kids think going to the dentist is a treat now. Dr. Weiss is endlessly patient with them, and with me.' },
  { name: 'Tom R.', ctx: 'Implant, 2024', img: '1527980965255-d3b416303d12', text: 'Omar showed me the plan in 3D before we started and the price never moved. Honestly forgot which tooth was the implant.' },
  { name: 'Aisha B.', ctx: 'Whitening before her wedding', img: '1531123897727-8f129e1688ce', text: 'Six shades lighter in one afternoon, and the zings were gone by the next morning. The photos speak for themselves.' },
];

export const insurers = [
  { id: 'meridian', name: 'Meridian Dental PPO', pct: { preventive: 100, basic: 80, major: 50, ortho: 50, cosmetic: 0 }, max: 1500, ded: 50, orthoMax: 1500 },
  { id: 'harborline', name: 'Harborline PPO', pct: { preventive: 100, basic: 80, major: 50, ortho: 0, cosmetic: 0 }, max: 2000, ded: 50, orthoMax: 0 },
  { id: 'clearpath', name: 'Clearpath Dental', pct: { preventive: 100, basic: 70, major: 50, ortho: 50, cosmetic: 0 }, max: 1250, ded: 75, orthoMax: 1000 },
  { id: 'summit', name: 'Summit Mutual', pct: { preventive: 100, basic: 80, major: 60, ortho: 50, cosmetic: 0 }, max: 2500, ded: 50, orthoMax: 1500 },
  { id: 'northgate', name: 'Northgate Health', pct: { preventive: 90, basic: 70, major: 40, ortho: 0, cosmetic: 0 }, max: 1000, ded: 100, orthoMax: 0 },
  { id: 'evercare', name: 'Evercare Plus', pct: { preventive: 100, basic: 80, major: 50, ortho: 50, cosmetic: 0 }, max: 1750, ded: 50, orthoMax: 1200 },
];

export const faqs = [
  ['Do you see patients who are nervous about the dentist?', 'All the time. Tell us when you book and we will schedule extra time, walk you through each step before it happens, and agree on a hand signal for “pause”. Sedation is available too.'],
  ['How soon can I get an appointment?', 'Most new patients are seen within the week. Emergencies called in before 2 pm are seen the same day, Monday to Saturday.'],
  ['Do you offer payment plans?', 'Yes. Treatments over $500 can be split into 0% monthly payments for up to 18 months, with no credit check for existing patients.'],
  ['Is there parking?', 'Free parking behind the building, plus two EV chargers. We are also a four-minute walk from the Maple Hill light-rail stop.'],
];

export const timeline = [
  [2012, 'Lena opens a two-chair studio on Linden Avenue with one hygienist and a borrowed espresso machine.'],
  [2015, 'Marcus joins and clear aligners arrive. The waiting room gets its first plant wall.'],
  [2017, 'Hannah opens the kids’ room: ceiling cartoons, a prize drawer and smaller chairs.'],
  [2018, 'Goodbye goopy impressions. Every room gets a 3D intraoral scanner.'],
  [2021, 'Omar installs the in-house mill, and same-day crowns become routine.'],
  [2024, 'Saturday hours and same-day emergencies for everyone, not just patients.'],
  [2026, 'Fourteen years, about 18,400 patients and still one rule: nobody rushes you.'],
];

/* ---------- booking helpers ---------- */
export const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fmtTime = (m) => { const h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'pm' : 'am'; return `${((h + 11) % 12) + 1}:${pad(mm)} ${ap}`; };
export const fmtMoney = (n) => '$' + Math.round(n).toLocaleString('en-US');

function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; }

// Slots for one day, in minutes from midnight. Each slot: { m, free, who }
export function slotsFor(date, dentistId) {
  const hrs = studio.hours[date.getDay()];
  if (!hrs) return [];
  const pool = dentistId && dentistId !== 'any' ? dentists.filter((d) => d.id === dentistId) : dentists;
  const working = pool.filter((d) => d.days.includes(date.getDay()));
  if (!working.length) return [];
  const now = new Date();
  const out = [];
  for (let m = hrs[0] * 60; m <= hrs[1] * 60 - 60; m += 45) {
    const isPast = iso(date) === iso(now) && m <= now.getHours() * 60 + now.getMinutes() + 60;
    const freeWho = working.find((d) => hash(iso(date) + d.id + m) > 0.42);
    out.push({ m, free: !isPast && !!freeWho, who: freeWho ? freeWho.id : null });
  }
  return out;
}

export function nextDays(n, from = new Date()) {
  const out = []; const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  while (out.length < n) { out.push(new Date(d)); d.setDate(d.getDate() + 1); }
  return out;
}

export const byId = (list, id) => list.find((x) => x.id === id);
