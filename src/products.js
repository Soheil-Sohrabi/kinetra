// Extra colourways change only the accents: s = a pre-rendered recolour (img/<view>-<s>-cut.webp), f = a CSS hue filter.
// views = several photos of one pair (hero tiles switch between them); colours tint every view.
// tile = the gradient behind the pair in the hero staircase and on cards.
export const SIZES = ['5', '6', '7', '8', '9', '10', '11', '12'];

const VIEWS = ['Side', 'Front pair', 'Back'];
const views = (id) => ({ views: [`${id}-side`, `${id}-front`, `${id}-back`], viewNames: VIEWS });

export const PRODUCTS = [
  { id: 'chili', name: 'Nike Air Max 1 “Chili 2.0”', type: 'Air Max', price: 140, isNew: true, ...views('chili'),
    tile: ['#ff5a4b', '#c4122f'], sizes: ['6', '7', '8', '9', '10', '11', '12'],
    colours: [
      { name: 'White / Chili Red', hex: '#d3202e', f: 'none' },
      { name: 'Royal Blue', hex: '#2b5bd7', f: 'hue-rotate(225deg) saturate(1.2)' },
      { name: 'Forest Green', hex: '#2e9a4a', f: 'hue-rotate(125deg)' },
      { name: 'Mono', hex: '#9a9a9a', f: 'grayscale(1)' }],
    alt: 'Nike Air Max 1 Chili 2.0 in white, grey and black with a red Swoosh',
    desc: 'The 1987 icon in a crisp white and grey upper, black mudguard and a chili red Swoosh, with the visible Air unit in the heel.' },
  { id: 'solo', name: 'Nike Air Max Solo', type: 'Air Max', price: 115, isNew: true, ...views('solo'),
    tile: ['#d7ff3a', '#5fc23a'], sizes: ['6', '7', '8', '9', '10', '11'],
    colours: [
      { name: 'Phantom / Football Grey / Volt', hex: '#d8d3c8', f: 'none' },
      { name: 'Royal Blue', hex: '#4a7fd0', f: 'none', s: 'royal' },
      { name: 'Hyper Pink', hex: '#e0447a', f: 'none', s: 'pink' },
      { name: 'Stadium Green', hex: '#2f9a5a', f: 'none', s: 'green' }],
    alt: 'Nike Air Max Solo in phantom white and football grey with a volt Air unit',
    desc: 'Layered mesh and suede in phantom and football grey, a big tonal Swoosh and a hit of volt on the visible Air unit.' },
  { id: 'impact', name: 'Nike Air Max Impact', type: 'Basketball', price: 105, ...views('impact'),
    tile: ['#3c8dff', '#7b3cff'], sizes: ['7', '8', '9', '10', '11', '12'],
    colours: [
      { name: 'Black / White', hex: '#1d1d1f', f: 'none' },
      { name: 'University Red', hex: '#c8202f', f: 'none', s: 'red' },
      { name: 'Game Royal', hex: '#2f5fd0', f: 'none', s: 'royal' },
      { name: 'Court Purple', hex: '#6a3fc4', f: 'none', s: 'purple' }],
    alt: 'Nike Air Max Impact basketball shoe in black with a large white Swoosh panel',
    desc: 'A mid-top built for the court: breathable black mesh, a big white Swoosh panel and Max Air cushioning under the heel.' },
  { id: 'intrlk', name: 'Nike Air Max INTRLK Lite', type: 'Air Max', price: 90, ...views('intrlk'),
    tile: ['#b9a7ff', '#6f5bff'], sizes: ['5', '6', '7', '8', '9', '10'],
    colours: [
      { name: 'Triple White', hex: '#f2f2f2', f: 'none' },
      { name: 'Hyper Pink', hex: '#e0447a', f: 'none', s: 'pink' },
      { name: 'Green Glow', hex: '#2fb36b', f: 'none', s: 'green' },
      { name: 'Royal Blue', hex: '#3f6fd6', f: 'none', s: 'royal' }],
    alt: 'Nike Air Max INTRLK Lite in all white with a silver Swoosh',
    desc: 'A light, easy everyday trainer: clean white upper, a metallic silver Swoosh, a pull tab and a slim visible Air unit.' },
  { id: 'prism', name: 'Prism Low', type: 'Lifestyle', price: 119,
    tile: ['#ff7a45', '#ff3b6b'], sizes: ['6', '7', '8', '9', '10'],
    colours: [
      { name: 'Multi', hex: '#e0563a', f: 'none' },
      { name: 'Cool', hex: '#4aa0d8', f: 'hue-rotate(150deg)' },
      { name: 'Berry', hex: '#c0407a', f: 'hue-rotate(290deg)' },
      { name: 'Mono', hex: '#bdbdbd', f: 'grayscale(1)' }],
    alt: 'Panelled sneaker in teal, orange, purple and red with red laces',
    desc: 'Layered suede and mesh panels in a loud mix of colours, with a padded heel tab and a grippy cupsole.' },
];
