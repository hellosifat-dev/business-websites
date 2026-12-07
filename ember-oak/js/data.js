// Ember & Oak content. Everything rendered on the site comes from here.
// Photos are Unsplash photo ids; use img(id, width) to build a URL.

export const img = (id, w = 1000, h) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=75`;

export const srcset = (id, widths = [480, 800, 1200, 1600]) =>
  widths.map((w) => `${img(id, w)} ${w}w`).join(', ');

export const DIETS = {
  v: { label: 'Vegetarian', short: 'V' },
  vg: { label: 'Vegan', short: 'VG' },
  gf: { label: 'Gluten-free', short: 'GF' },
  df: { label: 'Dairy-free', short: 'DF' },
  nf: { label: 'Nut-free', short: 'NF' },
};

export const COURSES = {
  small: { label: 'Small plates', note: 'to start' },
  fire: { label: 'From the fire', note: 'large plates' },
  sides: { label: 'Sides', note: 'for the table' },
  sweet: { label: 'To finish', note: 'sweet and cheese' },
  drinks: { label: 'Drinks', note: 'from the bar' },
};

export const WOODS = {
  oak: {
    name: 'Oak',
    colour: '#C9873F',
    burn: 'Long, steady, very hot',
    flavour: 'Clean smoke that lets beef taste of beef',
    use: 'Our base fire. It burns from 7am to close and does the heavy lifting under the grill.',
    stats: { heat: 0.95, smoke: 0.55, sweet: 0.2, burn: 0.95, aroma: 0.45 },
  },
  cherry: {
    name: 'Cherry',
    colour: '#B4473A',
    burn: 'Medium heat, slow',
    flavour: 'Rounded and fruity, turns pork a deep mahogany',
    use: 'The smoke box, where the ribs spend twelve hours, and the glaze for the bar syrups.',
    stats: { heat: 0.6, smoke: 0.8, sweet: 0.7, burn: 0.7, aroma: 0.85 },
  },
  apple: {
    name: 'Apple',
    colour: '#D9B45A',
    burn: 'Gentle, fast to settle',
    flavour: 'Light and sweet, a whisper of orchard',
    use: 'Thrown on at the end for fish, chicken and the pork chop, and for smoking butter and salt.',
    stats: { heat: 0.45, smoke: 0.5, sweet: 0.9, burn: 0.5, aroma: 0.7 },
  },
};

export const FARMS = {
  hollow: { name: 'Hollow Pine Ranch', what: 'Grass-fed beef', miles: 62, x: 640, y: 150, since: 2019 },
  fir: { name: 'Little Fir Farm', what: 'Pork, chicken and eggs', miles: 38, x: 300, y: 370, since: 2019 },
  mill: { name: 'Cascadia Mill', what: 'Heritage wheat and rye', miles: 84, x: 600, y: 470, since: 2020 },
  salt: { name: 'Salt Rock Oyster Co.', what: 'Oysters and shellfish', miles: 71, x: 80, y: 200, since: 2021 },
};

export const DISHES = [
  // ---------- small plates ----------
  {
    id: 'ember-sourdough', course: 'small', name: 'Ember sourdough', price: 9,
    short: 'Cultured butter, smoked salt.',
    long: 'The first thing to go in each morning. A three-day sourdough made with Cascadia Mill rye, baked on the hearth floor while the fire is at its hottest so the crust blisters and almost blackens at the edges. We serve it warm with butter we culture ourselves and salt smoked over apple wood.',
    diet: ['v', 'nf'], allergens: ['Gluten', 'Dairy'],
    wood: 'oak', method: 'Baked on the hearth floor', heat: 480, minutes: 45, serves: 'Two to share', farm: 'mill',
    img: '1586444248902-2f64eddc13df', gallery: ['1517686469429-8bdb88b9f907', '1549931319-a545dcf3bc73'],
    steps: ['Fed for three days and shaped at 5am', 'Baked straight on the bricks at 480°C', 'Rested on the rack for an hour before service'],
    pairing: 'skin-white', tag: 'Every table orders one',
  },
  {
    id: 'charred-little-gem', course: 'small', name: 'Charred little gem', price: 14,
    short: 'Hazelnut romesco, aged sheep’s cheese.',
    long: 'Halved little gem lettuces pressed face-down onto the hottest part of the grill for forty seconds, so the outside wilts and blackens while the hearts stay crisp. Finished with a romesco of fire-roasted peppers and hazelnuts, and shaved sheep’s cheese aged for eight months.',
    diet: ['v', 'gf'], allergens: ['Nuts', 'Dairy'],
    wood: 'oak', method: 'Seared over open flame', heat: 620, minutes: 1, serves: 'One or two',
    img: '1540189549336-e6e99c3679fe', gallery: ['1547496502-affa22d38842'],
    steps: ['Peppers blistered in the embers for the romesco', 'Lettuce pressed onto the grill for forty seconds', 'Dressed at the pass and finished with cheese'],
    pairing: 'orchard-spritz',
  },
  {
    id: 'seared-beef', course: 'small', name: 'Ember-seared beef', price: 19,
    short: 'Smoked egg yolk, rye crisps, pickled shallot.',
    long: 'Hollow Pine bavette seared over roaring oak for a minute a side, then chilled and sliced thin. It sits under a yolk we cure and cold-smoke for two days, with crisp rye from yesterday’s loaves and shallots pickled in cider vinegar.',
    diet: ['df', 'nf'], allergens: ['Egg', 'Gluten'],
    wood: 'oak', method: 'Seared, chilled and sliced', heat: 650, minutes: 2, serves: 'One or two', farm: 'hollow',
    img: '1529694157872-4e0c0f3b238b', gallery: ['1607623814075-e51df1bdc82f'],
    steps: ['Bavette seared a minute a side', 'Chilled for two hours and sliced to order', 'Finished with the smoked yolk at the table'],
    pairing: 'pinot-noir',
  },
  {
    id: 'grilled-oysters', course: 'small', name: 'Grilled oysters', price: 21,
    short: 'Six, with burnt-lemon butter.',
    long: 'Six Salt Rock oysters set straight onto the coals until the shells pop open in their own steam. We spoon over butter mixed with lemons charred to a deep brown, which gives it a bittersweet edge that cuts through the brine.',
    diet: ['gf', 'nf'], allergens: ['Shellfish', 'Dairy'],
    wood: 'apple', method: 'Steamed open on the coals', heat: 380, minutes: 4, serves: 'One or two', farm: 'salt',
    img: '1615141982883-c7ad0e69fd62',
    steps: ['Shucked oysters arrive each Tuesday and Friday', 'Set on the coals until the shells pop', 'Butter spooned over as they leave the fire'],
    pairing: 'skin-white',
  },
  {
    id: 'octopus-prawns', course: 'small', name: 'Octopus & red prawns', price: 24,
    short: 'Paprika oil, charred lemon, ember potatoes.',
    long: 'Octopus braised slowly in its own juices, then crisped on the grill with whole red prawns. Served on a board with smoked paprika oil, lemons charred cut-side down and a handful of potatoes that spent the afternoon in the embers.',
    diet: ['gf', 'df', 'nf'], allergens: ['Shellfish', 'Molluscs'],
    wood: 'oak', method: 'Braised, then grilled', heat: 560, minutes: 6, serves: 'Two to share',
    img: '1606850780554-b55ea4dd0b70',
    steps: ['Octopus braised for ninety minutes', 'Grilled with the prawns over high flame', 'Dressed with paprika oil on the board'],
    pairing: 'ash-ember', tag: 'Sharing',
  },
  {
    id: 'hearth-flatbread', course: 'small', name: 'Hearth flatbread', price: 13,
    short: 'Whipped feta, grilled halloumi, za’atar.',
    long: 'A thin flatbread slapped onto the hearth wall and pulled off two minutes later, puffed and spotted. Topped with whipped feta, slabs of halloumi grilled until squeaky, and za’atar we blend with sumac and toasted sesame.',
    diet: ['v', 'nf'], allergens: ['Gluten', 'Dairy', 'Sesame'],
    wood: 'oak', method: 'Baked on the hearth wall', heat: 480, minutes: 2, serves: 'Two to share', farm: 'mill',
    img: '1476224203421-9ac39bcb3327',
    steps: ['Dough rolled thin to order', 'Baked against the bricks for two minutes', 'Halloumi grilled alongside and laid on top'],
    pairing: 'orchard-spritz',
  },
  {
    id: 'chilli-prawns', course: 'small', name: 'Chilli-butter prawns', price: 22,
    short: 'Cast-iron, garlic, Calabrian chilli.',
    long: 'Prawns tipped into a cast-iron pan that has been sitting in the fire since lunch, so they cook in seconds. Garlic, Calabrian chilli and a knob of butter go in at the last moment, with grilled bread for the juices.',
    diet: ['gf', 'nf'], allergens: ['Shellfish', 'Dairy'],
    wood: 'oak', method: 'Cast iron in the fire', heat: 520, minutes: 3, serves: 'One or two',
    img: '1625943553852-781c6dd46faa',
    steps: ['Pan heated in the fire for hours', 'Prawns in, thirty seconds a side', 'Butter and chilli in as it leaves the hearth'],
    pairing: 'ash-ember',
  },

  // ---------- from the fire ----------
  {
    id: 'tomahawk', course: 'fire', name: 'Dry-aged tomahawk', price: 118,
    short: '1.2 kg, bone marrow butter, ember-roasted shallots.',
    long: 'Our signature. A whole rib from Hollow Pine, aged forty-five days in the cabinet by the bar until the outside turns to a dark crust and the flavour concentrates. It cooks over oak, is turned every two minutes, rests for as long as it cooked, and arrives carved on the bone with marrow butter and shallots roasted in their skins in the coals.',
    diet: ['gf', 'nf'], allergens: ['Dairy'],
    wood: 'oak', method: 'Grilled over roaring flame', heat: 650, minutes: 40, serves: 'Two or three', farm: 'hollow',
    img: '1615937657715-bc7b4b7962c1', gallery: ['1558030137-a56c1b004fa3', '1588168333986-5078d3ae3976', '1529692236671-f1f6cf9683ba'],
    steps: ['Aged forty-five days in our salt cabinet', 'Grilled over oak, turned every two minutes', 'Rested for twenty minutes on the board', 'Carved on the bone at the pass'],
    pairing: 'hearth-old-fashioned', tag: 'For two or three', signature: true,
  },
  {
    id: 'cherrywood-ribs', course: 'fire', name: 'Cherrywood ribs', price: 38,
    short: 'Twelve hours in the smoke box, sorghum glaze, pickled chilli.',
    long: 'Little Fir pork ribs rubbed the night before and slid into the smoke box at dawn, where cherry wood smoulders at a little over a hundred degrees for twelve hours. They finish over the open grill with a sorghum and cider glaze, which catches and caramelises at the edges.',
    diet: ['gf', 'df', 'nf'], allergens: [],
    wood: 'cherry', method: 'Smoked low, finished on the grill', heat: 115, minutes: 720, serves: 'One hungry person or two', farm: 'fir',
    img: '1529193591184-b1d58069ecdd', gallery: ['1544025162-d76694265947'],
    steps: ['Rubbed with salt, pepper and brown sugar overnight', 'Into the cherry smoke box at 6am', 'Glazed and charred over the grill to order'],
    pairing: 'bramble-smoke', tag: 'Twelve hours', signature: true,
  },
  {
    id: 'hanger-fries', course: 'fire', name: 'Hanger & dripping fries', price: 34,
    short: 'Grass-fed hanger, chimichurri, fries cooked in beef fat.',
    long: 'The butcher’s cut. Hanger from Hollow Pine, grilled hard and fast so the outside chars while the middle stays rosy, sliced against the grain and spooned with a sharp chimichurri. The fries are cooked three times, the last time in fat rendered from our dry-aged trim.',
    diet: ['gf', 'df', 'nf'], allergens: [],
    wood: 'oak', method: 'Grilled hard and fast', heat: 650, minutes: 10, serves: 'One', farm: 'hollow',
    img: '1600891964092-4316c288032e',
    steps: ['Fries blanched, cooled, fried and fried again', 'Hanger grilled for four minutes a side', 'Sliced against the grain and dressed'],
    pairing: 'pinot-noir', tag: 'Chef’s pick', signature: true,
  },
  {
    id: 'fire-board', course: 'fire', name: 'The fire board', price: 56,
    short: 'Lamb, chicken thigh and chorizo skewers, ember potatoes, toum.',
    long: 'Built for the middle of the table. Skewers of spiced lamb shoulder, chicken thigh marinated in yoghurt and lemon, and our own chorizo, all grilled together and piled on a board with potatoes from the embers, pickles and a garlic toum that is impossible to stop eating.',
    diet: ['gf', 'nf'], allergens: ['Dairy'],
    wood: 'oak', method: 'Skewered over open flame', heat: 600, minutes: 14, serves: 'Two to share', farm: 'fir',
    img: '1555939594-58d7cb561ad1', gallery: ['1603360946369-dc9bb6258143'],
    steps: ['Meats marinated for twenty-four hours', 'Skewered and grilled together', 'Piled on the board with potatoes and toum'],
    pairing: 'ash-ember', tag: 'Sharing', signature: true,
  },
  {
    id: 'sea-bream', course: 'fire', name: 'Whole sea bream', price: 42,
    short: 'Salsa verde, blistered tomatoes.',
    long: 'A whole bream, scored and clamped in a fish cage, cooked over gentle apple-wood heat so the skin crisps without the flesh drying out. Served whole with a loose salsa verde and cherry tomatoes blistered in the pan alongside.',
    diet: ['gf', 'df', 'nf'], allergens: ['Fish'],
    wood: 'apple', method: 'Caged over gentle heat', heat: 340, minutes: 18, serves: 'One',
    img: '1611599537845-1c7aca0091c0',
    steps: ['Scored and salted an hour before cooking', 'Clamped in the cage over apple wood', 'Turned once, served whole'],
    pairing: 'skin-white',
  },
  {
    id: 'half-chicken', course: 'fire', name: 'Half chicken', price: 32,
    short: 'Brined 24 hours, piri piri, charred lemon.',
    long: 'Little Fir chickens brined for a full day, flattened and cooked skin-side down over embers that have settled to a steady glow. Basted as it goes with a piri piri we make with grilled bird’s-eye chillies, and served with a whole lemon charred until it collapses.',
    diet: ['gf', 'df', 'nf'], allergens: [],
    wood: 'apple', method: 'Spatchcocked over embers', heat: 360, minutes: 35, serves: 'One', farm: 'fir',
    img: '1598103442097-8b74394b95c6',
    steps: ['Brined for twenty-four hours', 'Cooked skin-down over settled embers', 'Basted with piri piri in the last ten minutes'],
    pairing: 'orchard-spritz',
  },
  {
    id: 'pork-chop', course: 'fire', name: 'Apple-wood pork chop', price: 36,
    short: 'Double-cut, roasted apples, mustard jus.',
    long: 'A thick double-cut chop from Little Fir, cooked slowly at the cool end of the grill over apple wood, then moved over the flames to render and crisp the fat cap. It comes with apples roasted in the coals and a jus sharpened with grain mustard.',
    diet: ['gf', 'nf'], allergens: ['Mustard', 'Dairy'],
    wood: 'apple', method: 'Slow, then seared', heat: 420, minutes: 28, serves: 'One', farm: 'fir',
    img: '1432139555190-58524dae6a55',
    steps: ['Brined overnight in cider', 'Cooked low at the cool end', 'Fat cap crisped over the flames'],
    pairing: 'pinot-noir',
  },
  {
    id: 'coal-vegetables', course: 'fire', name: 'Coal-roasted vegetables', price: 26,
    short: 'Buried in the embers, green tahini, crispy chickpeas.',
    long: 'Whatever the farms send that week, buried straight in the embers until the skins blacken and the insides turn sweet and soft. Peeled at the pass and dressed with a green tahini, crisp chickpeas and herbs. The dish that converts the carnivores.',
    diet: ['v', 'vg', 'gf', 'df', 'nf'], allergens: ['Sesame'],
    wood: 'oak', method: 'Buried in the embers', heat: 300, minutes: 90, serves: 'One',
    img: '1547496502-affa22d38842', gallery: ['1484980972926-edee96e0960d'],
    steps: ['Vegetables buried in the coals at 11am', 'Lifted, peeled and torn', 'Dressed with tahini and chickpeas'],
    pairing: 'orchard-spritz', signature: true,
  },
  {
    id: 'cedar-salmon', course: 'fire', name: 'Cedar-plank salmon', price: 36,
    short: 'Smoked butter, grilled greens.',
    long: 'Wild salmon laid on a soaked cedar plank and set over the embers, where the plank smoulders and perfumes the fish as it cooks. Glazed with butter we smoke over apple wood, and served with greens charred just long enough to wilt.',
    diet: ['gf', 'nf'], allergens: ['Fish', 'Dairy'],
    wood: 'apple', method: 'On a smouldering plank', heat: 320, minutes: 16, serves: 'One',
    img: '1519708227418-c8fd9a32b7a2',
    steps: ['Plank soaked for an hour', 'Set over the embers with a lid', 'Glazed with smoked butter to finish'],
    pairing: 'skin-white',
  },
  {
    id: 'sirloin', course: 'fire', name: 'Dry-aged sirloin', price: 52,
    short: '300 g, ember shallots, peppercorn sauce.',
    long: 'The tomahawk’s smaller sibling for when you don’t want to share. Thirty-day sirloin, grilled over oak and rested properly, with shallots roasted in the coals and a peppercorn sauce built on the resting juices.',
    diet: ['gf', 'nf'], allergens: ['Dairy'],
    wood: 'oak', method: 'Grilled over roaring flame', heat: 650, minutes: 14, serves: 'One', farm: 'hollow',
    img: '1588168333986-5078d3ae3976', gallery: ['1529692236671-f1f6cf9683ba'],
    steps: ['Aged thirty days', 'Grilled and turned often', 'Rested for as long as it cooked'],
    pairing: 'hearth-old-fashioned',
  },
  {
    id: 'lamb-kofta', course: 'fire', name: 'Lamb kofta', price: 29,
    short: 'Flatbread, pickled red onion, sumac yoghurt.',
    long: 'Lamb shoulder minced in-house with cumin, coriander and a little chilli, moulded onto flat skewers and grilled hot so the fat drips and flares. Wrapped at the table in our hearth flatbread with pickled onions and sumac yoghurt.',
    diet: ['nf'], allergens: ['Gluten', 'Dairy'],
    wood: 'oak', method: 'Skewered over open flame', heat: 600, minutes: 9, serves: 'One',
    img: '1603360946369-dc9bb6258143',
    steps: ['Minced and spiced each morning', 'Moulded onto flat skewers', 'Grilled hot and turned twice'],
    pairing: 'ash-ember',
  },

  // ---------- sides ----------
  {
    id: 'ember-potatoes', course: 'sides', name: 'Ember potatoes', price: 9,
    short: 'Cooked in the coals, toum, chives.',
    long: 'Yellow potatoes wrapped in nothing at all and dropped into the coals for an hour. The skins go papery and smoky, the insides fluffy. Crushed, dressed with toum and chives.',
    diet: ['v', 'vg', 'gf', 'df', 'nf'], allergens: [],
    wood: 'oak', method: 'In the coals', heat: 300, minutes: 60, serves: 'Two to share',
    img: '1518977676601-b53f82aba655',
    steps: ['Dropped into the coals', 'Turned every twenty minutes', 'Crushed and dressed at the pass'],
    pairing: 'pinot-noir',
  },
  {
    id: 'hearth-salad', course: 'sides', name: 'Hearth salad', price: 10,
    short: 'Bitter leaves, pickled shallot, grilled grapes.',
    long: 'Something fresh to cut through the smoke. Bitter leaves from Little Fir, a cider-vinegar dressing, pickled shallot and grapes grilled until they just burst.',
    diet: ['v', 'vg', 'gf', 'df', 'nf'], allergens: [],
    wood: 'apple', method: 'Grapes grilled to order', heat: 400, minutes: 2, serves: 'Two to share', farm: 'fir',
    img: '1484980972926-edee96e0960d',
    steps: ['Leaves washed and dried at 4pm', 'Grapes grilled to order', 'Dressed at the last second'],
    pairing: 'orchard-spritz',
  },

  // ---------- to finish ----------
  {
    id: 'smoked-chocolate', course: 'sweet', name: 'Smoked chocolate cake', price: 12,
    short: 'Sea salt, olive oil, crème fraîche.',
    long: 'A dense, almost fudgy cake made with chocolate we cold-smoke over cherry wood for an afternoon. Served at room temperature with flaky salt, a thread of grassy olive oil and crème fraîche.',
    diet: ['v', 'nf'], allergens: ['Egg', 'Dairy', 'Gluten'],
    wood: 'cherry', method: 'Chocolate cold-smoked', heat: 30, minutes: 240, serves: 'One',
    img: '1606313564200-e75d5e30476c',
    steps: ['Chocolate cold-smoked for four hours', 'Baked low in the cooling oven', 'Rested overnight before serving'],
    pairing: 'hearth-old-fashioned',
  },
  {
    id: 'ember-tiramisu', course: 'sweet', name: 'Coffee & embers tiramisu', price: 13,
    short: 'Hearth-roasted coffee, mascarpone, burnt sugar.',
    long: 'We roast coffee beans in a pan in the dying embers at the end of the night, brew them strong the next morning and soak sponge in it. Layered with mascarpone and finished with sugar torched until bitter.',
    diet: ['v', 'nf'], allergens: ['Egg', 'Dairy', 'Gluten'],
    wood: 'oak', method: 'Coffee roasted in the embers', heat: 220, minutes: 12, serves: 'One',
    img: '1571877227200-a0d98ea607e9',
    steps: ['Beans roasted in the last embers of the night', 'Brewed strong and cooled', 'Layered, set and torched to order'],
    pairing: 'hearth-old-fashioned',
  },
  {
    id: 'cheese-cave', course: 'sweet', name: 'Cheese from the cave', price: 18,
    short: 'Three cheeses, ember-roasted grapes, oatcakes.',
    long: 'Three cheeses from small Pacific Northwest makers, kept in the cellar beneath the old ironworks. Served with grapes roasted in the embers, figs and oatcakes we bake in the cooling hearth.',
    diet: ['v'], allergens: ['Dairy', 'Gluten', 'Nuts'],
    wood: 'apple', method: 'Grapes roasted in the embers', heat: 300, minutes: 8, serves: 'One or two',
    img: '1478145046317-39f10e56b5e9',
    steps: ['Cheeses brought up from the cellar an hour before', 'Grapes roasted to order', 'Oatcakes baked in the cooling hearth'],
    pairing: 'pinot-noir',
  },
  {
    id: 'smores-sundae', course: 'sweet', name: 'Hearth s’mores sundae', price: 12,
    short: 'Toasted marshmallow, smoked chocolate, graham crumb.',
    long: 'Vanilla ice cream, smoked chocolate sauce, graham-cracker crumb and a marshmallow you toast yourself over a little brazier we bring to the table.',
    diet: ['v', 'nf'], allergens: ['Dairy', 'Gluten', 'Egg'],
    wood: 'cherry', method: 'Toasted at the table', heat: 250, minutes: 1, serves: 'One',
    img: '1563805042-7684c019e1cb',
    steps: ['Marshmallows made each afternoon', 'Brazier lit at the table', 'You toast, we pour'],
    pairing: 'hearth-old-fashioned',
  },

  // ---------- drinks ----------
  {
    id: 'hearth-old-fashioned', course: 'drinks', name: 'Hearth Old Fashioned', price: 16,
    short: 'Rye, cherrywood-smoked demerara, orange oil.',
    long: 'Our house drink. Rye stirred down with a demerara syrup we smoke over cherry wood in the hearth, two dashes of bitters and a twist of orange expressed over the top.',
    diet: ['vg', 'gf', 'df', 'nf'], allergens: [],
    wood: 'cherry', method: 'Syrup smoked in the hearth', heat: 90, minutes: 3, serves: 'One',
    img: '1470337458703-46ad1756a187',
    steps: ['Syrup smoked over cherry wood', 'Stirred down over one large cube', 'Orange oil expressed over the top'],
  },
  {
    id: 'ash-ember', course: 'drinks', name: 'Ash & Ember', price: 15,
    short: 'Mezcal, charred pineapple, lime, chilli salt.',
    long: 'Pineapple grilled until it caramelises and blackens at the edges, muddled with mezcal and lime, shaken hard and poured over a rim of chilli salt.',
    diet: ['vg', 'gf', 'df', 'nf'], allergens: [],
    wood: 'oak', method: 'Pineapple charred on the grill', heat: 500, minutes: 3, serves: 'One',
    img: '1514362545857-3bc16c4c7d1b',
    steps: ['Pineapple charred each evening', 'Shaken with mezcal and lime', 'Rimmed with chilli salt'],
  },
  {
    id: 'orchard-spritz', course: 'drinks', name: 'Orchard Spritz', price: 14,
    short: 'Apple brandy, bitter aperitivo, dry cider.',
    long: 'A long, bitter-sweet aperitivo made with Oregon apple brandy, a bitter red aperitivo and a dry cider, over ice with a slice of apple smoked over apple wood.',
    diet: ['vg', 'gf', 'df', 'nf'], allergens: ['Sulphites'],
    wood: 'apple', method: 'Garnish smoked over apple', heat: 90, minutes: 2, serves: 'One',
    img: '1560512823-829485b8bf24',
    steps: ['Apple slices smoked each afternoon', 'Built over ice', 'Topped with dry cider'],
  },
  {
    id: 'bramble-smoke', course: 'drinks', name: 'Bramble & smoke', price: 15,
    short: 'Gin, blackberry, lemon, smoked rosemary.',
    long: 'A bramble made with Willamette blackberries and a sprig of rosemary lit at the hearth so the glass fills with smoke before we pour.',
    diet: ['vg', 'gf', 'df', 'nf'], allergens: [],
    wood: 'cherry', method: 'Glass smoked with rosemary', heat: 90, minutes: 3, serves: 'One',
    img: '1536935338788-846bb9981813',
    steps: ['Rosemary lit at the hearth', 'Glass held over the smoke', 'Shaken and poured into the smoke'],
  },
  {
    id: 'cedar-gin-tonic', course: 'drinks', name: 'Cedar gin & tonic', price: 14,
    short: 'Cedar-infused gin, tonic, grilled lime.',
    long: 'Gin rested on toasted cedar for a week, with a light tonic and a wheel of lime grilled until it caramelises.',
    diet: ['vg', 'gf', 'df', 'nf'], allergens: [],
    wood: 'oak', method: 'Lime grilled to order', heat: 500, minutes: 1, serves: 'One',
    img: '1513558161293-cdaf765ed2fd',
    steps: ['Gin rested on toasted cedar for a week', 'Lime grilled to order', 'Built tall over ice'],
  },
  {
    id: 'pinot-noir', course: 'drinks', name: 'Willamette pinot noir', price: 15,
    short: 'By the glass, from a grower twenty miles south.',
    long: 'A light, savoury pinot noir from a family vineyard in the Willamette Valley, made with wild yeast and very little sulphur. Our most-ordered glass with the beef.',
    diet: ['vg', 'gf', 'df', 'nf'], allergens: ['Sulphites'],
    wood: 'oak', method: 'Served cellar-cool', heat: 14, minutes: 0, serves: '150 ml glass',
    img: '1553361371-9b22f78e8b1d', gallery: ['1474722883778-792e7990302f'],
    steps: ['Picked by hand', 'Wild ferment, older barrels', 'Kept in the cellar at 14°C'],
  },
  {
    id: 'skin-white', course: 'drinks', name: 'Skin-contact white', price: 13,
    short: 'Amber, textured, a little tannic.',
    long: 'Pinot gris left on its skins for two weeks, which turns it a pale amber and gives it enough grip to stand up to smoke and char. Brilliant with fish and the oysters.',
    diet: ['vg', 'gf', 'df', 'nf'], allergens: ['Sulphites'],
    wood: 'apple', method: 'Served lightly chilled', heat: 10, minutes: 0, serves: '150 ml glass',
    img: '1516594915697-87eb3b1c14ea',
    steps: ['Two weeks on the skins', 'Aged in neutral oak', 'Served lightly chilled'],
  },
];

export const byId = (id) => DISHES.find((d) => d.id === id);

export const PRESS = [
  { quote: 'The best seat in town is at the counter, close enough to feel the heat on your face.', who: 'The Riverside Table', what: 'Restaurant of the Year, 2025' },
  { quote: 'That ember-roasted squash converted a table of committed carnivores.', who: 'Northwest Plate', what: 'Critic’s review, March 2024' },
  { quote: 'We came for one anniversary dinner and now we come every month. The staff remember our order.', who: 'Dana & Marcus', what: 'Regulars since 2020' },
  { quote: 'Order the bread. Then order the bread again. Then the tomahawk.', who: 'Portland Eats Weekly', what: 'Best new restaurant, 2019' },
];

export const TEAM = [
  { name: 'Ruth Okafor', role: 'Chef and owner', bio: 'Cooked over gas for a decade before a summer at a Basque asador changed her mind. Still splits the first log every Tuesday.' },
  { name: 'Tomás Iriarte', role: 'Head of fire', bio: 'Grew up in Getaria. Reads the hearth like a weather forecast and decides, by smell, when the meat goes on.' },
  { name: 'Wren Castellano', role: 'Bar director', bio: 'Built the smoked-syrup programme and the natural wine list. Has opinions about ice.' },
  { name: 'June Pak', role: 'Bread and pastry', bio: 'Arrives at 4:30am to shape the loaves before the fire is lit. The sourdough starter is older than the restaurant.' },
];

export const TIMELINE = [
  { year: 2017, text: 'Ruth spends a summer at an asador in the Basque Country and comes home without a single burner on her wish list.' },
  { year: 2018, text: 'We sign the lease on the old Weller ironworks and build a 4-metre hearth from reclaimed firebrick.' },
  { year: 2019, text: 'Ember & Oak opens on 14 March with forty seats, one fire and no gas line.' },
  { year: 2020, text: 'Fire boxes: tomahawk and sourdough to take home, cooked on the same hearth.' },
  { year: 2022, text: 'The Cellar Room opens underneath the dining room for private dinners of up to twenty-two.' },
  { year: 2024, text: 'A cherry-wood smoke box joins the hearth and the ribs go on the menu for good.' },
  { year: 2025, text: 'Named Restaurant of the Year by The Riverside Table.' },
];

// Hearth temperature through a service day: [hour, °C, label?]
export const HEARTH_DAY = [
  [6, 20], [7, 140, 'Fire lit'], [8, 420], [9, 480, 'Bread bakes'], [10, 430], [11, 320, 'Vegetables into the embers'],
  [12, 300], [13, 290], [14, 300], [15, 340], [16, 520], [17, 650, 'Service: meat over the flames'], [18, 640],
  [19, 655], [20, 630], [21, 560], [22, 420, 'Coffee roasts in the last embers'], [23, 260],
];

// Opening hours, 24h clock. Close past midnight is written as 25 (1am).
export const HOURS = [
  { day: 'Sunday', open: 12, close: 21 },
  { day: 'Monday', open: null, close: null },
  { day: 'Tuesday', open: 17, close: 23 },
  { day: 'Wednesday', open: 17, close: 23 },
  { day: 'Thursday', open: 17, close: 23 },
  { day: 'Friday', open: 17, close: 25 },
  { day: 'Saturday', open: 17, close: 25 },
];

export const FAQ = [
  { q: 'Do you take walk-ins?', a: 'Yes. We hold half the dining room and all twelve bar seats for walk-ins every night. Fridays and Saturdays usually have a short wait after 7pm; we will text you when your table is ready.' },
  { q: 'Can you cater for allergies?', a: 'Almost always. Every dish on the menu lists its allergens, and the kitchen can adapt most plates. Tell us when you book and your server will walk you through the menu.' },
  { q: 'Is there anything for vegetarians and vegans?', a: 'The coal-roasted vegetables, ember potatoes, hearth salad and most small plates are vegetarian, and several are fully vegan. Use the filters on the menu page to see them all.' },
  { q: 'Do you host private events?', a: 'The Cellar Room seats up to twenty-two for private dinners, with a set menu cooked on the main hearth. Email events@emberandoak.co with a date and rough numbers.' },
  { q: 'What is the cancellation policy?', a: 'Free cancellation up to 24 hours before. For groups of seven or more we ask for a card to hold the table and charge $25 a head for no-shows.' },
  { q: 'Is the restaurant accessible?', a: 'The dining room, bar and restroom are step-free from Hearth Alley. The Cellar Room is down a flight of stairs; let us know and we can set a private table upstairs instead.' },
];

export const GIFT_FAQ = [
  { q: 'How long is a gift card valid?', a: 'Three years from the day it is bought, for anything on the menu, the bar or a Cellar Room dinner.' },
  { q: 'Can it be used over several visits?', a: 'Yes. Any balance stays on the card and we print the remaining amount on your bill.' },
  { q: 'Can I send it on a specific day?', a: 'Pick a delivery date and we will email it to the recipient at 8am that morning, Pacific time.' },
];
