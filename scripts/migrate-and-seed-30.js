const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const db = require('../config/db');

const THIRTY_PLANTS = [
  // 1-12: Existing 12 plants (preserved & enriched)
  {
    product_name: 'Monstera Deliciosa',
    botanical_name: 'Monstera deliciosa',
    category: 'Indoor Plants',
    price: 1899,
    stock: 24,
    image_url: 'images/plants/monstera-deliciosa.jpg',
    description: 'Iconic Swiss Cheese Plant prized for its glossy, naturally split tropical leaves. Loves bright, filtered light.',
    sunlight: 'Bright indirect light',
    watering: 'Every 7–10 days when top 2 inches feel dry',
    soil: 'Chunky, well-draining aroid mix with coco coir & perlite',
    humidity: 'Medium to high (50–70%)',
    difficulty: 'Easy',
    common_mistakes: 'Overwatering in heavy soil or placing in harsh afternoon sun that scorches leaves.',
    seasonal_tips: 'Feed monthly with diluted liquid fertilizer in spring/summer; reduce watering in winter.',
    gift_collections: 'Housewarming gifts,Premium plant collections',
    space_categories: 'Living room,Office'
  },
  {
    product_name: 'Fiddle Leaf Fig',
    botanical_name: 'Ficus lyrata',
    category: 'Statement Plants',
    price: 3299,
    stock: 12,
    image_url: 'images/plants/fiddle-leaf-fig.jpg',
    description: 'Architectural indoor tree with sculptural violin-shaped leaves that anchor sunlit living rooms.',
    sunlight: 'Bright filtered sunlight near an east or south window',
    watering: 'Every 7–10 days when top 2 inches of soil are dry',
    soil: 'Loamy, well-draining potting mix with bark',
    humidity: 'Moderate (45–60%)',
    difficulty: 'Moderate',
    common_mistakes: 'Moving the plant frequently or exposing it to cold AC drafts, causing leaf drop.',
    seasonal_tips: 'Rotate pot 90° every two weeks for even growth; wipe leaves with a damp cloth.',
    gift_collections: 'Housewarming gifts,Premium plant collections',
    space_categories: 'Living room'
  },
  {
    product_name: 'Snake Plant',
    botanical_name: 'Dracaena trifasciata',
    category: 'Air Purifying',
    price: 899,
    stock: 35,
    image_url: 'images/plants/snake-plant.jpg',
    description: 'Upright sword-like blades edged in warm gold. Exceptionally resilient and naturally oxygen-releasing.',
    sunlight: 'Low to bright indirect light',
    watering: 'Every 2–3 weeks; allow soil to dry completely',
    soil: 'Fast-draining cactus or succulent mix',
    humidity: 'Low to normal (30–50%)',
    difficulty: 'Effortless',
    common_mistakes: 'Overwatering, especially in low light, which leads to root rot.',
    seasonal_tips: 'Water only once a month during monsoon and winter.',
    gift_collections: 'Beginner-friendly plant gifts,Office gifts,Housewarming gifts',
    space_categories: 'Bedroom,Office,Living room,Small apartments'
  },
  {
    product_name: 'Echeveria Elegans',
    botanical_name: 'Echeveria elegans',
    category: 'Succulents',
    price: 499,
    stock: 30,
    image_url: 'images/plants/echeveria-elegans.jpg',
    description: 'Known as the Mexican Snowball, forming tight powder-blue succulent rosettes kissed with blush tips.',
    sunlight: 'Bright direct sun (4–6 hours daily)',
    watering: 'Every 10–14 days using soak-and-dry method',
    soil: 'Gritty succulent & perlite mix',
    humidity: 'Low (25–45%)',
    difficulty: 'Easy',
    common_mistakes: 'Watering directly onto the rosette leaves or keeping in dim corners.',
    seasonal_tips: 'Protect from heavy monsoon rain; give maximum morning sun in winter.',
    gift_collections: 'Birthday plant gifts,Beginner-friendly plant gifts',
    space_categories: 'Balcony,Study room,Small apartments'
  },
  {
    product_name: 'Peace Lily',
    botanical_name: 'Spathiphyllum wallisii',
    category: 'Flowering Plants',
    price: 1299,
    stock: 18,
    image_url: 'images/plants/peace-lily.jpg',
    description: 'Lush emerald foliage crowned with serene ivory-white blooms. Thrives in soft indoor shade.',
    sunlight: 'Soft indoor shade to medium indirect light',
    watering: 'Weekly; keep soil lightly moist without standing water',
    soil: 'Rich, peat-free organic potting mix',
    humidity: 'Medium to high (50–70%)',
    difficulty: 'Easy',
    common_mistakes: 'Using hard tap water with fluoride, which causes brown leaf tips.',
    seasonal_tips: 'Mist gently in dry summers and deadhead spent white spathes.',
    gift_collections: 'Housewarming gifts,Birthday plant gifts',
    space_categories: 'Bedroom,Living room,Study room'
  },
  {
    product_name: 'ZZ Plant',
    botanical_name: 'Zamioculcas zamiifolia',
    category: 'Air Purifying',
    price: 1199,
    stock: 28,
    image_url: 'images/plants/zz-plant.jpg',
    description: 'Waxy, jewel-like emerald leaflets on graceful arching stems. Forgives low light and missed waterings.',
    sunlight: 'Low to bright indirect light',
    watering: 'Every 2–3 weeks',
    soil: 'Well-draining indoor potting mix with pumice',
    humidity: 'Low to normal (30–55%)',
    difficulty: 'Effortless',
    common_mistakes: 'Overwatering its thick water-storing rhizomes.',
    seasonal_tips: 'Thrives year-round indoors; minimal feeding needed in spring.',
    gift_collections: 'Office gifts,Beginner-friendly plant gifts',
    space_categories: 'Office,Bedroom,Study room,Small apartments'
  },
  {
    product_name: 'Jade Plant',
    botanical_name: 'Crassula ovata',
    category: 'Succulents',
    price: 799,
    stock: 26,
    image_url: 'images/plants/jade-plant.jpg',
    description: 'Long-lived miniature succulent tree with woody stems and plump, glossy jade leaves.',
    sunlight: 'Bright direct to filtered sunlight',
    watering: 'Every 10–14 days when soil is dry',
    soil: 'Sandy, fast-draining succulent mix',
    humidity: 'Low (30–45%)',
    difficulty: 'Easy',
    common_mistakes: 'Keeping soil soggy or placing in deep shade.',
    seasonal_tips: 'Pinch leggy tips in spring to encourage a fuller bonsai-like canopy.',
    gift_collections: 'Housewarming gifts,Office gifts,Birthday plant gifts',
    space_categories: 'Study room,Balcony,Office,Small apartments'
  },
  {
    product_name: 'String of Pearls',
    botanical_name: 'Curio rowleyanus',
    category: 'Succulents',
    price: 899,
    stock: 19,
    image_url: 'images/plants/string-of-pearls.jpg',
    description: 'Cascading emerald tendrils strung with delicate bead-like succulent leaves for sunlit shelves.',
    sunlight: 'Bright indirect light with gentle morning sun',
    watering: 'Every 10–14 days when pearls feel slightly soft',
    soil: 'Gritty cactus mix with extra perlite',
    humidity: 'Low to moderate (30–50%)',
    difficulty: 'Moderate',
    common_mistakes: 'Watering too often or letting top of pot sit in shadow.',
    seasonal_tips: 'Bottom-water in summer to keep trailing stems dry and rot-free.',
    gift_collections: 'Birthday plant gifts,Premium plant collections',
    space_categories: 'Balcony,Living room,Small apartments'
  },
  {
    product_name: 'Golden Pothos',
    botanical_name: 'Epipremnum aureum',
    category: 'Indoor Plants',
    price: 649,
    stock: 40,
    image_url: 'images/plants/golden-pothos.jpg',
    description: 'Trailing heart-shaped leaves marbled in warm sunlight gold and forest green. Fast-growing and forgiving.',
    sunlight: 'Low to bright indirect light',
    watering: 'Every 7–10 days',
    soil: 'Standard well-draining indoor potting mix',
    humidity: 'Normal (40–60%)',
    difficulty: 'Effortless',
    common_mistakes: 'Leaving in dark rooms where variegation fades to solid green.',
    seasonal_tips: 'Trim long vines in spring and propagate cuttings in water.',
    gift_collections: 'Beginner-friendly plant gifts,Office gifts',
    space_categories: 'Study room,Office,Living room,Small apartments'
  },
  {
    product_name: 'Aloe Vera',
    botanical_name: 'Aloe barbadensis miller',
    category: 'Succulents',
    price: 549,
    stock: 32,
    image_url: 'images/plants/aloe-vera.jpg',
    description: 'Sculptural desert succulent with thick, cooling gel-rich leaves for sunny windowsills.',
    sunlight: 'Bright sunny windowsill',
    watering: 'Every 2 weeks',
    soil: 'Coarse, sandy cactus mix',
    humidity: 'Low (25–45%)',
    difficulty: 'Effortless',
    common_mistakes: 'Planting in pots without drainage holes.',
    seasonal_tips: 'Reduce watering to once every 3–4 weeks in winter.',
    gift_collections: 'Beginner-friendly plant gifts',
    space_categories: 'Balcony,Study room,Small apartments'
  },
  {
    product_name: 'Calathea Orbifolia',
    botanical_name: 'Goeppertia orbifolia',
    category: 'Indoor Plants',
    price: 1599,
    stock: 16,
    image_url: 'images/plants/calathea-orbifolia.jpg',
    description: 'Broad, velvety round leaves painted with silver-green stripes that gently fold upward at dusk.',
    sunlight: 'Gentle medium indirect light',
    watering: 'Weekly with filtered or rainwater',
    soil: 'Moist, airy mix with coco peat and bark',
    humidity: 'High (60–75%)',
    difficulty: 'Moderate',
    common_mistakes: 'Direct sun exposure or dry air causing crispy leaf edges.',
    seasonal_tips: 'Group with other plants or use a pebble tray during dry winters.',
    gift_collections: 'Premium plant collections,Birthday plant gifts',
    space_categories: 'Bedroom,Living room'
  },
  {
    product_name: 'Variegated Rubber Plant',
    botanical_name: "Ficus elastica 'Tineke'",
    category: 'Statement Plants',
    price: 1799,
    stock: 15,
    image_url: 'images/plants/variegated-rubber-plant.jpg',
    description: 'Thick, glossy variegated leaves brushed in creamy ivory, sage, and deep emerald for crisp botanical contrast.',
    sunlight: 'Bright indirect light',
    watering: 'Every 7–10 days',
    soil: 'Rich, well-draining peat & perlite mix',
    humidity: 'Moderate (45–60%)',
    difficulty: 'Easy',
    common_mistakes: 'Low light causing loss of creamy variegation.',
    seasonal_tips: 'Wipe broad leaves monthly so they photosynthesize efficiently.',
    gift_collections: 'Housewarming gifts,Premium plant collections',
    space_categories: 'Living room,Office'
  },

  // 13-30: 18 New Unique Plants (Total = 30)
  {
    product_name: 'Philodendron Birkin',
    botanical_name: "Philodendron 'Birkin'",
    category: 'Indoor Plants',
    price: 1349,
    stock: 20,
    image_url: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=800&q=80',
    description: 'Compact tropical beauty with deep forest leaves etched in crisp, creamy-white pinstripes.',
    sunlight: 'Bright indirect light',
    watering: 'Every 7 days when top inch is dry',
    soil: 'Airy aroid mix with coco chips',
    humidity: 'Medium (50–65%)',
    difficulty: 'Easy',
    common_mistakes: 'Overwatering or placing in deep shade which reduces white striping.',
    seasonal_tips: 'Feed lightly every 4 weeks during monsoon and summer.',
    gift_collections: 'Birthday plant gifts,Office gifts',
    space_categories: 'Office,Study room,Living room'
  },
  {
    product_name: 'Areca Palm',
    botanical_name: 'Dypsis lutescens',
    category: 'Air Purifying',
    price: 1499,
    stock: 22,
    image_url: 'https://images.unsplash.com/photo-1598880940080-ff9a29891b85?auto=format&fit=crop&w=800&q=80',
    description: 'Feathery, arching golden-green fronds that bring tropical resort calm and natural humidification.',
    sunlight: 'Bright filtered light',
    watering: 'Every 5–7 days; keep lightly moist',
    soil: 'Loamy, well-draining palm mix',
    humidity: 'Medium to high (50–70%)',
    difficulty: 'Easy',
    common_mistakes: 'Letting roots sit in waterlogged saucers.',
    seasonal_tips: 'Mist fronds in dry summer months to prevent brown tips.',
    gift_collections: 'Housewarming gifts,Premium plant collections',
    space_categories: 'Living room,Balcony'
  },
  {
    product_name: 'Bamboo Palm',
    botanical_name: 'Chamaedorea seifrizii',
    category: 'Air Purifying',
    price: 1399,
    stock: 18,
    image_url: 'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=800&q=80',
    description: 'Graceful, reed-like stems topped with lush emerald fronds that thrive in shaded indoor corners.',
    sunlight: 'Low to medium indirect light',
    watering: 'Every 5–7 days',
    soil: 'Rich, well-draining potting soil',
    humidity: 'Medium (45–65%)',
    difficulty: 'Easy',
    common_mistakes: 'Direct midday sun scorching its delicate fronds.',
    seasonal_tips: 'Keep away from hot air vents; trim oldest outer canes at the base.',
    gift_collections: 'Office gifts,Housewarming gifts',
    space_categories: 'Office,Living room,Bedroom'
  },
  {
    product_name: 'Spider Plant',
    botanical_name: 'Chlorophytum comosum',
    category: 'Air Purifying',
    price: 599,
    stock: 34,
    image_url: 'https://images.unsplash.com/photo-1572688484438-313a6e50c333?auto=format&fit=crop&w=800&q=80',
    description: 'Arching ribbons of ivory and sage green with charming cascading plantlets. Pet-friendly and resilient.',
    sunlight: 'Bright to medium indirect light',
    watering: 'Every 5–7 days',
    soil: 'All-purpose well-draining potting mix',
    humidity: 'Normal (40–60%)',
    difficulty: 'Effortless',
    common_mistakes: 'Using heavily chlorinated water causing brown tips.',
    seasonal_tips: 'Pot up baby spiderettes in spring to share with friends.',
    gift_collections: 'Beginner-friendly plant gifts,Birthday plant gifts',
    space_categories: 'Study room,Balcony,Small apartments'
  },
  {
    product_name: 'Bird of Paradise',
    botanical_name: 'Strelitzia nicolai',
    category: 'Statement Plants',
    price: 3499,
    stock: 9,
    image_url: 'https://images.unsplash.com/photo-1597055181300-e3633a917c9c?auto=format&fit=crop&w=800&q=80',
    description: 'Dramatic banana-like paddle leaves that lend effortless architectural grandeur to sunlit interiors.',
    sunlight: 'Bright direct to filtered sunlight',
    watering: 'Every 7 days when top 2 inches dry',
    soil: 'Rich, loamy, well-draining mix',
    humidity: 'Medium (50–65%)',
    difficulty: 'Moderate',
    common_mistakes: 'Insufficient light leading to weak, drooping stems.',
    seasonal_tips: 'Feed bi-weekly in summer; natural leaf splits are normal and healthy.',
    gift_collections: 'Premium plant collections,Housewarming gifts',
    space_categories: 'Living room,Balcony'
  },
  {
    product_name: 'Anthurium Red',
    botanical_name: 'Anthurium andraeanum',
    category: 'Flowering Plants',
    price: 1449,
    stock: 16,
    image_url: 'https://images.unsplash.com/photo-1612363148951-15f16817648f?auto=format&fit=crop&w=800&q=80',
    description: 'Glossy heart-shaped crimson spathes rising above deep emerald foliage—a long-blooming botanical jewel.',
    sunlight: 'Bright indirect light',
    watering: 'Every 6–8 days',
    soil: 'Coarse orchid bark and peat mix',
    humidity: 'High (60–75%)',
    difficulty: 'Moderate',
    common_mistakes: 'Planting in dense garden soil that suffocates aerial roots.',
    seasonal_tips: 'Mist around the plant in summer to encourage continuous blooming.',
    gift_collections: 'Birthday plant gifts,Housewarming gifts,Premium plant collections',
    space_categories: 'Living room,Bedroom'
  },
  {
    product_name: 'Syngonium Pink',
    botanical_name: 'Syngonium podophyllum',
    category: 'Indoor Plants',
    price: 749,
    stock: 27,
    image_url: 'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?auto=format&fit=crop&w=800&q=80',
    description: 'Velvety arrowhead leaves blushed in soft rose-pink and sage. Compact, cheerful, and easy to style.',
    sunlight: 'Medium to bright indirect light',
    watering: 'Every 5–7 days',
    soil: 'Light, well-draining coco-peat mix',
    humidity: 'Medium (50–65%)',
    difficulty: 'Easy',
    common_mistakes: 'Direct harsh sun bleaching the delicate pink tones.',
    seasonal_tips: 'Pinch back leggy stems in monsoon to keep a bushy silhouette.',
    gift_collections: 'Birthday plant gifts,Beginner-friendly plant gifts',
    space_categories: 'Bedroom,Study room,Small apartments'
  },
  {
    product_name: 'Boston Fern',
    botanical_name: 'Nephrolepis exaltata',
    category: 'Air Purifying',
    price: 849,
    stock: 21,
    image_url: 'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?auto=format&fit=crop&w=800&q=80',
    description: 'Lush, cascading ruffles of fresh meadow-green fronds that soften bookshelves and shaded balconies.',
    sunlight: 'Filtered shade to indirect light',
    watering: 'Every 3–4 days; keep soil evenly moist',
    soil: 'Moist, humus-rich potting mix',
    humidity: 'High (60–80%)',
    difficulty: 'Moderate',
    common_mistakes: 'Allowing the root ball to dry out completely.',
    seasonal_tips: 'Ideal for bathrooms or shaded balconies during humid monsoons.',
    gift_collections: 'Housewarming gifts',
    space_categories: 'Balcony,Bedroom'
  },
  {
    product_name: 'Parlor Palm',
    botanical_name: 'Chamaedorea elegans',
    category: 'Indoor Plants',
    price: 799,
    stock: 25,
    image_url: 'https://images.unsplash.com/photo-1600411833196-7c1f6b1a8b90?auto=format&fit=crop&w=800&q=80',
    description: 'Compact, Victorian-era tabletop palm with delicate feathery fronds suited for desks and cosy corners.',
    sunlight: 'Low to medium indirect light',
    watering: 'Every 7 days',
    soil: 'Well-draining indoor mix',
    humidity: 'Medium (45–60%)',
    difficulty: 'Easy',
    common_mistakes: 'Over-fertilizing or exposing to direct afternoon sun.',
    seasonal_tips: 'Thrives indoors all year; wipe dust gently from fronds.',
    gift_collections: 'Office gifts,Beginner-friendly plant gifts',
    space_categories: 'Office,Study room,Small apartments'
  },
  {
    product_name: 'Aglaonema Lipstick',
    botanical_name: 'Aglaonema commutatum',
    category: 'Indoor Plants',
    price: 1099,
    stock: 23,
    image_url: 'https://images.unsplash.com/photo-1632207691143-643e2a999361?auto=format&fit=crop&w=800&q=80',
    description: 'Glossy dark-green leaves rimmed in vibrant botanical crimson—brings warm colour to low-light rooms.',
    sunlight: 'Low to bright indirect light',
    watering: 'Every 7–10 days',
    soil: 'Loamy, airy potting mix',
    humidity: 'Medium (45–65%)',
    difficulty: 'Effortless',
    common_mistakes: 'Cold drafts or soggy soil.',
    seasonal_tips: 'Reduce watering in winter; keep above 15°C.',
    gift_collections: 'Office gifts,Birthday plant gifts',
    space_categories: 'Office,Living room,Bedroom'
  },
  {
    product_name: 'Money Tree',
    botanical_name: 'Pachira aquatica',
    category: 'Statement Plants',
    price: 1699,
    stock: 14,
    image_url: 'https://images.unsplash.com/photo-1604762524889-3e2fcc145683?auto=format&fit=crop&w=800&q=80',
    description: 'Hand-braided trunk crowned with five-lobed emerald leaves, traditionally gifted for prosperity.',
    sunlight: 'Bright indirect light',
    watering: 'Every 7–10 days',
    soil: 'Peat-based well-draining mix',
    humidity: 'Medium (50–65%)',
    difficulty: 'Easy',
    common_mistakes: 'Rotating too rarely or overwatering in winter.',
    seasonal_tips: 'Mist occasionally in dry weather; prune leggy shoots in spring.',
    gift_collections: 'Housewarming gifts,Office gifts,Premium plant collections',
    space_categories: 'Living room,Office'
  },
  {
    product_name: 'Haworthia Zebra',
    botanical_name: 'Haworthiopsis attenuata',
    category: 'Succulents',
    price: 449,
    stock: 38,
    image_url: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=800&q=80',
    description: 'Architectural miniature succulent with dark-green leaves striped in pearly white bands.',
    sunlight: 'Bright indirect light',
    watering: 'Every 14 days',
    soil: 'Fast-draining succulent grit',
    humidity: 'Low (25–45%)',
    difficulty: 'Effortless',
    common_mistakes: 'Watering into the center rosette.',
    seasonal_tips: 'Grows happily on study desks and sunny shelves year-round.',
    gift_collections: 'Beginner-friendly plant gifts,Office gifts',
    space_categories: 'Study room,Office,Small apartments'
  },
  {
    product_name: 'Kalanchoe Blossfeldiana',
    botanical_name: 'Kalanchoe blossfeldiana',
    category: 'Flowering Plants',
    price: 699,
    stock: 22,
    image_url: 'https://images.unsplash.com/photo-1584589167171-541ce45f1eea?auto=format&fit=crop&w=800&q=80',
    description: 'Clusters of cheerful marigold-orange and coral blooms nestled above scalloped succulent leaves.',
    sunlight: 'Bright sunlight (4+ hours)',
    watering: 'Every 10–12 days',
    soil: 'Well-draining succulent mix',
    humidity: 'Low to normal (30–50%)',
    difficulty: 'Easy',
    common_mistakes: 'Overwatering during winter dormancy.',
    seasonal_tips: 'Deadhead faded flower clusters to encourage fresh buds.',
    gift_collections: 'Birthday plant gifts,Beginner-friendly plant gifts',
    space_categories: 'Balcony,Study room,Small apartments'
  },
  {
    product_name: 'Orchid Phalaenopsis',
    botanical_name: 'Phalaenopsis',
    category: 'Flowering Plants',
    price: 2199,
    stock: 11,
    image_url: 'https://images.unsplash.com/photo-1566938064504-a379175168b3?auto=format&fit=crop&w=800&q=80',
    description: 'Sculptural moth orchid with arching stems of porcelain-white and blush blooms.',
    sunlight: 'Bright indirect light',
    watering: 'Every 7–10 days by soaking bark',
    soil: '100% coarse orchid bark & sphagnum moss',
    humidity: 'Medium to high (50–70%)',
    difficulty: 'Moderate',
    common_mistakes: 'Planting in regular soil or letting water sit in the crown.',
    seasonal_tips: 'Cooler night temperatures in winter trigger new flower spikes.',
    gift_collections: 'Premium plant collections,Birthday plant gifts,Housewarming gifts',
    space_categories: 'Living room,Bedroom'
  },
  {
    product_name: 'Rubber Plant Burgundy',
    botanical_name: "Ficus elastica 'Burgundy'",
    category: 'Statement Plants',
    price: 1649,
    stock: 17,
    image_url: 'https://images.unsplash.com/photo-1616690248297-1ec5399bf2b3?auto=format&fit=crop&w=800&q=80',
    description: 'Deep wine-burgundy, almost-black glossy leaves that bring rich moody contrast to warm ivory rooms.',
    sunlight: 'Bright indirect light',
    watering: 'Every 7–10 days',
    soil: 'Well-draining indoor potting mix',
    humidity: 'Normal (40–60%)',
    difficulty: 'Easy',
    common_mistakes: 'Overwatering in winter when growth slows.',
    seasonal_tips: 'Clean leaves gently with a damp cloth for a natural satin sheen.',
    gift_collections: 'Housewarming gifts,Premium plant collections',
    space_categories: 'Living room,Office'
  },
  {
    product_name: 'Croton Petra',
    botanical_name: 'Codiaeum variegatum',
    category: 'Statement Plants',
    price: 949,
    stock: 19,
    image_url: 'https://images.unsplash.com/photo-1599598425947-5202edd56bdb?auto=format&fit=crop&w=800&q=80',
    description: 'Vibrant painterly foliage splashed in sunset gold, marigold, and deep olive green.',
    sunlight: 'Bright direct to filtered sun',
    watering: 'Every 5–7 days',
    soil: 'Rich, well-draining potting mix',
    humidity: 'Medium (50–65%)',
    difficulty: 'Moderate',
    common_mistakes: 'Moving to a dim room, which causes colourful leaves to drop.',
    seasonal_tips: 'Thrives on sunny balconies and bright living room windows.',
    gift_collections: 'Birthday plant gifts',
    space_categories: 'Balcony,Living room'
  },
  {
    product_name: 'Dracaena Marginata',
    botanical_name: 'Dracaena reflexa var. angustifolia',
    category: 'Air Purifying',
    price: 1249,
    stock: 20,
    image_url: 'https://images.unsplash.com/photo-1614594895304-fe7116ac3b58?auto=format&fit=crop&w=800&q=80',
    description: 'Slender sculptural canes topped with spiky emerald leaves edged in muted burgundy.',
    sunlight: 'Medium to bright indirect light',
    watering: 'Every 10–14 days',
    soil: 'Well-draining indoor mix',
    humidity: 'Normal (40–55%)',
    difficulty: 'Easy',
    common_mistakes: 'Watering too frequently in low light.',
    seasonal_tips: 'Ideal tall accent for narrow corners and small apartments.',
    gift_collections: 'Office gifts,Housewarming gifts',
    space_categories: 'Office,Living room,Small apartments'
  },
  {
    product_name: 'Jasmine Sambac',
    botanical_name: 'Jasminum sambac',
    category: 'Flowering Plants',
    price: 799,
    stock: 24,
    image_url: 'https://images.unsplash.com/photo-1592150621744-aca64f48394a?auto=format&fit=crop&w=800&q=80',
    description: 'Fragrant Mogra jasmine with star-like ivory blossoms that perfume balconies at dusk.',
    sunlight: 'Full morning sun (4–6 hours)',
    watering: 'Every 3–4 days in summer',
    soil: 'Fertile, well-draining garden & compost mix',
    humidity: 'Medium (45–65%)',
    difficulty: 'Easy',
    common_mistakes: 'Keeping indoors in low light where it will not bloom.',
    seasonal_tips: 'Prune lightly after flowering and feed with organic compost.',
    gift_collections: 'Housewarming gifts,Birthday plant gifts',
    space_categories: 'Balcony'
  }
];

