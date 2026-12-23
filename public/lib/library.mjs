// Option library for Realtime Designer. Every option has:
//   id      → key sent to Jev
//   label   → short name shown in the X-Ray
//   jev     → the descriptive CRITERION Jev reads (the "policy" behind the choice)
//   ...     → design data used by the renderers (never read by Jev)
// Jev chooses; the code only looks up the chosen option here. No "word → option" rule exists in the app.

// ------------------------------------------------------------------ understanding
export const SEGMENTS = [
  ['burger_shop', 'Burger shop', 'Hamburger joint or snack bar: handmade burgers, smash burgers, snacks'],
  ['pizzeria', 'Pizzeria', 'Pizzeria: wood-fired pizza, pizza slices or pizza delivery'],
  ['fried_chicken', 'Fried chicken', 'Fried chicken or rice-bowl restaurant: crispy chicken, ayam goreng, ayam geprek, chicken rice bowls with sambal'],
  ['restaurant', 'Restaurant', 'Restaurant or bistro: lunch, dinner, home cooking or self-service cuisine'],
  ['coffee_shop', 'Coffee shop', 'Coffee shop or bakery: specialty coffee, bread, brunch, afternoon snack'],
  ['confectionery', 'Confectionery', 'Confectionery or sweets: cakes, sweets, brigadeiro, party orders'],
  ['healthy_food', 'Healthy food', 'Healthy food: fitness lunches, vegan, low carb, acai, natural juices'],
  ['bar', 'Bar and brewery', 'Bar, pub or brewery: coffee, drinks, snacks, happy hour, live music'],
  ['events', 'Events and celebrations', 'Events and parties: buffet, decoration, weddings, children\'s parties, ceremonies'],
  ['lodging', 'Guesthouse', 'Hostel, hotel, inn or holiday home; sightseeing and tours'],
  ['photography', 'Photography', 'Photographer or videomaker: photo shoots, weddings, events, filming'],
  ['fashion', 'Fashion', 'Clothing, fashion, footwear or accessories shop; boutique or online store'],
  ['aesthetic_clinic', 'Aesthetic clinic', 'Aesthetic clinic: facial and body treatments, harmonization, laser'],
  ['beauty_salon', 'Beauty salon', 'Beauty salon: hair, coloring, blowout, nails, makeup, eyebrows'],
  ['barbershop', 'Barbershop', 'Barbershop: men\'s cut, beard, razor, male grooming'],
  ['dentistry', 'Dentistry', 'Dentist or dental clinic: whitening, implants, braces'],
  ['health_clinic', 'Medical clinic and physical therapy', 'Medical clinic or physical therapy: consultations, examinations, rehabilitation'],
  ['psychology', 'Psychology', 'Psychologist or therapist: therapy, mental health, online care'],
  ['nutrition', 'Nutrition', 'Nutritionist: diet, weight loss, food re-education'],
  ['gym', 'Gym', 'Gym, CrossFit, personal trainer, functional training or martial arts'],
  ['wellness', 'Yoga, pilates and spa', 'Yoga, pilates, meditation, massage or spa: wellness and relaxation'],
  ['pet_shop', 'Pet shop', 'Pet shop or veterinary practice: pet grooming, pet food, dog and cat care'],
  ['consulting', 'B2B consulting', 'Business consultancy (B2B): management, processes, sales, strategy'],
  ['accounting', 'Accounting', 'Accounting: tax, company registration, payroll'],
  ['law', 'Law firm', 'Lawyer or law firm: labor, family, business'],
  ['marketing', 'Marketing agency', 'Digital marketing agency, social media, design, paid traffic'],
  ['technology', 'Technology', 'Technology: software, applications, systems, SaaS, IT support'],
  ['language_school', 'Language school', 'Language school: English or Spanish for children, teenagers and adults'],
  ['courses', 'Courses and mentoring', 'Courses, mentoring or info products; tutoring and test prep'],
  ['real_estate', 'Real estate', 'Real estate agency or broker: buying, selling and renting property'],
  ['architecture', 'Architecture', 'Interior architecture and design: house and space projects'],
  ['renovation', 'Renovation', 'Construction and renovation: masonry, painting, electrical, plumbing, carpentry'],
  ['auto_repair', 'Mechanical workshop', 'Mechanical workshop, auto center, muffler shop or automotive detailing'],
  ['other', 'Other business', 'Another type of business that does not fit any option above'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const PERSONALITIES = [
  ['rebel', 'Rebel', 'Rebel and bold: attitude, rock, irreverent, no fuss'],
  ['sophisticated', 'Sophisticated', 'Sophisticated and elegant: premium, refined, exquisite, discreet'],
  ['welcoming', 'Welcoming', 'Cozy and familiar: warm, neighborhood, close and caring'],
  ['fun', 'Fun', 'Fun and cheerful: humorous, colorful, light and young'],
  ['natural', 'Natural', 'Natural and conscious: healthy, organic, sustainable, calm'],
  ['specialist', 'Specialist', 'Specialist and reliable: technical, serious, precise, professional'],
  ['modern', 'Modern', 'Modern and minimalist: clean, contemporary, digital, direct'],
  ['traditional', 'Traditional', 'Traditional and artisanal: classic, with history, handmade'],
  ['energetic', 'Energetic', 'Energetic and motivating: intense, sporty, challenging'],
  ['delicate', 'Delicate', 'Delicate and romantic: soft, affectionate, sensitive'],
  ['playful', 'Playful', 'Playful and childlike: cute, creative, made for children'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const AUDIENCES = [
  ['young', 'Young people', 'Young people and university students aged 18 to 30', 'for young people'],
  ['families', 'Families', 'Families with children', 'for the whole family'],
  ['couples', 'Couples', 'Couples: date nights, special occasions', 'for couples'],
  ['women', 'Women', 'Adult women taking care of themselves', 'for women who take care of themselves'],
  ['men', 'Men', 'Adult men', 'for men'],
  ['companies', 'Companies (B2B)', 'Companies, managers and business owners (B2B)', 'for companies that want to grow'],
  ['children', 'Children', 'Children and the parents who decide for them', 'for children (and their parents)'],
  ['pet_owners', 'Pet owners', 'Dog and cat owners', 'for those who love pets'],
  ['high_income', 'High income', 'High-income and demanding customers', 'for those who demand the best'],
  ['fifty_plus', '50+', 'Mature people, 50+ and seniors', 'for those aged 50+'],
  ['general', 'General public', 'General public of the neighborhood, of all ages', 'for everyone'],
].map(([id, label, jev, for_whom]) => ({ id, label, jev, for_whom }));

export const OBJECTIVES = [
  ['sell_online', 'Sell online', 'Sell online: online shop, e-commerce'],
  ['delivery', 'Delivery', 'Receive delivery orders from WhatsApp or an app'],
  ['booking', 'Bookings', 'Make people book, consult or schedule'],
  ['quotes', 'Quotes', 'Receive quote requests'],
  ['leads', 'Capture leads', 'Capture interested contacts to sell later'],
  ['store_visits', 'Store visits', 'Lead people to visit the store or physical space'],
  ['followers', 'Grow followers', 'Gain followers and become known on social networks'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const CHANNELS = [
  ['whatsapp', 'WhatsApp', 'WhatsApp'],
  ['instagram', 'Instagram', 'Instagram and social networks'],
  ['site', 'Website / online store', 'Website or online store'],
  ['apps', 'Delivery apps', 'Delivery applications'],
  ['phone', 'Phone', 'Phone'],
  ['in_person', 'In person', 'In person: counter, shop, office or studio'],
  ['linkedin', 'LinkedIn / email', 'LinkedIn or email, company contact'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const PRICES = [
  'Popular: low price, promotions, the cheapest in the area',
  'Accessible: good value for money',
  'Medium: fair price for good quality',
  'High: premium, above average',
  'Luxury: exclusive, high-end, tailored',
];
export const PRICE_LABELS = ['popular', 'accessible', 'medium', 'premium', 'luxury'];
export const PRICE_FACTOR = [0.72, 0.86, 1, 1.35, 1.9];

export const MATURITY = [
  'Opening soon or just starting now',
  'Opened recently, less than a year ago',
  'A few years in the market',
  'Consolidated with many loyal customers',
  'Traditional, with decades of history',
];
export const MATURITY_LABELS = ['starting', 'new', 'a few years', 'consolidated', 'traditional'];
export const MATURITY_YEARS = [0, 1, 4, 10, 28];

export const ANGLES = [
  ['quality', 'Quality', 'Product or service quality: ingredients, materials, craftsmanship'],
  ['speed', 'Speed', 'Speed: fast delivery or agile service'],
  ['price', 'Price', 'Fair price, promotions, value for money'],
  ['experience', 'Experience', 'Experience: atmosphere, vibe, memorable experience'],
  ['exclusivity', 'Exclusivity', 'Exclusivity: sophistication, something unique and original'],
  ['convenience', 'Convenience', 'Convenience: easy to order, buy or book'],
  ['trust', 'Trust', 'Trust: credibility, reviews, proven experience'],
  ['results', 'Results', 'Results: the transformation or benefit a person feels'],
  ['community', 'Community', 'Community: close relationship, partnership, neighborhood'],
].map(([id, label, jev]) => ({ id, label, jev }));

// ------------------------------------------------------------------ site
export const HEROES = [
  ['split', 'Text + illustration', 'Text on the left and a large illustration on the right: classic, bold, shows the product'],
  ['central', 'Central impact', 'Huge headline centered on a strong color background: impact, attitude, promotion'],
  ['cinema', 'Cinematic', 'Dark full screen with dramatic art and text on top: nighttime, rock, striking'],
  ['editorial', 'Editorial', 'Magazine style: large serif title, very airy, fine lines: elegant and premium'],
  ['cards', 'Floating cards', 'Title with floating standout cards (note, deadline, price): dynamic and modern'],
  ['minimal', 'Minimalist', 'Minimalist: lots of empty space, short title and one button: clean, technical, serious'],
  ['playful', 'Playful', 'Colorful shapes, bubbles and stickers, round corners: cheerful, childlike, fun'],
  ['form', 'With form', 'Title on the left and contact form on the right: B2B, quotes, lead capture'],
  ['mosaic', 'Mosaic', 'Colorful mosaic of blocks with products and stamps: showcase, shop, visual menu'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const TITLES = [
  ['chicken', 'We do chicken right.', 'Bold, spicy fried chicken with a loud street-food attitude'],
  ['attitude', 'All flavor. All attitude.', 'Bold, irreverent, rock, no fuss'],
  ['volume', 'Turn it up. Dinner’s here.', 'Loud and festive, rock, night, energy'],
  ['rules', 'Breaking rules from day one.', 'Rebel and disruptive, young'],
  ['details', 'The details make all the difference.', 'Elegant, premium, refined'],
  ['memorable', 'An experience made to be remembered.', 'Sophisticated, special occasions, couples'],
  ['rare', 'For those who appreciate what is rare.', 'Luxury, exclusivity, high-end'],
  ['home', 'Made with love, like at home.', 'Homey, homemade, family'],
  ['neighborhood', 'The favorite corner of the neighborhood.', 'Neighborhood, nearby, community'],
  ['care', 'Real care, the way you deserve.', 'Attentive and human: health, beauty, services'],
  ['happy', 'Made to make your day happier.', 'Fun, cheerful, light'],
  ['smile', 'So cute it makes you smile.', 'Cute and colorful: candy, pets, children'],
  ['nature', 'The way nature made it.', 'Natural, organic, healthy'],
  ['lightness', 'Lighter for your day to day.', 'Well-being, calm, balance'],
  ['trust', 'Results you can trust.', 'Technical, serious, reliable, expert'],
  ['experts', 'Experts on what really matters.', 'Authority and experience: B2B, health, services'],
  ['solution', 'The right solution, no complications.', 'Direct and practical: services and businesses'],
  ['simple', 'Simple, quick, your way.', 'Modern, practical, digital'],
  ['future', 'The future of your business begins now.', 'Innovation, technology, business growth'],
  ['tradition', 'Tradition that runs through generations.', 'Traditional, classic, with history'],
  ['handmade', 'Handmade, the right way.', 'Handmade craftsmanship, care'],
  ['level', 'Your next level starts here.', 'Motivating, sports, overcoming'],
  ['energy', 'More energy for what matters.', 'Energy, vitality, drive'],
  ['delicacy', 'Delicacy in every detail.', 'Delicate, romantic, affectionate'],
  ['version', 'Your best version, every day.', 'Self-esteem, beauty, personal transformation'],
  ['play', 'Learning is more fun when you play.', 'Childlike and educational, playful'],
  ['adventures', 'Great adventures for small explorers.', 'Childlike, creative, adventure'],
  ['transformation', 'The transformation you were looking for.', 'Visible results, before and after'],
  ['time', 'Make time for what really matters.', 'Convenience, saving time'],
  ['craving', 'Hungry? We\'ve got you.', 'Desire and impulse: food, delivery, shopping'],
  ['longing', 'The taste you\'ve been missing.', 'Memorable food, comforting gastronomy'],
].map(([id, text, jev]) => ({ id, label: text, text, jev: `“${text}” — ${jev}` }));

export const CTAS = [
  ['order_whatsapp', 'Order on WhatsApp', 'Direct order by WhatsApp', 'whats'],
  ['order_delivery', 'Order delivery', 'Delivery or app order', 'delivery'],
  ['buy_now', 'Buy now', 'Immediate purchase in an online store', 'shopping_bag'],
  ['schedule', 'Book now', 'Book an appointment or service', 'calendar'],
  ['free_assessment', 'Book a free assessment', 'First consultation or free evaluation', 'calendar'],
  ['request_quote', 'Request a quote', 'Quote request: services, works, projects', 'doc'],
  ['talk_to_expert', 'Talk to an expert', 'Consultant conversation: complex companies and services', 'whats'],
  ['book_table', 'Book a table', 'Restaurant or bar table reservation', 'calendar'],
  ['trial_class', 'Book a trial class', 'Free trial class: schools, gyms, studios', 'calendar'],
  ['directions', 'Get directions', 'Visit to the store or physical space', 'pin'],
  ['follow', 'Follow on Instagram', 'Follow the brand on social networks', 'insta'],
  ['download', 'Download free guide', 'Free material in exchange for contact', 'doc'],
  ['view_menu', 'View the menu', 'See the full menu or catalog', 'doc'],
].map(([id, label, jev, icon]) => ({ id, label, text: label, jev: `“${label}” — ${jev}`, icon }));

export const IMAGE_STYLES = [
  ['flat', 'Colorful flat', 'Colorful flat illustration, simple and solid shapes'],
  ['line_art', 'Fine line', 'Fine and elegant line art, minimalist and sophisticated'],
  ['glass', 'Glass and glow', 'Gradients, glow and frosted glass: technological and modern'],
  ['geometric', 'Geometric', 'Geometric blocks of color, Bauhaus style: striking and organized'],
  ['retro', 'Retro', 'Retro: sunbeams, vintage halftone dots and stamps, rock and nostalgia'],
  ['organic', 'Organic', 'Organic: leaves, soft curves and blobs, natural and calm'],
  ['stickers', 'Stickers', 'Fun stickers and doodles spread around: playful and young'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const DENSITY = [
  'Very airy, very little information, minimalist',
  'Airy, only the essentials',
  'Balanced',
  'Lots of information and sections',
  'Dense, full of offers and details, retail style',
];
export const DENSITY_LABELS = ['minimum', 'airy', 'balanced', 'complete', 'dense'];

export const BUTTONS = [
  ['pill', 'Pill', 'Fully rounded pill: friendly and modern'],
  ['soft', 'Soft corners', 'Lightly rounded corners: professional and neutral'],
  ['straight', 'Straight', 'Straight corners: serious, editorial, sophisticated'],
  ['outline', 'Outline', 'Just the outline, discreet and elegant'],
  ['shadow_block', 'Hard shadow', 'Block with a hard offset shadow: retro, brutalist, bold'],
  ['gradient', 'Gradient', 'Bright gradient: technological and flashy'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const CORNERS = [
  ['sharp', 'Sharp', 'Sharp corners, square blocks: serious, editorial, architectural'],
  ['soft', 'Soft', 'Lightly rounded corners: balanced and professional'],
  ['round', 'Very round', 'Well-rounded corners: friendly, cute, fun'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const TEXTURES = [
  ['none', 'Smooth', 'Smooth background, clean'],
  ['grain', 'Grain', 'Paper or film grain: handmade, vintage, authorial'],
  ['dots', 'Dots', 'Subtle dot grid: modern, graphic'],
  ['lines', 'Fine lines', 'Fine grid lines: technical, architectural, organized'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const SECTIONS = [
  ['menu', 'Menu / catalog', 'a menu or catalog of products with prices (food, shop, products)'],
  ['services', 'Services', 'a list of services or treatments offered'],
  ['plans', 'Plans and packages', 'plans, packages or monthly rates side by side'],
  ['how_it_works', 'How it works', 'step by step of how the service works, in 3 steps'],
  ['booking', 'Online booking', 'an online booking section with available times'],
  ['delivery', 'Delivery', 'a delivery section: delivery area, time and ways to order'],
  ['testimonials', 'Testimonials', 'customer testimonials'],
  ['before_after', 'Before and after', 'a visible before and after transformation (aesthetics, hair, makeover, car)'],
  ['team', 'Team', 'the team or professionals introduction'],
  ['about', 'Our story', 'the story of the brand / about us'],
  ['gallery', 'Gallery', 'a photo gallery of the space, products or finished work'],
  ['numbers', 'Numbers', 'numbers and achievements (customers served, years, rating)'],
  ['client_logos', 'Client logos', 'logos of client companies (B2B social proof)'],
  ['faq', 'FAQ', 'frequently asked questions'],
  ['location', 'Address and map', 'address, map and opening hours of a physical location'],
  ['lead_capture', 'Lead capture', 'a form to leave contact details in exchange for a coupon or free guide'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const SEALS = [
  ['rating', 'Rating', 'the customer rating (stars)'],
  ['speed', 'Speed', 'speed: delivery time or service time'],
  ['heritage', 'Heritage', 'how long the business has been around (“since…”)'],
  ['guarantee', 'Guarantee', 'a security guarantee or seal'],
].map(([id, label, jev]) => ({ id, label, jev }));

// ------------------------------------------------------------------ brand
// Palettes: bg (background), surf (surface), ink (text), muted, pri (primary), sec (secondary), acc (accent).
export const PALETTES = [
  ['dallas', 'Hot sauce red', 'Fire red, cream, maroon and mustard yellow: bold, spicy, loud street food with attitude', { bg: '#f5e3cd', surf: '#ecd3b3', ink: '#4c0016', muted: '#8a5a3a', pri: '#f91914', sec: '#ffc614', acc: '#4c0016' }],
  ['rock', 'Night rock', 'Black, red and white with a rock edge: attitude, night, show', { bg: '#0f0f10', surf: '#1b1b1d', ink: '#f4efe6', muted: '#a39e96', pri: '#e0271b', sec: '#f4efe6', acc: '#f2b705' }],
  ['terracotta', 'Terracotta and mustard', 'Warm earth tones (terracotta, mustard, cream): rustic and artisanal', { bg: '#f7efe3', surf: '#efe1cd', ink: '#3a2718', muted: '#7a6352', pri: '#c4552b', sec: '#d9a11b', acc: '#6b3f24' }],
  ['italian', 'Italian canteen', 'Tomato red, basil green and cream: Italian canteen, pizza, pasta, tradition', { bg: '#fbf6ec', surf: '#f2e7d3', ink: '#2b1d14', muted: '#75655a', pri: '#c8321f', sec: '#2f7d4a', acc: '#e9b949' }],
  ['nude', 'Nude and gold', 'Nude, rose and gold: delicate, feminine and premium (beauty, aesthetics)', { bg: '#fbf5f2', surf: '#f3e5de', ink: '#3b2b2a', muted: '#8a7470', pri: '#b8895a', sec: '#e7c9bd', acc: '#7a4f48' }],
  ['luxury', 'Black and gold', 'Black and gold: luxury, exclusive, nocturnal and sophisticated', { bg: '#0c0b0a', surf: '#181613', ink: '#f3ede2', muted: '#a39a8c', pri: '#c9a55c', sec: '#8f7444', acc: '#efe2c4' }],
  ['wine', 'Wine and cream', 'Wine, cream and discreet gold: elegant, gastronomy, wines, couples', { bg: '#f7f0e8', surf: '#efe2d4', ink: '#2c1a1e', muted: '#7c6668', pri: '#6e1c2e', sec: '#c29d5f', acc: '#a8485a' }],
  ['sage', 'Sage and wood', 'Sage green, cream and wood: natural, calm, organic, well-being', { bg: '#f3f1e7', surf: '#e5e5d4', ink: '#273327', muted: '#66705f', pri: '#6f8a63', sec: '#c7b08b', acc: '#3f5a3a' }],
  ['mint', 'Fresh mint', 'Mint green, white and a coral touch: fresh, light, healthy, nutrition', { bg: '#f5fdf9', surf: '#dff5ea', ink: '#11382c', muted: '#50705f', pri: '#13a574', sec: '#ff8f70', acc: '#9ae3c3' }],
  ['tropical', 'Tropical', 'Leaf green, orange and pink: tropical, vibrant, beach and acai', { bg: '#fff9ef', surf: '#fdebd3', ink: '#173029', muted: '#5b6d66', pri: '#0e8a5f', sec: '#ff8a3d', acc: '#ff5c8a' }],
  ['coffee', 'Coffee and caramel', 'Coffee brown, cream and caramel: cozy, coffee shop, bakery', { bg: '#f6eee3', surf: '#ecdecb', ink: '#3b2620', muted: '#7d665a', pri: '#6f4a35', sec: '#d49a5c', acc: '#9c6b3f' }],
  ['pastel', 'Sweet pastel', 'Pastel tones (lilac, peach, mint): soft, sweet, confectionery, delicate', { bg: '#fdf8fb', surf: '#f4e8f3', ink: '#4a3a52', muted: '#8c7c93', pri: '#9a6bd6', sec: '#ffcfb3', acc: '#8fd6b6' }],
  ['candy', 'Toy colors', 'Bright and cheerful colors (pink, yellow, blue): childlike, fun, playful', { bg: '#fffaf0', surf: '#fff0cf', ink: '#2b2d42', muted: '#6b6f86', pri: '#ff4f8b', sec: '#ffc83d', acc: '#36b8f0' }],
  ['clinical', 'Clinical blue', 'Light blue and white: clean, hygienic, health, dentistry, clinic', { bg: '#f7fbff', surf: '#e6f1fc', ink: '#0b2540', muted: '#54708e', pri: '#2477d6', sec: '#7fd0f5', acc: '#19b39a' }],
  ['lavender', 'Lavender calm', 'Lavender and ash blue: calm, welcoming, therapy, psychology', { bg: '#f8f7fc', surf: '#eceaf7', ink: '#2c2944', muted: '#6d6a86', pri: '#6c5fc7', sec: '#b8b0ea', acc: '#e7a3b8' }],
  ['corporate', 'Corporate blue', 'Sea blue, white and light blue: trust, corporate, B2B, finance', { bg: '#ffffff', surf: '#eff4fb', ink: '#0f1f3a', muted: '#5b6b85', pri: '#1d3b8b', sec: '#0ea5e9', acc: '#f5b301' }],
  ['night', 'Blue night and gold', 'Golden blue night: sober, premium, law, finance, consulting', { bg: '#0c1726', surf: '#14243b', ink: '#eef2f7', muted: '#9aa8bb', pri: '#c9a66b', sec: '#2c4a70', acc: '#e8d5ae' }],
  ['forest', 'Classic green', 'Dark green and ivory: traditional, sober, reliable, classic', { bg: '#f7f5ee', surf: '#ebe8dc', ink: '#1e2b24', muted: '#5e6b63', pri: '#1f4d3a', sec: '#b89b5e', acc: '#7a9a7e' }],
  ['neon', 'Graphite neon', 'Dark graphite with neon green: technology, innovation, games, futuristic', { bg: '#0b0f14', surf: '#141b24', ink: '#e8f0f5', muted: '#8b9bab', pri: '#3bf08a', sec: '#22d3ee', acc: '#a78bfa' }],
  ['creative', 'Creative purple', 'Vibrant purple and yellow: creative, young, agency, digital marketing', { bg: '#faf7ff', surf: '#efe7ff', ink: '#1d1033', muted: '#625a78', pri: '#6d28d9', sec: '#fbbf24', acc: '#ec4899' }],
  ['coral', 'Petrol and coral', 'Petrol blue with coral: modern, creative, modern health, young', { bg: '#f5fafa', surf: '#e1efef', ink: '#0f2e33', muted: '#52696c', pri: '#0f5f68', sec: '#ff7a59', acc: '#f4c95d' }],
  ['energy', 'Orange energy', 'Vibrant orange and black: energy, sport, intensity, gym', { bg: '#101010', surf: '#1c1c1c', ink: '#fafafa', muted: '#a3a3a3', pri: '#ff6b13', sec: '#ffd23f', acc: '#ff9a4d' }],
  ['yellow', 'Yellow and black', 'Strong yellow and black: flashy, popular, promotions, construction, workshop', { bg: '#fffdf3', surf: '#fff2bf', ink: '#141414', muted: '#5a5a4a', pri: '#ffcc00', sec: '#141414', acc: '#e8491d' }],
  ['pink', 'Pink night', 'Pink and black: bold, fashion, young beauty, nightlife', { bg: '#0e0a0d', surf: '#1c1219', ink: '#fbeef5', muted: '#b394a6', pri: '#ff2e88', sec: '#ffd1e6', acc: '#9b5cff' }],
  ['mediterranean', 'Mediterranean', 'Cobalt blue, white and lemon yellow: fresh, summer, beach, guesthouse', { bg: '#fbfbf7', surf: '#e9effb', ink: '#13233f', muted: '#56627a', pri: '#1f4fd1', sec: '#f5d547', acc: '#37a3d9' }],
  ['retro', 'Retro 70s', 'Burnt orange, mustard and brown: retro 70s, vintage, cool', { bg: '#f4e9d3', surf: '#eadab9', ink: '#3a2616', muted: '#7a634b', pri: '#cf5a1e', sec: '#e3a72f', acc: '#7a3e12' }],
  ['mono', 'Black and white', 'Minimalist black and white: modern, architecture, photography, conceptual fashion', { bg: '#ffffff', surf: '#f1f1f1', ink: '#111111', muted: '#6b6b6b', pri: '#111111', sec: '#bdbdbd', acc: '#8a8a8a' }],
].map(([id, label, jev, colors]) => ({ id, label, jev: `${label}: ${jev}`, colors }));

// Font pairs. System stacks + 20 free embedded families (public/fonts/, declared in fontFaceCSS).
export const FONTS = [
  // studio-owned fonts (OFL, in /fonts): the look is the same on any computer or phone
  ['didone', 'Magazine didone', 'High-contrast didone serif, fashion magazine type + fine sans: luxury, sophistication, premium aesthetics, weddings',
    { display: '"Bodoni Moda", "Bodoni 72", Didot, Georgia, serif', display_weight: 500, body: 'Jost, "Avenir Next", "Segoe UI", sans-serif', logo: '"Bodoni Moda", "Bodoni 72", Didot, Georgia, serif', logo_weight: 500, tracking: '0', letter_spacing: '0.06em', uppercase: false, name: 'Bodoni Moda + Jost', embedded: ['bodoni', 'jost'] }],
  ['editorial', 'Editorial serif', 'Modern editorial serif with charming italics + clean sans: elegant and contemporary, authorial cuisine, architecture',
    { display: '"Instrument Serif", "Iowan Old Style", Georgia, serif', display_weight: 400, body: 'Outfit, "Avenir Next", "Segoe UI", sans-serif', logo: '"Instrument Serif", "Iowan Old Style", Georgia, serif', logo_weight: 400, tracking: '-0.01em', letter_spacing: '0.01em', uppercase: false, name: 'Instrument Serif + Outfit', embedded: ['instrument', 'outfit'], italic: true }],
  ['streetfood', 'Street food poster', 'Tall condensed poster type in all caps + friendly rounded sans: bold, spicy, loud street food with attitude',
    { display: 'Anton, Impact, "Arial Narrow Bold", sans-serif', display_weight: 400, body: 'Nunito, "Segoe UI", sans-serif', logo: 'Anton, Impact, "Arial Narrow Bold", sans-serif', logo_weight: 400, tracking: '0.005em', letter_spacing: '0.03em', uppercase: true, name: 'Anton + Nunito', embedded: ['anton', 'nunito'] }],
  ['poster', 'Condensed poster', 'Heavy condensed in a high block, gig poster style: rock, sport, energy, promotions',
    { display: 'Anton, Impact, "Arial Narrow Bold", sans-serif', display_weight: 400, body: 'Archivo, "Helvetica Neue", Arial, sans-serif', logo: 'Anton, Impact, "Arial Narrow Bold", sans-serif', logo_weight: 400, tracking: '0.01em', letter_spacing: '0.04em', uppercase: true, name: 'Anton + Archivo', embedded: ['anton', 'archivo'] }],
  ['geometric', 'Modern geometric', 'Modern and clean geometric: technology, startups, architecture, contemporary brands',
    { display: 'Outfit, Futura, "Century Gothic", sans-serif', display_weight: 700, body: 'Outfit, "Avenir Next", "Segoe UI", sans-serif', logo: 'Outfit, Futura, "Century Gothic", sans-serif', logo_weight: 700, tracking: '-0.02em', letter_spacing: '0.02em', uppercase: false, name: 'Outfit', embedded: ['outfit'] }],
  ['technical', 'Technical grotesque', 'Technical grotesque with monospaced details: technology, data, software, digital agencies',
    { display: '"Space Grotesk", "Helvetica Neue", Arial, sans-serif', display_weight: 700, body: '"Space Grotesk", "Helvetica Neue", Arial, sans-serif', logo: '"Space Grotesk", "Helvetica Neue", Arial, sans-serif', logo_weight: 700, tracking: '-0.02em', letter_spacing: '0', uppercase: false, name: 'Space Grotesk + Space Mono', embedded: ['space', 'spacemono'], mono: true }],
  ['humanist', 'Cosy humanist', 'Soft and welcoming humanist: health, clinics, psychology, education, families',
    { display: 'Figtree, "Avenir Next", "Segoe UI", sans-serif', display_weight: 700, body: 'Figtree, "Avenir Next", "Segoe UI", sans-serif', logo: 'Figtree, "Avenir Next", "Segoe UI", sans-serif', logo_weight: 700, tracking: '-0.01em', letter_spacing: '0.02em', uppercase: false, name: 'Figtree', embedded: ['figtree'] }],
  ['rounded', 'Cute round', 'Round and cute, with a toy feel: children, pets, candy, fun',
    { display: 'Nunito, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif', display_weight: 800, body: 'Nunito, "Segoe UI", "Trebuchet MS", sans-serif', logo: 'Nunito, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif', logo_weight: 900, tracking: '-0.01em', letter_spacing: '0.01em', uppercase: false, name: 'Nunito', embedded: ['nunito'] }],
  ['script', 'Handmade cursive', 'Handmade cursive lettering + warm serif: confectionery, coffee, artisanal, affectionate, romantic',
    { display: 'Fraunces, "Iowan Old Style", Georgia, serif', display_weight: 700, body: 'Jost, "Avenir Next", "Segoe UI", sans-serif', logo: '"Dancing Script", SignPainter, "Snell Roundhand", cursive', logo_weight: 700, tracking: '0', letter_spacing: '0', uppercase: false, name: 'Dancing Script + Fraunces', embedded: ['dancing', 'fraunces', 'jost'], script_logo: true }],
  ['slab', 'Sign slab', 'Robust slab serif sign lettering: workshop, construction, brewery, barbecue, rustic',
    { display: '"Zilla Slab", Rockwell, "Roboto Slab", serif', display_weight: 700, body: 'Figtree, "Segoe UI", sans-serif', logo: '"Zilla Slab", Rockwell, "Roboto Slab", serif', logo_weight: 700, tracking: '0', letter_spacing: '0.03em', uppercase: false, name: 'Zilla Slab + Figtree', embedded: ['zilla', 'figtree'] }],
  ['vintage', 'Vintage lettering', 'Vintage wide lettering + typewriter body: classic barbershop, tradition, retro',
    { display: 'Cinzel, Copperplate, Georgia, serif', display_weight: 700, body: '"Courier Prime", "Courier New", monospace', logo: 'Cinzel, Copperplate, Georgia, serif', logo_weight: 700, tracking: '0.04em', letter_spacing: '0.1em', uppercase: true, name: 'Cinzel + Courier Prime', embedded: ['cinzel', 'courier'], typewriter: true }],
  ['classic', 'Classic serif', 'Classic book serif: tradition, trust, law, accounting, offices',
    { display: '"Crimson Pro", "Iowan Old Style", Georgia, serif', display_weight: 700, body: '"Crimson Pro", Charter, Georgia, serif', logo: '"Crimson Pro", "Iowan Old Style", Georgia, serif', logo_weight: 700, tracking: '-0.005em', letter_spacing: '0.04em', uppercase: false, name: 'Crimson Pro', embedded: ['crimson'] }],
  ['spa', 'Soft sensorial', 'Soft, light and sensory sans with contrast: spa, natural cosmetics, wellness, yoga',
    { display: 'Marcellus, Optima, Candara, serif', display_weight: 400, body: 'Jost, Optima, "Segoe UI", sans-serif', logo: 'Marcellus, Optima, Candara, serif', logo_weight: 400, tracking: '0.01em', letter_spacing: '0.12em', uppercase: true, name: 'Marcellus + Jost', embedded: ['marcellus', 'jost'] }],
  ['grotesque', 'Swiss grotesque', 'Neutral Swiss grotesque, strong and direct: corporate, consulting, B2B, real estate',
    { display: 'Archivo, "Helvetica Neue", Arial, sans-serif', display_weight: 800, body: 'Archivo, "Helvetica Neue", Arial, sans-serif', logo: 'Archivo, "Helvetica Neue", Arial, sans-serif', logo_weight: 800, tracking: '-0.035em', letter_spacing: '-0.01em', uppercase: false, name: 'Archivo', embedded: ['archivo'] }],
  ['brutalist', 'Brutalist mono', 'Monospaced brutalist style, with a visible grid: creative studio, urban fashion, gallery, technology with attitude',
    { display: '"Space Mono", "Courier New", monospace', display_weight: 700, body: 'Archivo, "Helvetica Neue", Arial, sans-serif', logo: '"Space Mono", "Courier New", monospace', logo_weight: 700, tracking: '-0.02em', letter_spacing: '0.02em', uppercase: true, name: 'Space Mono + Archivo', embedded: ['spacemono', 'archivo'], mono: true }],
  ['retro', 'Retro 70s', 'Retro round display, 1970s sign lettering: cafeteria, ice cream shop, surfing, games, nostalgic fun',
    { display: 'Righteous, "Arial Rounded MT Bold", sans-serif', display_weight: 400, body: 'Figtree, "Segoe UI", sans-serif', logo: 'Righteous, "Arial Rounded MT Bold", sans-serif', logo_weight: 400, tracking: '0', letter_spacing: '0.02em', uppercase: false, name: 'Righteous + Figtree', embedded: ['righteous', 'figtree'] }],
  ['artistic', 'Artistic expression', 'Expressive, wide and bold sans: design studio, authorial architecture, conceptual fashion, gallery, young and artistic brand',
    { display: 'Syne, "Helvetica Neue", Arial, sans-serif', display_weight: 800, body: 'Jost, "Segoe UI", sans-serif', logo: 'Syne, "Helvetica Neue", Arial, sans-serif', logo_weight: 800, tracking: '-0.02em', letter_spacing: '0', uppercase: false, name: 'Syne + Jost', embedded: ['syne', 'jost'] }],
  ['handwritten', 'Casual handwriting', 'Casual handwriting, ticket lettering: neighborhood coffee shop, stationery, private classes, affectionate and relaxed brand',
    { display: 'Caveat, "Segoe Print", cursive', display_weight: 700, body: 'Nunito, "Segoe UI", sans-serif', logo: 'Caveat, "Segoe Print", cursive', logo_weight: 700, tracking: '0', letter_spacing: '0', uppercase: false, name: 'Caveat + Nunito', embedded: ['caveat', 'nunito'], script_logo: true }],
].map(([id, label, jev, font]) => ({ id, label, jev: `${label}: ${jev}`, font }));

export const SHAPES = [
  ['circle', 'Circle', 'Full circle: friendly, universal'],
  ['rounded_square', 'Rounded square', 'Rounded-corner square, app icon style: modern, digital'],
  ['hexagon', 'Hexagon', 'Hexagon: technical, structured, engineering, hive'],
  ['shield', 'Shield', 'Shield or coat of arms: tradition, protection, club, classic barbershop'],
  ['seal', 'Circular seal', 'Double-ring circular seal, stamp style: handmade, vintage, brewery, coffee'],
  ['leaf', 'Organic shape', 'Organic leaf or drop shape: natural, soft, well-being'],
  ['none', 'No frame', 'No frame: just the loose icon, minimalist'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const LAYOUTS = [
  ['horizontal', 'Horizontal', 'Symbol on the left and the name next to it: classic and versatile'],
  ['stacked', 'Stacked', 'Symbol on top and name below, centered: balanced, institutional'],
  ['badge', 'Badge', 'Circular emblem with the name written around it: vintage, artisanal, club'],
  ['monogram', 'Monogram', 'Monogram with initials inside the shape + name next to it: elegant, personal, liberal professional'],
  ['signature', 'Signature', 'Big name as a signature, with the small symbol as a highlight: modern brand or author'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const LOGO_STYLES = [
  ['classic', 'Classic', 'Classic: symbol in a simple frame with the name next to it; use only when none of the other styles clearly matches the brand\'s personality'],
  ['wordmark', 'Just the name', 'Only the name (typographic logo), large and elegant, with a touch of color: minimalist, editorial, premium, modern'],
  ['block', 'Solid block', 'Solid color block with a cut-out symbol and a strong name beside it: direct, modern, delivery, retail, services'],
  ['stamp', 'Handmade stamp', 'Stamp or circular seal with worn paint texture, name curved around and stars: handmade, vintage, brewery, coffee shop, barbershop, rock'],
  ['monogram', 'Luxury monogram', 'Luxury monogram: initials inside a fine diamond and the name well spaced below: sophisticated, jewelry, fashion, premium clinic, law'],
  ['bauhaus', 'Geometric Bauhaus', 'Geometric composition of circle, colorful half-circle and square, Bauhaus style: creative, architecture, art school, bold'],
  ['poster', 'Stacked poster', 'Name stacked in huge letters, poster style, with a color band and round seal: energy, rock, sport, gym, events'],
  ['handwritten', 'Handwritten', 'Name written by hand in cursive with a brush underline: confectionery, coffee, artisanal, affectionate, romantic'],
  ['app', 'App icon', 'Application icon with gradient and a clean name next to it: technology, startup, app, fintech, digital'],
  ['organic', 'Organic', 'Organic leaf or blob shape with the symbol and a soft name: natural, well-being, plants, organic, spa'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const NAME_CASES = [
  ['uppercase', 'Uppercase', 'Uppercase, widely spaced name: strong, classic, imposing'],
  ['title_case', 'Title case', 'Name with capitalized initials: balanced and natural'],
  ['lowercase', 'Lowercase', 'Lowercase name: modern, light, relaxed'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const SLOGANS = [
  ['chicken', 'Crispy chicken. Warm rice. Since 1998.', 'Fried chicken, rice bowls, family recipe with history'],
  ['memory', 'A taste that becomes a memory.', 'Memorable and comforting food'],
  ['soul', 'Made with soul.', 'Craftsmanship and authentic'],
  ['your_day', 'Our way, your day.', 'Relaxed and close'],
  ['quality', 'Quality you can taste.', 'Quality and care'],
  ['care', 'Care you can see.', 'Health, beauty and wellness'],
  ['simple', 'Just like that.', 'Modern, practical, minimalist'],
  ['passion', 'Passion in every detail.', 'Dedication and care'],
  ['trust', 'Trust that generates results.', 'Professional and business services'],
  ['grow', 'Smart thinking that helps you grow.', 'Consulting, technology, B2B'],
  ['wellbeing', 'Real well-being.', 'Health, well-being, calm'],
  ['tradition', 'Tradition and taste forever.', 'Traditional, with history'],
  ['volume', 'High volume, high flavor.', 'Rock, attitude, memorable food'],
  ['art', 'Art, technique and care.', 'Authorial and technical work'],
  ['your_home', 'This is your home.', 'Cosy, familiar'],
  ['deserve', 'Because you deserve the best.', 'Premium and thoughtful'],
  ['energy', 'Energy that moves you.', 'Sports, energy, drive'],
  ['beauty', 'Beauty that feels like you.', 'Beauty, self-esteem'],
  ['adventure', 'Learning is an adventure.', 'Education, children'],
  ['last', 'Made to last.', 'Works, workshops, durable products'],
  ['tasty', 'Quick, easy and tasty.', 'Delivery, convenience, food'],
  ['precision', 'Precision in every detail.', 'Technical, health, engineering'],
  ['partnership', 'More than a service, a partnership.', 'Relationship with companies'],
  ['natural', 'Natural as it should be.', 'Natural, organic, healthy'],
  ['classic', 'Classic never goes out of style.', 'Classic, elegant, timeless'],
  ['moments', 'Little details, big moments.', 'Delicate, parties, special occasions'],
  ['home', 'Where you feel at home.', 'Hospitality, real estate, lodging'],
].map(([id, text, jev]) => ({ id, label: text, text, jev: `“${text}” — ${jev}` }));

// ------------------------------------------------------------------ Instagram carousels (3 carousels, 6 slides each)
// Each carousel has a role (attract, sell, relate). Jev chooses the format, the cover (hook), the selling point,
// the colors, the item, the caption and the call to action for each one; plus ONE visual style for the whole series (the feed stays cohesive).
export const POST_ROLES = [
  { number: 1, id: 'attract', label: 'presentation', jev: 'presentation carousel, to attract new followers', formats: ['manifesto', 'reasons', 'presentation', 'story'] },
  { number: 2, id: 'sell', label: 'sale', jev: 'sales carousel, to generate orders, bookings or quotes', formats: ['showcase', 'offer', 'step_by_step', 'comparison'] },
  { number: 3, id: 'relate', label: 'relationship', jev: 'relationship carousel, to build trust, engagement and win customers back', formats: ['faq', 'testimonials', 'behind_the_scenes', 'before_after', 'tip'] },
];

export const FORMATS = Object.fromEntries([
  ['manifesto', 'Manifesto', 'Brand manifesto: a strong phrase per slide, telling what the brand believes'],
  ['reasons', 'Reasons', 'Reasons for choosing the brand, one per slide, with a large number and proof at the end'],
  ['presentation', 'Presentation', 'Complete presentation: who we are, what we do, how it works and numbers'],
  ['story', 'Our story', 'The story behind the brand: how it started, behind the scenes, team and today'],
  ['showcase', 'Showcase', 'Product or service display: one per slide, with description and price'],
  ['offer', 'Offer', 'Urgent offer: promotion, what is included, how to claim it and the deadline'],
  ['step_by_step', 'Step by step', 'How to buy, order or book in 3 simple steps, with the call to action at the end'],
  ['comparison', 'Comparison', 'The usual way × our way, side by side, slide by slide'],
  ['faq', 'FAQ', 'Frequently asked questions, one per slide: raises doubts and objections'],
  ['testimonials', 'Testimonials', 'Customer testimonials with stars and average rating: social proof'],
  ['behind_the_scenes', 'Behind the scenes', 'Behind the scenes: a day in the routine, the process and the team that makes it happen'],
  ['before_after', 'Before and after', 'Before and after the transformation, with the result and a testimonial'],
  ['tip', 'Save-worthy tip', 'Educational content to save: a tip explained in parts'],
].map(([id, label, jev]) => [id, { id, label, jev }]));

export const CAROUSEL_STYLES = [
  ['editorial', 'Magazine editorial', 'Magazine editorial: large serif, fine rules, elegant numbering and very airy'],
  ['impact', 'Impact poster', 'Impact poster: giant typography, saturated color, strong contrast and bold cuts'],
  ['minimal', 'Swiss minimalist', 'Swiss minimalist: rigid grid, left aligned, no ornaments, only typography and color'],
  ['collage', 'Fun collage', 'Fun collage: stickers, cut-out shapes, hand-drawn arrows and slight rotation'],
  ['luxury', 'Discreet luxury', 'Discreet luxury: deep background or cream, fine gold details, well-spaced letters'],
  ['tech', 'Data and precision', 'Data and precision: technical grid, large numbers, charts and line icons'],
].map(([id, label, jev]) => ({ id, label, jev }));

// Covers (hooks) with placeholders. {x} = placeholder; {in_city} disappears when there is no city.
export const HOOKS = [
  // role 1 — attract
  ['arrived', 1, '{name} has arrived{in_city}!', 'Announces arrival or opening, with excitement', ['presentation']],
  ['nice_to_meet', 1, 'Nice to meet you, {name}.', 'Nice and direct presentation of the brand', ['presentation', 'manifesto']],
  ['meet', 1, 'Meet {name} in 6 slides', 'Invitation to get to know the whole brand', ['presentation', 'story']],
  ['more_than', 1, 'Come for the {product}. Stay for the experience.', 'Provocative contrast: goes beyond the product', ['manifesto']],
  ['commitment', 1, 'Our commitment: {angle}.', 'Manifesto and brand commitment', ['manifesto']],
  ['we_believe', 1, 'What we believe', 'Manifesto: brand values, one per slide', ['manifesto']],
  ['secret', 1, '{Angle}.', 'Reveals the selling point and creates curiosity', ['manifesto', 'story']],
  ['reasons', 1, '3 Reasons to Choose {name}', 'List of reasons, informative and direct', ['reasons']],
  ['why', 1, 'Why do so many people come back?', 'Curiosity: explains what makes customers come back', ['reasons', 'manifesto']],
  ['how_it_began', 1, 'How did it all begin?', 'Storytelling: the origin of the brand', ['story']],
  ['behind', 1, 'Behind every detail', 'Shows behind the scenes and process', ['story']],
  ['made_for', 1, 'Made {for_audience}.', 'Speaks directly to the target audience', ['manifesto', 'reasons']],
  ['different', 1, 'It\'s different here.', 'Bold and short positioning', ['manifesto', 'reasons']],
  // role 2 — sell
  ['today_only', 2, 'Only today: {short_offer}!', 'Urgency: offer ending today', ['offer']],
  ['first_time', 2, 'First time? Get {short_offer}', 'Welcome offer for new customers', ['offer']],
  ['last_call', 2, 'Last call: {short_offer}', 'Strong urgency, end of promotion', ['offer']],
  ['price', 2, '{item} for {price}', 'Highlights the price of a product', ['showcase', 'offer']],
  ['craving', 2, 'Find your new favorite', 'Desire and impulse: food, delivery, products', ['showcase']],
  ['full_menu', 2, 'Our {items_lower}, slide by slide', 'Show the complete catalog or menu', ['showcase']],
  ['worth_it', 2, 'Worth every penny: {item}', 'Value for money of an item', ['showcase']],
  ['open_schedule', 2, 'Open bookings for {month}', 'Announces available times to book', ['step_by_step', 'offer']],
  ['spots_left', 2, 'Last spots of the week', 'Limited slots or openings', ['offer', 'step_by_step']],
  ['how_to', 2, 'How to order in 3 steps', 'Explains the purchase or booking path', ['step_by_step']],
  ['quote', 2, 'Free quote in 24 hours', 'Invites people to request a quote: services and businesses', ['step_by_step', 'offer']],
  ['minutes', 2, 'Your order in minutes', 'Fast delivery or service', ['step_by_step', 'showcase']],
  ['common_way', 2, 'The usual way × the {name} way', 'Side-by-side comparison with the usual way', ['comparison']],
  ['benefits', 2, 'Everything you get from {name}', 'Benefits in comparison, to convince', ['comparison', 'showcase']],
  // role 3 — relate
  ['what_they_say', 3, 'What do they say about us?', 'Customer testimonial, social proof', ['testimonials']],
  ['come_back', 3, 'You know you want to come back.', 'Short and confident social proof', ['testimonials']],
  ['thank_you', 3, '{num_sales} {num_reviews} Thank you!', 'Gratitude with a milestone number', ['testimonials']],
  ['questions', 3, 'Your doubts, answered', 'Frequently asked questions, raises questions', ['faq']],
  ['myth', 3, 'Myth or truth?', 'Debunks myths of the segment, educational', ['faq', 'tip']],
  ['did_you_know', 3, 'Did you know?', 'Educational curiosity', ['tip', 'faq']],
  ['tip', 3, 'Quick tip: {tip_title}', 'Useful content: a practical tip', ['tip']],
  ['mistake', 3, 'The mistake that almost everyone makes', 'Alerts to a common mistake, educational', ['tip']],
  ['save_post', 3, 'Save this post for later', 'Content to save, very useful', ['tip']],
  ['routine', 3, 'One day in our routine', 'Day-to-day behind the scenes', ['behind_the_scenes']],
  ['team', 3, 'Who makes it happen?', 'Presents the team and humanizes the brand', ['behind_the_scenes']],
  ['before_after', 3, 'Before and after', 'Shows the transformation', ['before_after']],
  ['transformation', 3, 'The difference a detail makes', 'Transformation focused on a detail', ['before_after', 'behind_the_scenes']],
].map(([id, role, text, jev, formats]) => ({ id, role, text, label: text, jev, formats }));

export const BACKGROUNDS = [
  ['solid', 'Solid color', 'Solid brand color, strong and direct'],
  ['gradient', 'Gradient', 'Gradient between the brand colors, vibrant'],
  ['dark', 'Dark', 'Dark and dramatic background, color highlights'],
  ['light', 'Light paper', 'Light paper background, editorial and clean'],
  ['pattern', 'Icon pattern', 'Repeated pattern with the brand icon, fun'],
  ['illustration', 'Illustration', 'Large product illustration filling the post'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const ITEM_ROLES = [
  ['best_seller', 'Best seller', 'The best-selling product or service, the flagship item', 0],
  ['premium', 'Premium', 'The most sophisticated premium product or service', 1],
  ['entry', 'Entry level', 'The most accessible entry product or service', 2],
  ['new', 'New', 'The new arrival, the launch', 3],
].map(([id, label, jev, index]) => ({ id, label, jev, index }));

export const CAPTIONS = [
  ['short', 'Short and direct', 'Short and direct, a phrase and the call to action'],
  ['story', 'Story', 'Tell a little story about the brand'],
  ['list', 'List with emojis', 'List of benefits with markers'],
  ['question', 'Question', 'Ends with a question to generate comments'],
  ['urgency', 'Urgency', 'Short-term urgency and scarcity'],
  ['educational', 'Educational', 'Educational, teaches something useful'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const POST_CTAS = [
  ['bio', 'Link in bio', 'Link in bio', '🔗'],
  ['direct', 'DM us', 'Send a direct message', '💬'],
  ['whats', 'Message us on WhatsApp', 'Message or talk on WhatsApp', '📲'],
  ['comment', 'Comment below', 'Comment on the post', '👇'],
  ['save', 'Save it for later', 'Save the post', '📌'],
  ['tag', 'Tag a friend', 'Tag friends', '👥'],
  ['schedule', 'Book via link in bio', 'Book through the link in bio', '📅'],
].map(([id, label, jev, emoji]) => ({ id, label, text: label, jev: `“${label}” — ${jev}`, emoji }));

// ------------------------------------------------------------------ offer and emojis (valid for everything)
export const OFFERS = [
  ['coupon10', '10% coupon', '10% discount on first purchase', '10% OFF', '10% discount on first purchase'],
  ['free_delivery', 'Free delivery', 'Free delivery on first order', 'free delivery', 'free delivery on first order'],
  ['free_assessment', 'Free assessment', 'First evaluation or free consultation', 'free assessment', 'the first assessment is on us.'],
  ['free_class', 'Free class', 'Free trial class', 'free class', 'a free trial class'],
  ['free_diagnosis', 'Free diagnosis', '30-minute free diagnosis or consultation', 'free diagnosis', 'a free 30-minute diagnosis'],
  ['treat', 'A little treat', 'Treat or gift on first visit', 'a treat on us', 'a special treat on the first visit'],
  ['package', 'Package discount', 'Discount when booking a package or multiple months', '15% off packages', '15% off when booking a package'],
  ['dessert', 'Free dessert', 'Dessert or drink on the house', 'free dessert', 'the dessert is on us on the first order'],
  ['none', 'No offer', 'No offer, just good service', '', ''],
].map(([id, label, jev, short, sentence]) => ({ id, label, jev, short, sentence }));

export const EMOJIS = ['No emojis: sober and formal', 'Few emojis, just one or two', 'Moderate emojis', 'Lots of emojis, very relaxed'];
export const EMOJI_LABELS = ['none', 'few', 'moderate', 'many'];


// ------------------------------------------------------------------ email marketing: master template + signature
export const EMAIL_TYPES = [
  ['welcome', 'Welcome', 'Welcome to those who have just joined the list, with the first-purchase offer'],
  ['newsletter', 'Monthly newsletter', 'Monthly newsletter with news, highlights, tips and behind the scenes'],
  ['promotion', 'Promotion', 'Promotion email: the offer, the items and the deadline, urgently'],
  ['launch', 'Launch', 'Launch of a new product or service, first-hand'],
  ['reengagement', 'Reengagement', 'Reengagement: “we miss you”, for customers who have drifted away'],
].map(([id, label, jev]) => ({ id, label, jev }));

// Subjects with placeholders; types = where they make sense (Jev chooses by looking at the text)
export const SUBJECTS = [
  ['gift', '{name}: Your welcome gift {e1:🎁}', ['welcome'], 'Welcome with gift, warm'],
  ['first', 'Your first order comes with {short_offer}', ['welcome', 'promotion'], 'Direct offer for first purchase or visit'],
  ['happy', 'It\'s good to have you around {e1:💛}', ['welcome'], 'Affectionate welcome, no offer'],
  ['month', 'What happened in {month} here {e1:✨}', ['newsletter'], 'Light and cheerful newsletter'],
  ['behind_the_scenes', 'Behind the scenes, tips and news from {month}', ['newsletter'], 'Full and informative newsletter'],
  ['tip', '{tip_title} (and more news)', ['newsletter'], 'Newsletter led by useful content'],
  ['today_only', 'Only today: {short_offer} {e1:⏰}', ['promotion'], 'Urgent one-day promotion'],
  ['final_hours', 'Last hours to grab {short_offer}', ['promotion', 'reengagement'], 'Strong urgency, end of promotion'],
  ['item', '{item0} for {price0}, just this week.', ['promotion'], 'Promotion of an item with price'],
  ['arrived', 'Just arrived: {item3} {e1:🚀}', ['launch'], 'Direct and excited launch'],
  ['first_hand', 'First look: {item3}', ['launch'], 'Exclusive launch for the list'],
  ['miss_you', 'We miss you {e1:🥺}', ['reengagement'], 'Gentle reengagement'],
  ['come_back', 'You\'ve got {short_offer} waiting.', ['reengagement'], 'Reengagement with offer'],
].map(([id, text, types, jev]) => ({ id, text, label: text, types, jev: `“${text}” — ${jev}` }));

export const EMAIL_HEADERS = [
  ['band', 'Color band', 'Name centered on a band in the brand color: strong and recognizable'],
  ['menu', 'Logo and menu', 'Logo on the left and links on the right, like a site: organized, retail'],
  ['centered', 'Big logo', 'Large centered logo on a light background: elegant, editorial'],
  ['thin_bar', 'Thin bar', 'Fine and discreet bar with symbol and name: minimalist, personal'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const EMAIL_HEROES = [
  ['illustration', 'Illustration + title', 'Large product illustration with title and button: warm display'],
  ['typographic', 'Giant title', 'Typography only: a huge title, a phrase and the button: modern and direct'],
  ['coupon', 'Featured coupon', 'Cut-out coupon with the code and the featured offer: promotion'],
  ['product', 'Product card', 'A product in a card, with description and price: launch or display'],
  ['letter', 'Personal letter', 'Short letter signed by a team member: close and human'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const EMAIL_BLOCKS = [
  ['products', 'Product grid', 'a grid with products or services and prices'],
  ['testimonial', 'Testimonial', 'a customer testimonial with stars'],
  ['steps', 'How it works', 'a track with the 3 steps of how to buy, order or book'],
  ['tip', 'Useful tip', 'a content block with a useful tip'],
  ['numbers', 'Numbers', 'a track with proof numbers (customers, rating, speed)'],
  ['deadline', 'Offer deadline', 'an offer deadline warning with a countdown'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const EMAIL_CTAS = [
  ['order', 'Place my order', 'Place an order or make a purchase'],
  ['schedule', 'Book my appointment', 'Book, consult, class or visit'],
  ['discount', 'I want my discount', 'Claim the offer or coupon'],
  ['catalog', 'See {items_lower}', 'See menu, catalog or services'],
  ['talk', 'Talk to the team', 'Talk to the team, ask questions or request a quote'],
  ['discover', 'See what\'s new', 'Discover the news or launch'],
].map(([id, text, jev]) => ({ id, text, label: text, jev: `“${text}” — ${jev}` }));

export const SIGNATURES = [
  ['classic', 'Classic', 'Classic: symbol on the left, vertical rule and details on the right: professional, versatile'],
  ['stacked', 'Stacked', 'Stacked: photo on top, name and contacts below, centered: highlighted brand'],
  ['banner', 'With banner', 'Details on the left and a promotional banner below: retail, promotions, events'],
  ['minimal', 'Minimalist', 'Minimalist: text only, name in the brand color and contacts on one line: discreet, premium'],
  ['card', 'Card', 'Card with a soft background, border and monogram: welcoming, creative'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const SIGNATURE_BANNERS = [
  ['offer', 'Offer', 'the welcome offer'],
  ['slogan', 'Slogan', 'the brand slogan'],
  ['rating', 'Rating', 'the rating and number of customers (social proof)'],
  ['booking', 'Booking invite', 'an invitation to book or request'],
  ['none', 'No banner', 'no banner: just the details'],
].map(([id, label, jev]) => ({ id, label, jev: `Signature banner with ${jev}` }));

// ------------------------------------------------------------------ display ads (IAB banner kit)
export const AD_CONCEPTS = [
  ['offer', 'Offer', 'First-purchase offer or discount'],
  ['product', 'Featured product', 'A featured product or service, with price'],
  ['brand', 'Brand', 'Brand reminder: slogan and personality'],
  ['social_proof', 'Social proof', 'Social proof: rating, customers served, testimonial'],
  ['urgency', 'Urgency', 'Urgency: last spots, today only, last hours'],
  ['local', 'Near you', 'Local business: near you, in your city'],
  ['new', 'New', 'Launch or new arrival'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const AD_TITLES = [
  ['offer_1', 'First time: {short_offer}', ['offer'], 'Clear first purchase or visit offer'],
  ['offer_2', 'Get {short_offer} today', ['offer', 'urgency'], 'Lightly urgent offer'],
  ['product_1', '{item0} for {price0}', ['product'], 'Product and price, direct'],
  ['product_2', 'Craving {product}?', ['product', 'brand'], 'Desire and impulse'],
  ['product_3', '{Angle}.', ['product', 'brand'], 'The selling point in one sentence'],
  ['brand_1', '{slogan}', ['brand'], 'The brand slogan'],
  ['brand_2', 'Come for the {product}. Stay for the experience.', ['brand'], 'Provocative contrast'],
  ['proof_1', '{num_sales} {num_reviews}', ['social_proof'], 'Milestone number as evidence'],
  ['proof_2', 'You know you want to come back.', ['social_proof', 'brand'], 'Short social proof'],
  ['urgency_1', 'Last spots of the week', ['urgency'], 'Limited openings or slots'],
  ['urgency_2', 'Only today: {short_offer}', ['urgency', 'offer'], 'One-day urgency'],
  ['local_1', '{Category} close to you{in_city}', ['local'], 'Nearby, neighborhood business'],
  ['new_1', 'New: {item3}', ['new'], 'Announces a launch'],
].map(([id, text, concepts, jev]) => ({ id, text, label: text, concepts, jev: `“${text}” — ${jev}` }));

export const AD_STYLES = [
  ['product', 'Featured product', 'Large product illustration with shadow and price tag: retail, food'],
  ['typographic', 'Typographic', 'Only giant typography and color: modern, bold, services'],
  ['split', 'Split', 'Half color with text, half illustration: balanced, professional'],
  ['coupon', 'Coupon', 'Cut-out coupon with code and offer: promotion'],
  ['premium', 'Dark premium', 'Deep background, soft glow and fine details: premium, nightlife, luxury'],
  ['testimonial', 'Testimonial', 'Testimonial card with stars and rating: trust'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const AD_CTAS = [
  ['order', 'Order now', 'Order now (delivery, purchase)'],
  ['schedule', 'Book now', 'Book an appointment or visit'],
  ['buy', 'Buy now', 'Buy online'],
  ['discount', 'I want the discount', 'Claim the offer'],
  ['learn', 'Learn more', 'Learn about the brand or service'],
  ['talk', 'Talk to us', 'Talk, ask for a quote'],
  ['see', 'See {items_lower}', 'See menu, catalog or services'],
].map(([id, text, jev]) => ({ id, text, label: text, jev: `“${text}” — ${jev}` }));

export const AD_SEALS = [
  ['free_delivery', 'Free delivery', 'Free delivery stamp'],
  ['rating', 'Top rated', 'Seal with the average customer rating'],
  ['new', 'New', 'New arrival seal'],
  ['today', 'Today only', '“Today only” urgency stamp'],
  ['guarantee', 'Guarantee', 'Guarantee or satisfaction stamp'],
  ['none', 'No stamp', 'No stamps'],
].map(([id, label, jev]) => ({ id, label, jev }));

export const AD_ANIMATIONS = [
  ['sequence', '3-frame sequence', 'Three frames in sequence: hook, product or offer, call to action'],
  ['reveal', 'Reveal', 'The title reveals itself word by word and the product enters the scene'],
  ['pulse', 'Pulsing button', 'Static piece with the button pulsing to invite the click'],
  ['static', 'Static', 'Static piece, no animation: sober'],
].map(([id, label, jev]) => ({ id, label, jev }));

// ------------------------------------------------------------------ cities (LITERAL extraction from speech)
export const CITIES = [
  ['Jakarta', 'Indonesia', 21, 'in'],
  ['Bandung', 'Indonesia', 22, 'in'],
  ['Surabaya', 'Indonesia', 31, 'in'],
  ['Bali', 'Indonesia', 361, 'in'],
  ['Yogyakarta', 'Indonesia', 274, 'in'],
  ['Semarang', 'Indonesia', 24, 'in'],
  ['Medan', 'Indonesia', 61, 'in'],
  ['Singapore', 'Singapore', 65, 'in'],
  ['Kuala Lumpur', 'Malaysia', 3, 'in'],
  ['New York', 'NY', 212, 'in'],
  ['Los Angeles', 'CA', 213, 'in'],
  ['San Francisco', 'CA', 415, 'in'],
  ['Chicago', 'IL', 312, 'in'],
  ['Austin', 'TX', 512, 'in'],
  ['Seattle', 'WA', 206, 'in'],
  ['Portland', 'OR', 503, 'in'],
  ['Toronto', 'ON', 416, 'in'],
  ['Vancouver', 'BC', 604, 'in'],
  ['London', 'UK', 20, 'in'],
  ['Manchester', 'UK', 161, 'in'],
  ['Sydney', 'NSW', 2, 'in'],
  ['Melbourne', 'VIC', 3, 'in'],
  ['Auckland', 'NZ', 9, 'in'],
  ['Tokyo', 'Japan', 3, 'in'],
].map(([name, region, area_code, preposition]) => ({ name, region, area_code, preposition }));

export const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
