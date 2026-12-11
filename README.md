# Shubh's Botanical Atelier — Premium Plants Store

Curated & Crafted by **Shubham Chourasiya**.

A responsive, editorial botanical storefront built with HTML, CSS, vanilla JavaScript, and optional Node.js / Express + MySQL backend. Designed with forest-green, warm ivory, sage, and botanical-gold accents, expressive calligraphy (`Pinyon Script` & `Italianno`), editorial serif typography (`Cormorant Garamond`), smooth GPU-accelerated animations, and **100% pure living plant products** with exact botanical names, care info, and matched photography.

## Plant Categories & Collection
- **Indoor Plants**: Monstera Deliciosa (*Monstera deliciosa*), Golden Pothos (*Epipremnum aureum*), Calathea Orbifolia (*Goeppertia orbifolia*)
- **Succulents**: Echeveria Elegans (*Echeveria elegans*), Jade Plant (*Crassula ovata*), String of Pearls (*Curio rowleyanus*), Aloe Vera (*Aloe barbadensis miller*)
- **Statement Plants**: Fiddle Leaf Fig (*Ficus lyrata*), Variegated Rubber Plant (*Ficus elastica 'Tineke'*)
- **Air Purifying**: Snake Plant (*Dracaena trifasciata*), ZZ Plant (*Zamioculcas zamiifolia*)
- **Flowering Plants**: Peace Lily (*Spathiphyllum wallisii*)

## Deploying to Vercel
`vercel.json` is pre-configured for instant deployment (`framework: null`, `outputDirectory: "."`). When deployed statically on Vercel without a MySQL server, the storefront automatically loads the curated botanical catalog (`js/plants-data.js`) and supports browsing, category filtering, botanical quick-view modals, basket management, demo sign-in, and demo checkout/orders via `localStorage`.

## Local Full-Stack Setup (Node.js + MySQL)
1. Ensure `.env` contains `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `JWT_SECRET`.
2. Run `npm install` and `npm start`.
3. Run `npm run seed:plants` once to seed all 12 living plants and 5 plant categories into MySQL.
4. Open `http://localhost:5000`.