async function ensureColumn(conn, table, column, definition) {
  const [rows] = await conn.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column]
  );
  if (!rows.length) {
    await conn.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    console.log(`Added column ${table}.${column}`);
  }
}

(async () => {
  let conn;
  try {
    conn = await db.getConnection();
    await conn.beginTransaction();

    // 1. Safe non-destructive schema upgrades
    await ensureColumn(conn, 'products', 'botanical_name', 'VARCHAR(150) DEFAULT NULL');
    await ensureColumn(conn, 'products', 'sunlight', 'VARCHAR(150) DEFAULT NULL');
    await ensureColumn(conn, 'products', 'watering', 'VARCHAR(150) DEFAULT NULL');
    await ensureColumn(conn, 'products', 'soil', 'VARCHAR(200) DEFAULT NULL');
    await ensureColumn(conn, 'products', 'humidity', 'VARCHAR(120) DEFAULT NULL');
    await ensureColumn(conn, 'products', 'difficulty', 'VARCHAR(60) DEFAULT NULL');
    await ensureColumn(conn, 'products', 'common_mistakes', 'TEXT DEFAULT NULL');
    await ensureColumn(conn, 'products', 'seasonal_tips', 'TEXT DEFAULT NULL');
    await ensureColumn(conn, 'products', 'gift_collections', 'VARCHAR(255) DEFAULT NULL');
    await ensureColumn(conn, 'products', 'space_categories', 'VARCHAR(255) DEFAULT NULL');

    await ensureColumn(conn, 'orders', 'gift_wrap', 'TINYINT(1) NOT NULL DEFAULT 0');
    await ensureColumn(conn, 'orders', 'gift_message', 'VARCHAR(255) DEFAULT NULL');

    await conn.query(
      `ALTER TABLE orders MODIFY COLUMN order_status ENUM('pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled') DEFAULT 'pending'`
    );

    // 2. Ensure 5 categories exist
    const [catRows] = await conn.query('SELECT category_id, category_name FROM categories');
    const catMap = {};
    for (const c of catRows) catMap[c.category_name.toLowerCase()] = c.category_id;

    for (const p of THIRTY_PLANTS) {
      if (!catMap[p.category.toLowerCase()]) {
        const [r] = await conn.execute('INSERT INTO categories (category_name) VALUES (?)', [p.category]);
        catMap[p.category.toLowerCase()] = r.insertId;
      }
    }

    // 3. Upsert all 30 plants without deleting existing ones
    const [existingRows] = await conn.query('SELECT product_id, product_name FROM products');
    const existingMap = {};
    for (const row of existingRows) {
      existingMap[row.product_name.toLowerCase()] = row.product_id;
    }

    let updated = 0;
    let inserted = 0;
    for (const p of THIRTY_PLANTS) {
      const catId = catMap[p.category.toLowerCase()];
      const existingId = existingMap[p.product_name.toLowerCase()];
      if (existingId) {
        await conn.execute(
          `UPDATE products SET
            category_id=?, description=?, price=?, stock=?, image_url=?,
            botanical_name=?, sunlight=?, watering=?, soil=?, humidity=?,
            difficulty=?, common_mistakes=?, seasonal_tips=?, gift_collections=?, space_categories=?
           WHERE product_id=?`,
          [
            catId, p.description, p.price, p.stock, p.image_url,
            p.botanical_name, p.sunlight, p.watering, p.soil, p.humidity,
            p.difficulty, p.common_mistakes, p.seasonal_tips, p.gift_collections, p.space_categories,
            existingId
          ]
        );
        updated++;
      } else {
        await conn.execute(
          `INSERT INTO products (
            category_id, product_name, description, price, stock, image_url,
            botanical_name, sunlight, watering, soil, humidity,
            difficulty, common_mistakes, seasonal_tips, gift_collections, space_categories
          ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          [
            catId, p.product_name, p.description, p.price, p.stock, p.image_url,
            p.botanical_name, p.sunlight, p.watering, p.soil, p.humidity,
            p.difficulty, p.common_mistakes, p.seasonal_tips, p.gift_collections, p.space_categories
          ]
        );
        inserted++;
      }
    }

    await conn.commit();
    const [[{ total }]] = await conn.query('SELECT COUNT(*) AS total FROM products');
    console.log(`Migration & seed complete! Updated: ${updated}, Inserted: ${inserted}, Total products in DB: ${total}`);
  } catch (err) {
    if (conn) await conn.rollback();
    console.error('Migration failed:', err.sqlMessage || err.message);
    process.exitCode = 1;
  } finally {
    if (conn) conn.release();
    await db.end();
  }
})();
