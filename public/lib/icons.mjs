// Line icons drawn for Realtime Designer (24×24 grid, rounded stroke, currentColor).
// Every icon: id, label, criterion for Jev and the SVG body. Jev chooses the logo icon among all of them.
const round2 = (v) => Math.round(v * 100) / 100;
function star(cx, cy, R, r, n = 5, rotation = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rotation + (i * 180) / n) * Math.PI) / 180, rad = i % 2 ? r : R;
    pts.push(`${round2(cx + rad * Math.cos(a))} ${round2(cy + rad * Math.sin(a))}`);
  }
  return `<path d="M${pts.join('L')}z"/>`;
}
function rays(cx, cy, r1, r2, n) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    d += `M${round2(cx + r1 * Math.cos(a))} ${round2(cy + r1 * Math.sin(a))}L${round2(cx + r2 * Math.cos(a))} ${round2(cy + r2 * Math.sin(a))}`;
  }
  return `<path d="${d}"/>`;
}
function gear(cx, cy, rOuter, rInner, teeth) {
  const pts = [];
  const step = (2 * Math.PI) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const seq = [[a - step * 0.22, rOuter], [a + step * 0.22, rOuter], [a + step * 0.32, rInner], [a + step * 0.68, rInner]];
    for (const [angle, rad] of seq) pts.push(`${round2(cx + rad * Math.cos(angle))} ${round2(cy + rad * Math.sin(angle))}`);
  }
  return `<path d="M${pts.join('L')}z"/>`;
}

