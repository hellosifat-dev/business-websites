// Everything Twelve Elbows serves, who cooks it and when. All people and places are made up.
// cloth: [base, second tone, ink]. pattern: gingham | stripe | pane | dot | check
export const DISHES = [
  { id: 'shakshuka', name: 'Shakshuka', word: 'shakshuka', house: 'haddad', price: 13, kcal: 430, hot: true, course: 'main', diet: ['veg', 'nutfree'], allergens: ['Egg', 'Milk'], feeds: 2, spice: 1,
    cloth: ['#A3CFEC', '#7DB6DC', '#1B1430'], pattern: 'gingham', rim: '#b9aea0', sauce: '#a8290f',
    line: 'Six eggs poached in tomato and roasted pepper, with feta broken over the top.',
    story: 'Leila makes it in the pan her mother carried from Sfax in 1984. The pan has never been washed with soap and nobody is allowed to suggest it. Eat it with bread, not a fork.',
    when: 'Breakfast and supper', time: 35,
    ing: [[800, 'g', 'ripe tomatoes, chopped'], [2, '', 'red peppers, roasted and skinned'], [1, '', 'onion, sliced'], [3, '', 'garlic cloves'], [6, '', 'eggs'], [100, 'g', 'feta'], [2, 'tsp', 'caraway seed'], [1, 'tbsp', 'harissa'], [1, 'handful', 'parsley']],
    steps: ['Soften the onion in olive oil for ten minutes, then add the garlic, caraway and harissa.', 'Add tomatoes and peppers. Let it simmer until a spoon leaves a trail, about fifteen minutes.', 'Make six hollows, crack an egg in each and cover the pan for five minutes.', 'Scatter feta and parsley and carry the pan straight to the table.'] },
  { id: 'noodles', name: 'Beef noodle soup', word: 'noodles', house: 'tran', price: 14, kcal: 510, hot: true, course: 'main', diet: ['nutfree', 'dairyfree'], allergens: ['Fish', 'Soya'], feeds: 1, spice: 1,
    cloth: ['#C93524', '#B02717', '#FFF6E3'], pattern: 'stripe', rim: '#efece6', sauce: '#b08a4a',
    line: 'Flat rice noodles in a twelve-hour broth, with seared beef and a fistful of herbs.',
    story: 'Linh starts the bones at nine in the evening and sets an alarm for three to skim the pot. The broth is clear enough to read through, which is how she checks it.',
    when: 'Lunch and supper', time: 720,
    ing: [[1.5, 'kg', 'beef bones'], [400, 'g', 'flank steak'], [400, 'g', 'flat rice noodles'], [3, '', 'star anise'], [1, '', 'cinnamon stick'], [1, '', 'hand of ginger, charred'], [4, 'tbsp', 'fish sauce'], [200, 'g', 'beansprouts'], [1, 'handful', 'coriander and basil']],
    steps: ['Blanch the bones, rinse them and cover with cold water. Add the charred ginger and spices.', 'Simmer very gently for twelve hours. Skim when you remember, and at three in the morning.', 'Sear the steak, rest it and slice it across the grain.', 'Cook the noodles, pour the broth over at a rolling boil and finish with herbs.'] },
  { id: 'paella', name: 'Sunday paella', word: 'paella', house: 'soler', price: 21, kcal: 620, hot: true, course: 'main', diet: ['nutfree', 'dairyfree', 'fish'], allergens: ['Crustaceans', 'Molluscs'], feeds: 3, spice: 0,
    cloth: ['#FFC83A', '#F3AE17', '#1B1430'], pattern: 'pane', rim: '#1d1b1c', sauce: '#8d2e0c',
    line: 'Prawns, mussels and squid on saffron rice, cooked until the bottom catches.',
    story: 'Pilar cooks and Marc is in charge of not stirring. The dark crust at the bottom is called socarrat and it is the whole point. Scrape for it.',
    when: 'Every day, earliest on Sunday', time: 60,
    ing: [[400, 'g', 'bomba rice'], [8, '', 'large prawns'], [16, '', 'mussels'], [250, 'g', 'squid rings'], [1.2, 'litres', 'fish stock'], [2, 'pinches', 'saffron'], [2, '', 'grated tomatoes'], [1, 'tsp', 'smoked paprika'], [1, '', 'lemon']],
    steps: ['Fry the squid in a wide pan, add tomato and paprika and cook it down to a paste.', 'Stir in the rice once. Pour on hot stock with the saffron and do not stir again.', 'Lay in the prawns and mussels after ten minutes.', 'Turn the heat up for the last two minutes and listen for the crackle. Rest for five.'] },
  { id: 'biryani', name: 'Chicken biryani', word: 'biryani', house: 'rahman', price: 16, kcal: 680, hot: true, course: 'main', diet: ['nutfree'], allergens: ['Milk'], feeds: 2, spice: 2,
    cloth: ['#F9AFBE', '#EF90A5', '#1B1430'], pattern: 'dot', rim: '#4a5158', sauce: '#d27a1d',
    line: 'Saffron rice steamed over spiced chicken, opened at the table.',
    story: 'Farzana seals the lid with a rope of dough. If the rope cracks before half past six she says it is bad luck, and then serves it anyway.',
    when: 'Supper', time: 95,
    ing: [[500, 'g', 'basmati rice'], [800, 'g', 'chicken thighs'], [250, 'g', 'yoghurt'], [4, '', 'onions, fried brown'], [2, 'pinches', 'saffron in warm milk'], [6, '', 'green cardamom pods'], [2, '', 'bay leaves'], [3, '', 'green chillies'], [1, 'handful', 'mint']],
    steps: ['Leave the chicken in yoghurt, chilli and half the fried onion for at least two hours.', 'Boil the rice until it is two thirds cooked, then drain it.', 'Layer chicken, rice, saffron milk, mint and onion in a heavy pot and seal the lid.', 'Give it five minutes on high heat and forty on the lowest you have.'] },
  { id: 'koftas', name: 'Two curries and a wall of rice', word: 'two curries', house: 'nair', price: 17, kcal: 640, hot: true, course: 'main', diet: ['dairyfree', 'nutfree'], allergens: ['Mustard'], feeds: 2, spice: 2,
    cloth: ['#1C6B4B', '#15573C', '#FFF6E3'], pattern: 'gingham', rim: '#a9a8a6', sauce: '#8a4a0d',
    line: 'Dark tamarind chicken on one side, yellow coconut koftas on the other. Keep the peace.',
    story: 'Anand and his brother never agreed which curry was better, so their mother built a wall of rice between them. Nobody at the table has settled it since.',
    when: 'Lunch and supper', time: 70,
    ing: [[500, 'g', 'chicken thighs'], [400, 'g', 'minced chicken for koftas'], [400, 'ml', 'coconut milk'], [350, 'g', 'basmati rice'], [2, 'tbsp', 'tamarind'], [2, 'tsp', 'mustard seed'], [1, 'tbsp', 'turmeric'], [10, '', 'curry leaves'], [1, '', 'carrot, pickled']],
    steps: ['Brown the chicken hard, add tamarind and simmer until the sauce is nearly black.', 'Roll the koftas and poach them in coconut milk with turmeric and curry leaves.', 'Pack the rice into a loaf tin and turn it out across the middle of the plate.', 'Pour one curry on each side. Serve with two spoons and a referee.'] },
  { id: 'coconut', name: 'Coconut vegetable curry', word: 'coconut', house: 'nair', price: 13, kcal: 470, hot: true, course: 'main', diet: ['veg', 'vegan', 'nutfree', 'dairyfree'], allergens: ['Mustard'], feeds: 2, spice: 1,
    cloth: ['#2A4EC2', '#1F3EA6', '#FFF6E3'], pattern: 'check', rim: '#dcdcec', sauce: '#b5641f',
    line: 'Green beans, peppers and mushrooms in coconut and kaffir lime, with a dome of rice.',
    story: 'This is what Anand cooks for himself on Mondays when we are closed. We asked for the recipe three times and got a shopping list.',
    when: 'Lunch and supper', time: 30,
    ing: [[300, 'g', 'green beans'], [2, '', 'red peppers'], [250, 'g', 'mushrooms'], [400, 'ml', 'coconut milk'], [4, '', 'lime leaves'], [2, 'tbsp', 'red curry paste'], [300, 'g', 'jasmine rice'], [1, 'tbsp', 'palm sugar'], [2, '', 'spring onions']],
    steps: ['Fry the curry paste in the thick top of the coconut milk until the oil splits out.', 'Add the vegetables, hardest first.', 'Pour in the rest of the coconut milk with the lime leaves and simmer for eight minutes.', 'Turn a bowl of rice over in the middle and spoon the curry round it.'] },
  { id: 'almond-curry', name: 'Almond chicken curry', word: 'almond', house: 'rahman', price: 15, kcal: 590, hot: true, course: 'main', diet: [], allergens: ['Milk', 'Nuts'], feeds: 2, spice: 2,
    cloth: ['#AEE0C3', '#8ACBA5', '#1B1430'], pattern: 'stripe', rim: '#e6e1da', sauce: '#c5501a',
    line: 'Slow chicken in tomato, cream and ground almonds, with toasted ones on top.',
    story: 'Farzana made this for the street party in 2019. It fed forty people and was the reason somebody said we should open a restaurant.',
    when: 'Supper', time: 55,
    ing: [[800, 'g', 'chicken thighs, diced'], [100, 'g', 'ground almonds'], [400, 'g', 'tinned tomatoes'], [150, 'ml', 'cream'], [2, '', 'onions'], [1, 'tbsp', 'garam masala'], [1, 'tbsp', 'Kashmiri chilli'], [30, 'g', 'flaked almonds'], [1, 'handful', 'coriander']],
    steps: ['Cook the onions slowly in butter until they are the colour of tea.', 'Add the spices, then the chicken, and turn until it is coated.', 'Pour in the tomatoes and ground almonds. Simmer for thirty minutes.', 'Stir in the cream and top with toasted almonds and coriander.'] },
  { id: 'salad', name: 'Grilled chicken salad', word: 'salad', house: 'price', price: 12, kcal: 390, hot: false, course: 'side', diet: ['nutfree'], allergens: ['Egg', 'Milk'], feeds: 2, spice: 0,
    cloth: ['#FF9248', '#F47A2A', '#1B1430'], pattern: 'pane', rim: '#164a63', sauce: '#3d5a1e',
    line: 'Avocado, soft eggs, grapes and charred chicken with a sharp yoghurt dressing.',
    story: 'Owen has the allotment behind number 22. What is in this bowl depends on what the slugs left him.',
    when: 'Lunch and supper', time: 25,
    ing: [[400, 'g', 'chicken breast'], [2, '', 'avocados'], [4, '', 'eggs'], [150, 'g', 'red grapes'], [1, '', 'cucumber'], [2, '', 'heads of crisp lettuce'], [120, 'g', 'yoghurt'], [1, '', 'lemon'], [1, 'tsp', 'mustard']],
    steps: ['Flatten the chicken, oil it and grill it over a high heat for four minutes a side.', 'Boil the eggs for seven minutes and put them in cold water.', 'Whisk the yoghurt with lemon and mustard.', 'Build it in a wide bowl, chicken last, and dress it at the table.'] },
  { id: 'carrot', name: 'Carrot, olive and white bean', word: 'carrot', house: 'haddad', price: 9, kcal: 280, hot: false, course: 'side', diet: ['veg', 'vegan', 'nutfree', 'dairyfree'], allergens: ['Sesame'], feeds: 2, spice: 1,
    cloth: ['#CBB9F2', '#B39CE6', '#1B1430'], pattern: 'dot', rim: '#c9b64a', sauce: '#b4561d',
    line: 'Warm spiced carrots on whipped beans, with black olives and sumac.',
    story: 'The bright yellow plate is the last of a set of twelve. The other eleven did not survive Leila teaching her sons to dry up.',
    when: 'All day', time: 30,
    ing: [[600, 'g', 'carrots, cut into ribbons'], [400, 'g', 'white beans'], [2, 'tbsp', 'tahini'], [80, 'g', 'black olives'], [1, 'tbsp', 'sumac'], [1, 'tsp', 'cumin seed'], [1, '', 'orange'], [1, 'handful', 'dill']],
    steps: ['Blend the beans with tahini, orange juice and a little water until smooth.', 'Fry the cumin, add the carrots and turn them for three minutes. They should still bite.', 'Spread the beans, pile up the carrots and dot with olives.', 'Dust the edge of the plate with sumac.'] },
  { id: 'apple-tart', name: 'Apple tart', word: 'apple tart', house: 'pugh', price: 8, kcal: 360, hot: false, course: 'sweet', diet: ['veg', 'nutfree'], allergens: ['Gluten', 'Milk', 'Egg'], feeds: 2, spice: 0,
    cloth: ['#FFE28F', '#FBCB57', '#1B1430'], pattern: 'gingham', rim: '#23211f', sauce: '#7a3d12',
    line: 'Four kinds of apple from one garden, laid by hand, glazed with cider.',
    story: 'Rhian is eighty-one and slices the apples without looking. Each tart has about a hundred and twenty pieces. She has never been asked to hurry.',
    when: 'From three o\u2019clock until it is gone', time: 80,
    ing: [[8, '', 'eating apples'], [250, 'g', 'plain flour'], [150, 'g', 'cold butter'], [1, '', 'egg yolk'], [80, 'g', 'sugar'], [3, 'tbsp', 'apricot jam'], [100, 'ml', 'dry cider'], [1, '', 'lemon']],
    steps: ['Rub the butter into the flour, bind it with yolk and cold water and rest it for an hour.', 'Line the tin. Slice the apples thin and keep them in lemon water.', 'Start from the outside edge and lay the slices in a circle until you reach the middle.', 'Bake at 190 for forty-five minutes and brush with jam melted in cider.'] },
  { id: 'lemon-tart', name: 'Lemon tart', word: 'lemon tart', house: 'price', price: 8, kcal: 410, hot: false, course: 'sweet', diet: ['veg'], allergens: ['Gluten', 'Milk', 'Egg', 'Nuts'], feeds: 2, spice: 0,
    cloth: ['#C41F58', '#A91548', '#FFF6E3'], pattern: 'pane', rim: '#b9bdc0', sauce: '#d8a41a',
    line: 'Sharp lemon curd in an almond case, ringed with toasted meringue.',
    story: 'Beth learned to pipe on Saturday mornings from a library book. The dill on top was an accident the first time and a decision every time after that.',
    when: 'From three o\u2019clock until it is gone', time: 90,
    ing: [[6, '', 'lemons'], [5, '', 'eggs'], [250, 'g', 'sugar'], [150, 'g', 'butter'], [200, 'g', 'plain flour'], [60, 'g', 'ground almonds'], [3, '', 'egg whites'], [1, 'sprig', 'dill']],
    steps: ['Make the almond pastry, rest it and bake it blind until golden.', 'Cook lemon juice, eggs, butter and sugar slowly until it coats a spoon.', 'Fill the case and let it set in the fridge.', 'Pipe the meringue round the edge and toast it with a flame.'] },
  { id: 'strawberry-tart', name: 'Strawberry tart', word: 'strawberry', house: 'pugh', price: 9, kcal: 340, hot: false, course: 'sweet', diet: ['veg', 'nutfree'], allergens: ['Gluten', 'Milk', 'Egg'], feeds: 2, spice: 0,
    cloth: ['#C4EAE4', '#9DD8CF', '#1B1430'], pattern: 'check', rim: '#4c2a1c', sauce: '#a01414',
    line: 'Too many strawberries on vanilla custard. June to September, or when we are lucky.',
    story: 'Rhian\u2019s rule is that you should not be able to see the custard. When you can, she sends it back to herself.',
    when: 'From three o\u2019clock until it is gone', time: 70,
    ing: [[900, 'g', 'small strawberries'], [500, 'ml', 'whole milk'], [5, '', 'egg yolks'], [100, 'g', 'sugar'], [40, 'g', 'cornflour'], [1, '', 'vanilla pod'], [250, 'g', 'sweet pastry'], [3, 'tbsp', 'redcurrant jelly']],
    steps: ['Bake the pastry case until it is properly brown.', 'Whisk yolks, sugar and cornflour, pour on hot vanilla milk and cook until thick.', 'Fill the case while the custard is warm.', 'Cover every bit of it with strawberries and brush with melted jelly.'] },
];
export const dish = (id) => DISHES.find((d) => d.id === id);

export const HOUSES = [
  { id: 'haddad', no: 3, who: 'Leila Haddad', day: 'Tuesday', door: '#1F3EA6', since: 'On the street since 1984', job: 'Retired bus driver', quote: 'If you need a fork for shakshuka you have not got enough bread.', knock: 'Twice. The bell has never worked.' },
  { id: 'tran', no: 7, who: 'Linh Tran', day: 'Wednesday', door: '#C93524', since: 'On the street since 2003', job: 'Night nurse', quote: 'I am awake at three anyway. The broth keeps me company.', knock: 'Quietly, before noon.' },
  { id: 'soler', no: 9, who: 'Pilar and Marc Soler', day: 'Sunday', door: '#E79A0C', since: 'On the street since 2011', job: 'Boat builders', quote: 'Stirring is for people who do not trust rice.', knock: 'Any time. Bring lemons.' },
  { id: 'rahman', no: 12, who: 'Farzana Rahman', day: 'Friday', door: '#C2597A', since: 'On the street since 1996', job: 'Maths teacher', quote: 'I measure the spice with my hand. It is the same every time. Check if you like.', knock: 'After school, half past four.' },
  { id: 'nair', no: 15, who: 'Anand Nair', day: 'Thursday', door: '#15573C', since: 'On the street since 2016', job: 'Piano tuner', quote: 'The wall of rice is not a joke. My brother is coming on Thursday.', knock: 'Listen for the piano, then knock.' },
  { id: 'pugh', no: 18, who: 'Rhian Pugh', day: 'Saturday', door: '#B98A14', since: 'On the street since 1951', job: 'Was born at number 18', quote: 'I have had eighty-one birthdays in this kitchen. The oven is newer than me, just.', knock: 'Walk in. It is open.' },
  { id: 'price', no: 22, who: 'Beth and Owen Price', day: 'Most lunchtimes', door: '#A91548', since: 'On the street since 2008', job: 'Librarian and allotment holder', quote: 'He grows it, I make it look deliberate.', knock: 'Round the back if it is sunny.' },
];
export const house = (id) => HOUSES.find((h) => h.id === id);