const LIST = [
  // ---- food and drink
  ['burger', 'Hamburger', 'burger, snack, burger joint',
    '<path d="M4 10.5C4 6.9 7.6 4.5 12 4.5s8 2.4 8 6H4z"/><path d="M9 7.6h.01M12 6.8h.01M15 7.6h.01"/><path d="M3.6 13.8c1.4 0 1.4-1.2 2.8-1.2s1.4 1.2 2.8 1.2 1.4-1.2 2.8-1.2 1.4 1.2 2.8 1.2 1.4-1.2 2.8-1.2 1.4 1.2 2.8 1.2"/><path d="M4 16.4h16"/><path d="M4.5 18.6h15v.4a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z"/>'],
  ['fried_chicken', 'Chicken drumstick', 'fried chicken drumstick, crispy chicken, ayam goreng, chicken restaurant',
    '<path d="M9.4 14.6c-2.2-2.2-2.1-6 .5-8.6s6.6-2.8 8.7-.6.9 6.1-1.7 8.7-5.3 2.7-7.5.5z"/><path d="M9.4 14.6 5.9 18.1"/><circle cx="4.6" cy="17.4" r="1.5"/><circle cx="6.6" cy="19.4" r="1.5"/><path d="M13.2 8.6h.01M16.2 9.6h.01M14.4 12.2h.01"/>'],
  ['rooster', 'Rooster', 'rooster head, chicken brand mascot, poultry, fried chicken',
    '<path d="M8.6 8.2c-.6-2.2.8-4 2.4-3.3.5-1.6 2.9-1.6 3.4.1 1.6-.4 2.8 1.2 1.9 2.9"/><path d="M7 21c-1.3-3.4-1.2-7.4.6-10.2 1.3-2 3.6-3.2 6-3.2 2.5 0 4.2 1.7 4.2 3.9 0 3.6-1.6 6.6-3.8 9.5"/><path d="M17.8 10.6l2.7 1.4-2.6 1.2"/><path d="M17.3 13.6c.4 1.5-.2 2.9-1.3 2.9s-1.5-1.3-1-2.5"/><path d="M14.3 10.4h.01"/>'],
  ['pizza', 'Pizza', 'pizza slice, pizza, Italian food',
    '<path d="M12 21.3 3.4 6.7A17 17 0 0 1 20.6 6.7z"/><path d="M5 9.4a14 14 0 0 1 14 0"/><circle cx="10" cy="11.8" r="1.3"/><circle cx="14.2" cy="13.3" r="1.2"/><circle cx="11.9" cy="16.8" r="1"/>'],
  ['coffee', 'Coffee cup', 'cup of hot coffee, coffee shop, bakery',
    '<path d="M4 10h13v4.5a5.5 5.5 0 0 1-5.5 5.5h-2A5.5 5.5 0 0 1 4 14.5z"/><path d="M17 11.5h1.3a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3.5c-.8 1 .8 2 0 3.2M11.5 3.5c-.8 1 .8 2 0 3.2M15 3.5c-.8 1 .8 2 0 3.2"/>'],
  ['cupcake', 'Cupcake', 'cupcake, cake, candy, confectionery',
    '<path d="M6.2 11.2a3 3 0 0 1 .5-5.9A4.2 4.2 0 0 1 12 3.2a4.2 4.2 0 0 1 5.3 2.1 3 3 0 0 1 .5 5.9z"/><path d="M5.6 11.2h12.8l-1.5 8.9a1.6 1.6 0 0 1-1.6 1.4H8.7a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M9.7 11.2l.5 10.3M14.3 11.2l-.5 10.3"/>'],
  ['cutlery', 'Fork and knife', 'fork and knife, restaurant, meal',
    '<path d="M6.5 3v5a2.5 2.5 0 0 0 5 0V3M9 3v18"/><path d="M17.5 21V3c-2 1.2-3 3.6-3 6.5V13h3"/>'],
  ['cloche', 'Served dish', 'dish with lid (cloche), fine dining restaurant, buffet',
    '<path d="M3 17.5h18M4.5 17.5a7.5 7.5 0 0 1 15 0M12 10V8.3M10.4 8.3h3.2M2.8 20.5h18.4"/>'],
  ['chef', 'Chef hat', 'chef hat, kitchen, gastronomy',
    '<path d="M7 14.3A4 4 0 0 1 6.2 6.6 4.5 4.5 0 0 1 12 4a4.5 4.5 0 0 1 5.8 2.6 4 4 0 0 1-.8 7.7V17.5H7z"/><path d="M7 17.5h10v2.3a1.2 1.2 0 0 1-1.2 1.2H8.2A1.2 1.2 0 0 1 7 19.8z"/>'],
  ['bowl', 'Bowl', 'healthy food bowl, acai, salad, poke',
    '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 20.5h6"/><path d="M7.6 11.5a3.1 3.1 0 0 1 6.2 0"/><path d="M14.3 8.8c.6-2.3 2.5-3.8 5-4-.4 2.5-2.2 4.2-5 4z"/>'],
  ['wine_glass', 'Wine glass', 'wine glass, romantic dinner, sophisticated bar',
    '<path d="M7.5 3h9l.3 4.3a4.8 4.8 0 0 1-9.6 0z"/><path d="M7.3 6.8h9.4"/><path d="M12 12.1V20M8.5 20.5h7"/>'],
  ['mug', 'Mug', 'coffee mug or beer glass, bar, brewery',
    '<path d="M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 10.5h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/><path d="M4.6 8c-.4-2.3 1.5-3.8 3.5-3 .9-1.6 3.4-1.8 4.7-.3 1.7-.6 3.1.8 2.7 3.3"/><path d="M8.5 11.5v6.5M11.5 11.5v6.5"/>'],
  ['ice_cream', 'Ice cream', 'ice cream cone, ice cream shop, dessert',
    '<path d="M7 10.5a5 5 0 0 1 10 0"/><path d="M6.6 10.5 12 21.5l5.4-11z"/><path d="M9.3 13.5l4.5 3.8M14.7 13.5l-4.5 3.8"/>'],
  ['wheat', 'Wheat', 'wheat stalk, homemade bread, bakery, natural',
    '<path d="M12 21.5V6"/><path d="M12 9.5c-2.4 0-4-1.6-4-4 2.4 0 4 1.6 4 4zm0 0c2.4 0 4-1.6 4-4-2.4 0-4 1.6-4 4z"/><path d="M12 14c-2.4 0-4-1.6-4-4 2.4 0 4 1.6 4 4zm0 0c2.4 0 4-1.6 4-4-2.4 0-4 1.6-4 4z"/><path d="M12 18.5c-2.4 0-4-1.6-4-4 2.4 0 4 1.6 4 4zm0 0c2.4 0 4-1.6 4-4-2.4 0-4 1.6-4 4z"/><path d="M12 5.5c-1.2-1-1.2-2.8 0-3.8 1.2 1 1.2 2.8 0 3.8z"/>'],
  ['flame', 'Flame', 'flame of fire, hot, barbecue, passion, energy',
    '<path d="M12 21.5c-3.9 0-7-2.9-7-6.8 0-3.4 2.3-5.4 3.6-7.5.4 2 1.6 3 2.9 3.4C11.4 6.9 12.7 4.3 15 2.5c.3 3.6 4 6.2 4 11.3 0 4.3-3.1 7.7-7 7.7z"/><path d="M12 21.5c-1.9 0-3.3-1.4-3.3-3.3 0-2.1 1.6-3.2 2.5-4.9.9 1.8 4.1 2.6 4.1 5.2 0 1.7-1.4 3-3.3 3z"/>'],
  ['leaf', 'Leaf', 'green leaf, natural, organic, healthy, sustainable',
    '<path d="M4.5 19.5C4.5 10 10 4.5 19.5 4.5 19.5 14 14 19.5 4.5 19.5z"/><path d="M4.5 19.5 14.5 9.5"/>'],
  ['sprout', 'Sprout', 'plant sprout, growth, gardening, beginning',
    '<path d="M12 21v-8.5"/><path d="M12 12.5c0-3.5-2.5-6-6.5-6 0 3.5 2.5 6 6.5 6z"/><path d="M12 10.5c0-3.5 2.5-6 6.5-6 0 3.5-2.5 6-6.5 6z"/><path d="M7 21h10"/>'],
  ['apple', 'Apple', 'apple, nutrition, healthy eating, school',
    '<path d="M12 7.6c-1.3-1-3-1.4-4.6-.8C4.9 7.7 4 10.5 4.6 13.5c.7 3.4 2.9 7 5.4 7 1 0 1.4-.6 2-.6s1 .6 2 .6c2.5 0 4.7-3.6 5.4-7 .6-3-.3-5.8-2.8-6.7-1.6-.6-3.3-.2-4.6.8z"/><path d="M12 7.6c0-1.8.7-3.4 2-4.5"/><path d="M14 4.6c1.6-1.2 3.3-1.2 4.3-.3-1 1.3-2.7 1.8-4.3.3z"/>'],
  // ---- beauty and health
  ['scissors', 'Scissors', 'scissors, beauty salon, hairdresser, cut',
    '<circle cx="6" cy="6.5" r="2.8"/><circle cx="6" cy="17.5" r="2.8"/><path d="M8.3 8.1 20 17.5M8.3 15.9 20 6.5"/>'],
  ['mustache', 'Mustache', 'mustache, barbershop, men\'s style',
    '<path d="M12 11.3c-1.5-2.2-4.5-3-6.5-1.2-1.3 1.2-1.7 3.2-3 3.7 2.3 1.9 5.4 1.7 7.3.3.9-.7 1.6-1.6 2.2-2.8.6 1.2 1.3 2.1 2.2 2.8 1.9 1.4 5 1.6 7.3-.3-1.3-.5-1.7-2.5-3-3.7-2-1.8-5-1-6.5 1.2z"/>'],
  ['barber_pole', 'Barber pole', 'classic barbershop striped pole',
    '<rect x="8" y="4.5" width="8" height="15" rx="1.2"/><path d="M7 4.5h10M7 19.5h10M9.5 2.5h5M9.5 21.5h5"/><path d="M8 10.5l8-3M8 14.5l8-3M8 18.5l8-3"/>'],
  ['drop', 'Drop', 'drop, skin, hydration, skincare, aesthetics, water',
    '<path d="M12 21.5A6.5 6.5 0 0 1 5.5 15C5.5 10.2 12 3 12 3s6.5 7.2 6.5 12a6.5 6.5 0 0 1-6.5 6.5z"/><path d="M8.8 15.3a3.2 3.2 0 0 0 2.4 3"/>'],
  ['sparkle', 'Sparkle', 'sparkle, aesthetics, beauty, cleaning, magic',
    '<path d="M11 3.5l1.8 5.2L18 10.5l-5.2 1.8L11 17.5l-1.8-5.2L4 10.5l5.2-1.8z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/><path d="M18 3.5v3M16.5 5h3"/>'],
  ['flower', 'Tulip', 'flower, tulip, flower shop, delicacy, feminine',
    '<path d="M7.5 5.5c0 4 1.7 7 4.5 7s4.5-3 4.5-7l-2.3 1.7L12 4.2 9.8 7.2z"/><path d="M12 12.5v9"/><path d="M12 18.5c-2.6 0-4.3-1.5-4.8-3.7 2.6 0 4.3 1.5 4.8 3.7zM12 17c2.6 0 4.3-1.5 4.8-3.7-2.6 0-4.3 1.5-4.8 3.7z"/>'],
  ['lotus', 'Lotus flower', 'lotus flower, yoga, meditation, spa, balance',
    '<path d="M12 19.5c-2.2-2-3.2-4.2-3.2-7S10 7.2 12 5c2 2.2 3.2 4.6 3.2 7.5s-1 5-3.2 7z"/><path d="M12 19.5c-3.8.2-7-2.2-8.5-6.2 2.8-.4 5.4.2 7.3 1.7M12 19.5c3.8.2 7-2.2 8.5-6.2-2.8-.4-5.4.2-7.3 1.7"/><path d="M7 21.5h10"/>'],
  ['tooth', 'Tooth', 'tooth, dentist, dentistry, smile',
    '<path d="M7.5 3.5c1.6 0 2.8.8 4.5.8s2.9-.8 4.5-.8c2.5 0 4 2.1 4 4.8 0 2.7-1.1 4.1-1.6 6.9-.5 2.9-.9 6.3-2.6 6.3-1.9 0-1.9-4.5-4.3-4.5s-2.4 4.5-4.3 4.5c-1.7 0-2.1-3.4-2.6-6.3-.5-2.8-1.6-4.2-1.6-6.9 0-2.7 1.5-4.8 4-4.8z"/>'],
  ['heart', 'Heart', 'heart, love, care, health, affection',
    '<path d="M12 20.3s-8-4.7-8-10.5A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 8 2.4c0 5.8-8 10.5-8 10.5z"/>'],
  ['pulse', 'Heart rate', 'heart rate, health, medicine, physical therapy',
    '<path d="M2.5 12.5h4.3l2.2-5 3.5 11 2.5-8 1.6 2h4.9"/>'],
  ['stethoscope', 'Stethoscope', 'stethoscope, doctor, clinic, consultation',
    '<path d="M6 3.5v5a4 4 0 0 0 8 0v-5"/><path d="M5 3.5h2M13 3.5h2"/><path d="M10 12.5v2.5a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>'],
  ['health_cross', 'Health cross', 'health cross, pharmacy, clinic, first aid',
    '<path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>'],
  ['mind', 'Mind', 'head with heart, psychology, therapy, mental health',
    '<path d="M14.5 21.5v-3h2.2a1.8 1.8 0 0 0 1.8-1.8V14l1.8-.7-1.8-3.3C18.5 5.8 15.5 3 11.5 3 7.4 3 4.5 6.2 4.5 10.2c0 2.3 1 4.3 2.7 5.6v5.7"/><path d="M11.3 12.8s-2.7-1.6-2.7-3.5a1.4 1.4 0 0 1 2.7-.8 1.4 1.4 0 0 1 2.7.8c0 1.9-2.7 3.5-2.7 3.5z"/>'],
  ['hands', 'Caring hands', 'hand holding a heart, care, embrace, therapy',
    '<path d="M12 10.8s-3-1.8-3-4a1.8 1.8 0 0 1 3-1.3 1.8 1.8 0 0 1 3 1.3c0 2.2-3 4-3 4z"/><path d="M3 15.5h3l3.2 3h7.3l4.2-3.8a1.5 1.5 0 0 0-2-2.2L15.5 15H11"/><path d="M6 15.5l2.8-2.3h4.4a1.4 1.4 0 0 1 0 2.8H11"/>'],
  ['dumbbell', 'Dumbbell', 'dumbbell, gym, bodybuilding, training',
    '<rect x="5.5" y="6.5" width="3" height="11" rx="1"/><rect x="15.5" y="6.5" width="3" height="11" rx="1"/><path d="M8.5 12h7M3 9.5v5M21 9.5v5"/>'],
  // ---- pets
  ['paw', 'Paw', 'dog or cat paw, pet shop, veterinary',
    '<ellipse cx="6.3" cy="10.3" rx="1.8" ry="2.3" transform="rotate(-22 6.3 10.3)"/><ellipse cx="9.8" cy="6.2" rx="1.8" ry="2.4"/><ellipse cx="14.2" cy="6.2" rx="1.8" ry="2.4"/><ellipse cx="17.7" cy="10.3" rx="1.8" ry="2.3" transform="rotate(22 17.7 10.3)"/><path d="M12 12c-2.4 0-5 3.2-5 5.6 0 1.6 1.2 2.4 2.6 2.4 1 0 1.5-.5 2.4-.5s1.4.5 2.4.5c1.4 0 2.6-.8 2.6-2.4 0-2.4-2.6-5.6-5-5.6z"/>'],
  ['bone', 'Bone', 'dog bone, treats, pet',
    '<path transform="rotate(-45 12 12)" d="M8.74 10.5h6.52a2.3 2.3 0 1 1 3.38 1.5 2.3 2.3 0 1 1-3.38 1.5H8.74a2.3 2.3 0 1 1-3.38-1.5 2.3 2.3 0 1 1 3.38-1.5z"/>'],
  ['cat', 'Cat', 'cat face, pets, cute',
    '<path d="M4.5 11.5 4 3.8l4.8 3.3a8.7 8.7 0 0 1 6.4 0L20 3.8l-.5 7.7c.6 1.2 1 2.5 1 3.9 0 3.6-3.8 6.1-8.5 6.1s-8.5-2.5-8.5-6.1c0-1.4.4-2.7 1-3.9z"/><path d="M9 13.5h.01M15 13.5h.01"/><path d="M11.2 16.2h1.6l-.8.9z"/>'],
  // ---- business and services
  ['chart', 'Rising chart', 'chart going up, growth, results, consulting, finance',
    '<path d="M4 20.5h16"/><path d="M6.5 17.5v-4M11 17.5v-7M15.5 17.5v-5"/><path d="M4.5 10 10 5l3.5 2.5L19.5 3"/><path d="M15.5 3h4v4"/>'],
  ['briefcase', 'Briefcase', 'executive briefcase, business, career',
    '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3 12.5h18M10.5 12.5v1.8h3v-1.8"/>'],
  ['lamp', 'Lamp', 'lit lamp, ideas, creativity, innovation',
    '<path d="M9 17.5h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.3v1.4h5v-1.4c0-.9.4-1.7 1.1-2.3A6 6 0 0 0 12 3z"/>'],
  ['scales', 'Scales of justice', 'scales of justice, law, balance',
    '<path d="M12 3.5v17M7.5 20.5h9M4.5 6.5h15"/><path d="M4.5 6.5 2.2 12.5h4.6zM19.5 6.5l-2.3 6h4.6z"/><path d="M2.2 12.5a2.3 2.3 0 0 0 4.6 0M17.2 12.5a2.3 2.3 0 0 0 4.6 0"/>'],
  ['calculator', 'Calculator', 'calculator, accounting, finance, taxes',
    '<rect x="5" y="2.5" width="14" height="19" rx="2"/><rect x="8" y="5.5" width="8" height="4" rx=".6"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01M8.5 19h.01M12 19h.01M15.5 19h.01"/>'],
  ['shield', 'Shield', 'shield with check, security, protection, trust, safe',
    '<path d="M12 21.5s7.5-3.5 7.5-9.5V5.5L12 2.5 4.5 5.5V12c0 6 7.5 9.5 7.5 9.5z"/><path d="M8.7 11.8l2.3 2.3 4.4-4.6"/>'],
  ['gear', 'Gear', 'gear, technology, processes, engineering, mechanics', null, () => gear(12, 12, 9.2, 7, 8) + '<circle cx="12" cy="12" r="3"/>'],
  ['code', 'Code', 'code </>, software, programming, technology',
    '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15"/>'],
  ['rocket', 'Rocket', 'rocket, startup, rapid growth, launch',
    '<path d="M12 2.5c3 2 4.5 5.5 4.5 9.5v4.5h-9V12c0-4 1.5-7.5 4.5-9.5z"/><circle cx="12" cy="9.5" r="1.8"/><path d="M7.5 13l-3 3v3.5l3-1.5M16.5 13l3 3v3.5l-3-1.5"/><path d="M10 19c0 1.2.8 2 2 2.5.9-.4 2-1.3 2-2.5"/>'],
  ['megaphone', 'Megaphone', 'megaphone, marketing, advertising',
    '<path d="M3.5 10v4a1.5 1.5 0 0 0 1.5 1.5h2L16 20V4L7 8.5H5A1.5 1.5 0 0 0 3.5 10z"/><path d="M7 15.5l1.5 5h2.5l-1-4M19 9.5a3.5 3.5 0 0 1 0 5"/>'],
  ['target', 'Target', 'target with arrow, goals, focus, strategy',
    '<circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4.5"/><circle cx="11" cy="13" r="1"/><path d="M11 13l8.5-8.5M16.5 4.5h3v3"/>'],
  ['chat', 'Chat', 'speech bubbles, languages, communication, service',
    '<path d="M14 9.5V5.5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2V11a2 2 0 0 0 2 2h1v3l3-3h1"/><path d="M10 12.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-1v3l-3-3h-3a2 2 0 0 1-2-2z"/>'],
  ['book', 'Open book', 'open book, education, courses, reading',
    '<path d="M12 6.5c-1.8-1.6-4.4-2.3-8.5-2v14c4.1-.3 6.7.4 8.5 2 1.8-1.6 4.4-2.3 8.5-2v-14c-4.1-.3-6.7.4-8.5 2z"/><path d="M12 6.5v14"/>'],
  ['graduation_cap', 'Graduation cap', 'graduation, education, courses, training',
    '<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3V11"/><path d="M21.5 9v5"/>'],
  ['pencil', 'Pencil', 'pencil, school, design, creation',
    '<path d="M15.5 4.5l4 4L8.5 19.5l-5 1 1-5z"/><path d="M13.5 6.5l4 4"/>'],
  ['globe', 'Globe', 'globe, languages, travel, international',
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>'],
  ['star', 'Star', 'star, highlight, quality, children, success', null, () => star(12, 12.6, 9.6, 4.1)],
  // ---- home, construction, real estate
  ['home', 'Home', 'house, real estate, home, renovation',
    '<path d="M3.5 11 12 3.5l8.5 7.5"/><path d="M5.5 9.5v11h13v-11"/><path d="M10 20.5V15h4v5.5"/>'],
  ['key', 'Key', 'key, real estate, rent, security',
    '<circle cx="7.5" cy="15.5" r="4"/><path d="M10.3 12.7 20 3M16.5 6.5 19 9M14 9l2 2"/>'],
  ['building', 'Building', 'building, company, commercial property, construction company',
    '<path d="M4 21V5.5A1.5 1.5 0 0 1 5.5 4h7A1.5 1.5 0 0 1 14 5.5V21M14 10h4.5a1.5 1.5 0 0 1 1.5 1.5V21M2.5 21h19"/><path d="M7.5 8h3M7.5 11.5h3M7.5 15h3M16.5 14h.01M16.5 17.5h.01"/>'],
  ['compass', 'Compass', 'drawing compass, architecture, design',
    '<circle cx="12" cy="4.5" r="1.8"/><path d="M11.2 6.2 6 20.5M12.8 6.2 18 20.5M8.3 14.2h7.4"/>'],
  ['hammer', 'Hammer', 'hammer, construction, renovation, carpentry',
    '<path d="M11 6l3-3 5 5-3 3z"/><path d="M13.5 8.5 4.5 17.5a1.4 1.4 0 0 0 2 2l9-9"/>'],
  ['paint_roller', 'Paint roller', 'paint roller, painting, renovation, decoration',
    '<rect x="4" y="3.5" width="14" height="5" rx="1.5"/><path d="M18 6h2v5.5h-8v3"/><rect x="10.5" y="14.5" width="3" height="7" rx="1"/>'],
  ['wrench', 'Wrench', 'repair, fixing, maintenance, service',
    '<path d="M14.7 6.3a4.2 4.2 0 0 1 5.4-2.2l-3 3 .4 2.4 2.4.4 3-3a4.2 4.2 0 0 1-5.6 5.6L7.6 20.2a2 2 0 0 1-2.8-2.8z"/>'],
  ['car', 'Car', 'car, mechanical workshop, auto center, transport',
    '<path d="M5.3 16.5H4a1 1 0 0 1-1-1v-2.7a1.5 1.5 0 0 1 1.1-1.4l2.3-.7 2.3-3.3a2 2 0 0 1 1.6-.9h4.6a2 2 0 0 1 1.6.8l2.6 3.4 2.1.6a1.5 1.5 0 0 1 1.1 1.4v2.8a1 1 0 0 1-1 1h-1.3M9.7 16.5h4.6"/><path d="M6.8 10.4h10.9M12 6.5v3.9"/><circle cx="7.5" cy="16.5" r="2.2"/><circle cx="16.5" cy="16.5" r="2.2"/>'],
  // ---- retail, events, leisure
  ['hanger', 'Hanger', 'clothes hanger, fashion, clothing store, closet',
    '<path d="M12 7.8V6.4a2 2 0 1 0-2-2"/><path d="M12 7.8 3.2 14.3A1.5 1.5 0 0 0 4.1 17h15.8a1.5 1.5 0 0 0 .9-2.7z"/>'],
  ['tshirt', 'T-shirt', 't-shirt, casual fashion, uniforms',
    '<path d="M8.5 3.5 3.5 6.5l2 4 2-1v11h9v-11l2 1 2-4-5-3c-.5 1.5-2 2.5-3.5 2.5S9 5 8.5 3.5z"/>'],
  ['shopping_bag', 'Shopping bag', 'shopping bag, store, retail, online shopping',
    '<path d="M5 7.5h14l-1 13.5H6z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>'],
  ['storefront', 'Storefront', 'storefront with awning, neighborhood shop',
    '<path d="M3.5 9.5 5 4h14l1.5 5.5"/><path d="M3.5 9.5a2.8 2.8 0 0 0 5.6 0 2.8 2.8 0 0 0 5.8 0 2.8 2.8 0 0 0 5.6 0"/><path d="M5 12v8.5h14V12M10 20.5v-5h4v5"/>'],
  ['price_tag', 'Price tag', 'price tag, promotions, offers',
    '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.1 6.1a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.5"/>'],
  ['diamond', 'Diamond', 'diamond, jewelry, luxury, exclusive',
    '<path d="M6.5 4h11L21 9l-9 11.5L3 9z"/><path d="M3 9h18M9.5 4 8 9l4 11.5L16 9l-1.5-5"/>'],
  ['crown', 'Crown', 'crown, royalty, premium, best, barbershop',
    '<path d="M3.5 8l4 4 4.5-6.5 4.5 6.5 4-4-1.5 10.5h-14z"/><path d="M5.5 21h13"/>'],
  ['camera', 'Camera', 'camera, photography, video, photo shoot',
    '<path d="M4 8h3l1.5-2.5h7L17 8h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 8z"/><circle cx="12" cy="13.5" r="3.8"/>'],
  ['rings', 'Rings', 'wedding rings, marriage, engagement, romantic events',
    '<circle cx="9" cy="14.5" r="5.5"/><circle cx="15" cy="14.5" r="5.5"/><path d="M13.2 5.5l1.8-2.2 1.8 2.2-1.8 2z"/>'],
  ['balloon', 'Party balloon', 'party balloon, birthday, children\'s parties, events',
    '<path d="M12 15.5c-3.3 0-6-3.1-6-6.8S8.7 2.5 12 2.5s6 2.8 6 6.2-2.7 6.8-6 6.8z"/><path d="M11 17.5h2l-1-2z"/><path d="M12 17.5c0 1.5-1.5 2-1.5 4"/>'],
  ['gift', 'Gift', 'gift box, presents, special dates',
    '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5"/><path d="M12 8c-1.2-2.8-4.5-4-5.5-2.3C5.6 7.3 8.5 8 12 8zm0 0c1.2-2.8 4.5-4 5.5-2.3.9 1.6-2 2.3-5.5 2.3z"/>'],
  ['bed', 'Bed', 'bed, hostel, hotel, lodging, rest',
    '<path d="M3 19.5V6M3 15h18v4.5M21 15v-3a3 3 0 0 0-3-3h-7.5v6"/><circle cx="7" cy="11.2" r="2"/>'],
  ['sun', 'Sun', 'sun, summer, beach, energy, joy', null, () => '<circle cx="12" cy="12" r="4.2"/>' + rays(12, 12, 6.6, 9.4, 8)],
  ['wave', 'Wave', 'beach, surf, sea, vacation',
    '<path d="M2.5 8.5c2 0 2-2 4.5-2s2.5 2 4.5 2 2.5-2 4.5-2 2.5 2 4.5 2M2.5 13.5c2 0 2-2 4.5-2s2.5 2 4.5 2 2.5-2 4.5-2 2.5 2 4.5 2M2.5 18.5c2 0 2-2 4.5-2s2.5 2 4.5 2 2.5-2 4.5-2 2.5 2 4.5 2"/>'],
  ['mountain', 'Mountain', 'mountains, nature, tourism, adventure, trails',
    '<path d="M2.5 20 9 8.5l4 6.5 2.5-3.5 6 8.5z"/><path d="M7.3 11.8l1.7 1.2 1.6-1.3"/><circle cx="17.5" cy="6" r="2"/>'],
  ['paper_plane', 'Paper plane', 'paper airplane, travel, fast shipping, marketing',
    '<path d="M21.5 3.5 2.5 10.5l7 3 3 7z"/><path d="M9.5 13.5l12-10"/>'],
  ['guitar', 'Guitar', 'guitar, rock, live music, bar, attitude',
    '<path d="M13.4 10.6 19.8 4.2"/><path d="M18.4 2.8l2.8 2.8-1.4 1.4-2.8-2.8z"/><path d="M11.2 9.3c-1.3-.5-2.9-.2-3.9.8-.7.7-.8 1.8-1.5 2.4-.8.7-2.1.6-2.9 1.4-1.5 1.5-.9 4.3 1.2 6.4s4.9 2.7 6.4 1.2c.8-.8.7-2.1 1.4-2.9.6-.7 1.7-.8 2.4-1.5 1-1 1.3-2.6.8-3.9"/><path d="M8.3 15.7l1.4 1.4"/>'],
  ['music_note', 'Musical note', 'musical notes, music, music lessons, shows',
    '<path d="M9 18.5V5.5l11-2v13"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="17.5" cy="16.5" r="2.5"/>'],
  ['lightning', 'Lightning', 'lightning bolt, energy, speed, electricity, attitude',
    '<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/>'],
  ['clock', 'Clock', 'clock, punctuality, speed, scheduling',
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'],
  ['delivery_motorcycle', 'Delivery motorcycle', 'delivery bike, delivery, courier',
    '<circle cx="6" cy="17" r="2.8"/><circle cx="18" cy="17" r="2.8"/><path d="M8.8 17h6.5l2.2-6.2h-3.7M17.5 10.8 16 6.5h-2.5"/><path d="M3.2 12.5h6.3l1.8 2.5"/><rect x="3" y="7" width="5.5" height="5.5" rx=".9"/>'],
].map(([id, label, jev, svg, fn]) => ({ id, label, jev: `${label}: ${jev}`, svg: svg || fn() }));

export const ICONS = LIST;
export const ICON = Object.fromEntries(LIST.map((i) => [i.id, i]));

// Interface icons (not Jev choices): used in buttons/CTAs of the pieces.
export const UI = {
  whats: '<path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z"/><path d="M9.2 8.8c.2-.6.8-.8 1.1-.3l.8 1.6c.2.4 0 .7-.3 1-.3.3-.3.6-.1.9.6 1 1.4 1.8 2.4 2.4.3.2.6.2.9-.1.3-.3.6-.5 1-.3l1.6.8c.5.3.3.9-.3 1.1-1.1.5-2.6.2-4.3-1.1S8.7 10 9.2 8.8z"/>',
  delivery: iconSvg('delivery_motorcycle'), shopping_bag: iconSvg('shopping_bag'),
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
  doc: '<path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z"/><path d="M14 3.5V8h4M9 12h6M9 15.5h6"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  star: star(12, 12.6, 9.6, 4.1),
  phone: '<path d="M5.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 7.2 7.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 3.5 5.5a2 2 0 0 1 2-2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
  heart: '<path d="M12 20.3s-8-4.7-8-10.5A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 8 2.4c0 5.8-8 10.5-8 10.5z"/>',
  comment: '<path d="M20.5 12a8.5 8.5 0 0 1-12.4 7.5L3.5 20.5l1.2-4.1A8.5 8.5 0 1 1 20.5 12z"/>',
  send: '<path d="M21.5 3.5 2.5 10.5l7 3 3 7z"/><path d="M9.5 13.5l12-10"/>',
  save: '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>',
};
function iconSvg(id) { const i = LIST.find((x) => x.id === id); return i ? i.svg : ''; }

export function svgIcon(body, { size = 24, stroke = 'currentColor', width = 1.8, fill = 'none', cls = '', extra = '' } = {}) {
  return `<svg class="${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${body}</svg>`;
}