// What the kitchen is doing, by hour of the day (24-hour decimals).
export const DAY = [
  { from: 5, to: 7, t: 'The ovens go on', d: 'Yusuf from the bakery leaves the bread on the step. Linh\u2019s broth comes off the heat.', plate: 'noodles', open: false },
  { from: 7, to: 11.5, t: 'Breakfast', d: 'Shakshuka in the pan, endless toast, and the good window seat for whoever is first.', plate: 'shakshuka', open: true },
  { from: 11.5, to: 15, t: 'Lunch', d: 'Quick and loud. Noodles, salads and one curry. You will share a table with someone.', plate: 'salad', open: true },
  { from: 15, to: 17.5, t: 'Tart o\u2019clock', d: 'Rhian brings over two tarts. When they are gone, they are gone. Usually about twenty to five.', plate: 'apple-tart', open: true },
  { from: 17.5, to: 22.5, t: 'Supper', d: 'The big table turns. Whoever\u2019s night it is picks the cloth and decides what comes out first.', plate: 'biryani', open: true },
  { from: 22.5, to: 24, t: 'Washing up', d: 'Last plates, radio on. If you dry, you get a coffee.', plate: 'carrot', open: false },
  { from: 0, to: 5, t: 'Asleep', d: 'Except the broth, which has another few hours to go.', plate: 'noodles', open: false },
];

export const REVIEWS = [
  { q: 'We came for two plates and left with the neighbours\u2019 phone number.', who: 'Cerys and Tom, table for two', dish: 'shakshuka' },
  { q: 'My dad asked who cooked the biryani. She sat down with us for an hour.', who: 'Imran, Friday supper', dish: 'biryani' },
  { q: 'I fought a stranger for the crust of the paella. We are getting married in May.', who: 'Holly, Sunday lunch', dish: 'paella' },
];

// Tables on the floor plan: x, y in a 1000 x 640 drawing.
export const TABLES = [
  { id: 'big', name: 'The big table', seats: 12, x: 500, y: 318, r: 112, note: 'Shared, with the turning middle. You sit next to whoever sits next to you.', shared: true },
  { id: 'w1', name: 'Window one', seats: 2, x: 130, y: 120, r: 38, note: 'Best light before noon.' },
  { id: 'w2', name: 'Window two', seats: 2, x: 130, y: 300, r: 38, note: 'You can see Rhian\u2019s front step, and the tart leaving it.' },
  { id: 'w3', name: 'Window three', seats: 4, x: 145, y: 500, r: 52, note: 'Corner bench, room for a pram.' },
  { id: 'm1', name: 'Middle one', seats: 4, x: 330, y: 130, r: 52, note: 'Near the bread.' },
  { id: 'm2', name: 'Middle two', seats: 4, x: 330, y: 515, r: 52, note: 'The steady one. The others wobble slightly.' },
  { id: 'k1', name: 'By the pass', seats: 6, x: 705, y: 130, r: 64, note: 'You can hear the kitchen argue.' },
  { id: 'k2', name: 'Under the clock', seats: 4, x: 690, y: 520, r: 52, note: 'You will not be late for anything.' },
  { id: 'y1', name: 'Yard table', seats: 8, x: 890, y: 330, r: 74, note: 'Covered, with heaters and one very calm cat.' },
];
export const SLOTS = ['08:00', '09:30', '12:00', '13:15', '15:00', '17:30', '18:45', '20:00', '21:00'];
export const ADDRESS = '16 Pearl Row, Splott, Cardiff';
export const PHONE = '029 2018 0146';

// Pick a sensible set menu for n people. prefs: veg, nutfree, nofish
export function feast(n, prefs = {}) {
  const ok = DISHES.filter((d) => (!prefs.veg || d.diet.includes('veg')) && (!prefs.nutfree || d.diet.includes('nutfree')) && (!prefs.nofish || !d.allergens.some((a) => ['Fish', 'Crustaceans', 'Molluscs'].includes(a))));
  const by = (c) => ok.filter((d) => d.course === c);
  const order = ['paella', 'biryani', 'koftas', 'shakshuka', 'coconut', 'almond-curry', 'noodles'];
  const mains = by('main').sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)), sides = by('side').reverse(), sweets = by('sweet');
  const want = { m: Math.max(1, Math.round(n * 0.5)), s: Math.max(1, Math.round(n * 0.22)), w: Math.max(1, Math.round(n * 0.28)) };
  const out = new Map();
  const take = (list, k) => { if (!list.length) return; for (let i = 0; i < k; i++) { const d = list[i % list.length]; out.set(d.id, (out.get(d.id) || 0) + 1); } };
  take(mains, want.m); take(sides, want.s); take(sweets, want.w);
  const items = [...out].map(([id, qty]) => ({ id, qty }));
  const total = items.reduce((t, i) => t + dish(i.id).price * i.qty, 0);
  return { items, total, per: Math.round(total / n * 100) / 100 };
}
