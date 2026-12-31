// lib/seed-data/batch-03.ts
// Your ORIGINAL recipes, converted to the plate system. Ids are unchanged.
// Every part serves 2. Costs are estimates for the WHOLE part (Nairobi).

import { fixed, optionalFruit, pick } from "./batch-05";
import { ing, type SeedPlate, type SeedRecipeV2 } from "./recipe-v2";

type PartInput = Omit<
  SeedRecipeV2,
  "servings" | "difficulty" | "region" | "one_pot" | "needs_fridge" | "tags" | "plate_parts"
> &
  Partial<Pick<SeedRecipeV2, "difficulty" | "region" | "one_pot" | "needs_fridge" | "tags">>;

const part = (input: PartInput): SeedRecipeV2 => ({
  servings: 2,
  difficulty: "Easy",
  region: "Nationwide",
  one_pot: false,
  needs_fridge: false,
  tags: [],
  allergens: [],
  ...input,
});

const salt = () => ing("Salt", null, "to_taste");
const oil = (tbsp: number) => ing("Cooking oil", tbsp, "tbsp");
const frying = (ml: number) => ing("Cooking oil", ml, "ml", `${ml} ml for frying`);
const tomato = (qty: number, amount?: string) => ing("Tomato", qty, "piece", amount);
const onion = (qty = 1, amount?: string) => ing("Onion", qty, "piece", amount);
const garlic = (qty = 2) => ing("Garlic", qty, "clove", undefined, true);
const dhania = () => ing("Dhania", 1, "bunch", "a small handful", true);

export const batch03Parts: SeedRecipeV2[] = [
  part({
    id: "ugali", name: "Ugali", swahili_name: "Ugali", dish_role: "base",
    description: "Firm maize-flour ugali to eat with any stew or greens.",
    category: "Ugali", meal_type: "Dinner", one_pot: true, tags: ["One-pot", "Bachelor-friendly", "Quick"],
    prep_time_minutes: 2, cook_time_minutes: 12, cost_min_kes: 15, cost_max_kes: 25,
    audience: ["comrade", "family", "traditional"],
    ingredients: [ing("Maize flour", 2, "cup", "2 vikombe"), ing("Water", 3, "cup"), ing("Salt", null, "to_taste", undefined, true)],
    instructions: [
      "Bring the water to a rolling boil on high heat.",
      "Lower to medium. Add the flour little by little, stirring with a mwiko and pressing out lumps.",
      "Cover and cook on low heat for 3 minutes.",
      "Stir and fold firmly for 5 minutes until it pulls cleanly from the sides and smells cooked.",
    ],
  }),
  part({
    id: "fish-stew", name: "Coconut Fish Stew", swahili_name: "Samaki wa Nazi", dish_role: "protein",
    description: "Tilapia simmered in coconut milk and tomato.",
    category: "Seafood", meal_type: "Lunch", region: "Coast", one_pot: true, needs_fridge: true,
    tags: ["One-pot"], allergens: ["fish"],
    prep_time_minutes: 15, cook_time_minutes: 25, cost_min_kes: 290, cost_max_kes: 445,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Tilapia", 1, "piece", "1 medium fish"), ing("Coconut milk", 1, "cup"), tomato(2), onion(), oil(2), salt(),
      ing("Curry powder", 1, "tsp", undefined, true),
    ],
    instructions: [
      "Clean the fish, cut into 2 or 3 pieces and rub with salt.",
      "Fry the chopped onion in the oil on medium heat until soft. Add the curry powder and stir for 30 seconds.",
      "Add the chopped tomatoes and cook 5 minutes until saucy.",
      "Pour in the coconut milk and bring to a gentle simmer on low heat.",
      "Add the fish, cover and simmer 12 to 15 minutes, shaking the pan instead of stirring, until the flesh is white and flakes easily.",
    ],
  }),
  part({
    id: "samosa", name: "Beef Samosa", swahili_name: "Sambusa", dish_role: "protein",
    description: "Crisp pastry triangles filled with spiced minced beef.",
    category: "Snack", meal_type: "Snack", region: "Coast", difficulty: "Medium", needs_fridge: true,
    tags: ["Weekend"], allergens: ["gluten"],
    prep_time_minutes: 45, cook_time_minutes: 20, cost_min_kes: 120, cost_max_kes: 200,
    audience: ["street", "family"],
    ingredients: [
      ing("Wheat flour", 1, "cup"), ing("Beef mince", 100, "g"), onion(), oil(2), frying(150), salt(),
      garlic(1), ing("Curry powder", 0.5, "tsp", "1/2 tsp", true),
    ],
    instructions: [
      "Mix the flour, 2 tsp of the oil and a pinch of salt with about 1/4 cup water. Knead until smooth and rest 20 minutes.",
      "Fry the chopped onion and garlic in the rest of the oil on medium heat. Add the mince and curry powder and cook 10 minutes until browned and dry. Salt and cool completely.",
      "Keep back a spoon of dough flour mixed with water as glue. Roll 2 balls of dough into thin circles and halve them.",
      "Fold each half into a cone, fill with mince and seal the edges firmly.",
      "Heat the frying oil on medium. Fry 3 to 4 minutes, turning, until golden and crisp. Drain.",
    ],
  }),
  part({
    id: "kachumbari", name: "Kachumbari", swahili_name: "Kachumbari", dish_role: "greens",
    description: "Fresh tomato and onion salad that goes with everything.",
    category: "Salad", meal_type: "Lunch", tags: ["Quick", "Bachelor-friendly"],
    prep_time_minutes: 8, cook_time_minutes: 0, cost_min_kes: 60, cost_max_kes: 125,
    audience: ["comrade", "family", "street", "traditional"],
    ingredients: [
      tomato(2), onion(), ing("Lemon", 0.5, "piece", "1/2"), salt(), dhania(),
      ing("Chili", 1, "piece", undefined, true),
    ],
    instructions: [
      "Slice the onion finely, salt it, squeeze over the lemon and leave 5 minutes to mellow.",
      "Dice the tomatoes and chop the dhania and chili if using.",
      "Mix gently and serve straight away.",
    ],
  }),
  part({
    id: "matoke", name: "Matoke", swahili_name: "Matoke", dish_role: "base",
    description: "Green bananas stewed soft in tomato and onion.",
    category: "Main Dish", meal_type: "Dinner", region: "Central", one_pot: true, tags: ["One-pot"],
    prep_time_minutes: 15, cook_time_minutes: 35, cost_min_kes: 105, cost_max_kes: 185,
    audience: ["family", "traditional"],
    ingredients: [ing("Matoke", 4, "piece", "4 green bananas"), tomato(1), onion(), oil(2), salt(), dhania()],
    instructions: [
      "Oil your hands, peel the matoke and keep the pieces in water so they do not darken.",
      "Fry the chopped onion in the oil on medium heat until golden.",
      "Add the tomato and cook 5 minutes until saucy.",
      "Add the drained matoke, salt and 1 1/2 cups water. Cover and simmer on low heat for 25 to 30 minutes until a knife slides in easily.",
      "Mash lightly or leave whole. Add dhania.",
    ],
  }),
  part({
    id: "kenyan-tea", name: "Kenyan Chai", swahili_name: "Chai ya Maziwa", dish_role: "drink",
    description: "Strong, milky, sweet tea boiled in one sufuria.",
    category: "Beverage", meal_type: "Breakfast", one_pot: true, tags: ["One-pot", "Quick", "Bachelor-friendly"],
    allergens: ["milk"],
    prep_time_minutes: 1, cook_time_minutes: 7, cost_min_kes: 15, cost_max_kes: 65,
    audience: ["comrade", "family", "traditional"],
    ingredients: [
      ing("Water", 1, "cup"), ing("Milk", 1, "cup"), ing("Tea leaves", 2, "tsp"), ing("Sugar", 2, "tsp"),
      ing("Ginger", 1, "piece", "a small piece", true),
    ],
    instructions: [
      "Bring the water and crushed ginger to the boil on high heat.",
      "Add the tea leaves and boil 1 minute.",
      "Add the milk and simmer on medium-low for 3 to 4 minutes until deep brown, watching that it does not boil over.",
      "Strain into cups and stir in the sugar.",
    ],
  }),
  part({
    id: "mandazi-with-coconut", name: "Coconut Mandazi", swahili_name: "Mandazi ya Nazi", dish_role: "base",
    description: "Soft, lightly sweet fried dough made with coconut milk.",
    category: "Snack", meal_type: "Snack", region: "Coast", difficulty: "Medium", tags: ["Weekend"],
    allergens: ["gluten"],
    prep_time_minutes: 40, cook_time_minutes: 12, cost_min_kes: 80, cost_max_kes: 125,
    audience: ["family", "street", "traditional"],
    ingredients: [
      ing("Wheat flour", 1, "cup"), ing("Sugar", 2, "tbsp"), ing("Coconut milk", 0.25, "cup", "1/4 cup"),
      ing("Baking powder", 0.5, "tsp", "1/2 tsp"), frying(200), ing("Cardamom", 0.25, "tsp", "1/4 tsp", true),
    ],
    instructions: [
      "Mix the flour, sugar, baking powder and cardamom.",
      "Add the coconut milk and a little water, and knead into a soft dough.",
      "Cover and rest 30 minutes.",
      "Roll 1 cm thick and cut into triangles.",
      "Fry in oil on medium heat for 2 to 3 minutes per side until puffed, golden and cooked inside. Drain.",
    ],
  }),
  part({
    id: "mahamri-swahili-doughnuts", name: "Mahamri", swahili_name: "Mahamri", dish_role: "base",
    description: "Fluffy coastal doughnuts raised with yeast and coconut milk.",
    category: "Snack", meal_type: "Breakfast", region: "Coast", difficulty: "Medium", tags: ["Weekend"],
    allergens: ["gluten"],
    prep_time_minutes: 80, cook_time_minutes: 12, cost_min_kes: 85, cost_max_kes: 130,
    audience: ["family", "street", "traditional"],
    ingredients: [
      ing("Wheat flour", 1, "cup"), ing("Coconut milk", 0.25, "cup", "1/4 cup"), ing("Sugar", 2, "tbsp"),
      ing("Yeast", 0.5, "tsp", "1/2 tsp"), frying(200), ing("Cardamom", 0.25, "tsp", "1/4 tsp", true),
    ],
    instructions: [
      "Mix the flour, sugar, yeast and cardamom. Add lukewarm coconut milk and a little warm water and knead 8 minutes until soft.",
      "Cover in a warm place for about 1 hour until doubled.",
      "Divide into 2 balls, roll each 5 mm thick and cut into quarters. Rest 10 minutes.",
      "Fry in oil on medium heat for 1 to 2 minutes per side until puffed and golden. Drain.",
    ],
  }),
  part({
    id: "kenyan-beef-stew", name: "Beef Stew", swahili_name: "Mchuzi wa Nyama", dish_role: "protein",
    description: "Tender beef in a thick tomato gravy.",
    category: "Beef", meal_type: "Dinner", needs_fridge: true, tags: ["Leftover-friendly"],
    prep_time_minutes: 15, cook_time_minutes: 70, cost_min_kes: 190, cost_max_kes: 345,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Beef", 250, "g"), tomato(2), onion(), oil(2), salt(), garlic(),
      ing("Potatoes", 1, "piece", undefined, true), ing("Carrot", 1, "piece", undefined, true),
    ],
    instructions: [
      "Cut the beef into cubes. Cover with 2 cups water, add salt and simmer covered on medium-low heat for 40 to 50 minutes until easy to bite (about 20 minutes in a pressure cooker).",
      "Fry the chopped onion and garlic in the oil on medium heat until golden.",
      "Add the chopped tomatoes and cook 5 minutes until saucy.",
      "Add the beef with its stock, and the potato and carrot pieces if using.",
      "Simmer on low heat for 15 to 20 minutes until the gravy coats a spoon and any vegetables are soft.",
    ],
  }),
  part({
    id: "kienyeji-chicken-stew", name: "Kienyeji Chicken Stew", swahili_name: "Kuku wa Kienyeji", dish_role: "protein",
    description: "Free-range chicken slow-cooked in a tomato and onion gravy.",
    category: "Meat", meal_type: "Dinner", region: "Central", difficulty: "Medium", needs_fridge: true,
    tags: ["Weekend"],
    prep_time_minutes: 15, cook_time_minutes: 90, cost_min_kes: 290, cost_max_kes: 440,
    audience: ["family", "traditional"],
    ingredients: [ing("Kienyeji chicken", 350, "g"), tomato(1), onion(), oil(2), salt(), garlic(), dhania()],
    instructions: [
      "Cover the chicken with 3 cups water, add salt and simmer covered on medium-low for 45 to 60 minutes until nearly tender. Keep the stock.",
      "Drain the pieces and brown in the oil on medium-high for 5 minutes. Remove.",
      "Fry the onion and garlic in the same oil until golden, then cook the tomato until saucy.",
      "Return the chicken with 1 cup stock. Cover and simmer 25 to 30 minutes until the meat pulls from the bone and the gravy is thick. Add dhania.",
    ],
  }),
  part({
    id: "nyama-choma-grilled-meat", name: "Nyama Choma", swahili_name: "Nyama Choma", dish_role: "protein",
    description: "Charcoal-grilled beef with salt and lemon.",
    category: "Meat", meal_type: "Dinner", difficulty: "Medium", needs_fridge: true, tags: ["Weekend"],
    prep_time_minutes: 20, cook_time_minutes: 40, cost_min_kes: 265, cost_max_kes: 375,
    audience: ["street", "family", "traditional"],
    ingredients: [ing("Beef", 500, "g"), ing("Lemon", 1, "piece"), oil(1), salt()],
    instructions: [
      "Cut the beef into thick strips, rub with salt, lemon juice and oil, and rest 20 minutes.",
      "Light the jiko and wait for glowing charcoal with white ash and no flames.",
      "Grill over medium heat for 30 to 40 minutes, turning often, until browned with charred edges and cooked through.",
      "Rest 5 minutes and cut into bite-size pieces.",
    ],
  }),
  part({
    id: "bhajia-spiced-potato-fritters", name: "Bhajia", swahili_name: "Bhajia", dish_role: "base",
    description: "Thin potato slices in gram-flour batter, fried crisp.",
    category: "Snack", meal_type: "Snack", region: "Nairobi", tags: ["Quick"],
    prep_time_minutes: 15, cook_time_minutes: 20, cost_min_kes: 75, cost_max_kes: 135,
    audience: ["street", "family"],
    ingredients: [
      ing("Potatoes", 350, "g", "2 large"), ing("Gram flour", 0.5, "cup", "1/2 cup"), frying(200), salt(),
      ing("Chili powder", 0.25, "tsp", "1/4 tsp", true), ing("Turmeric", 0.25, "tsp", "1/4 tsp", true), dhania(),
    ],
    instructions: [
      "Peel the potatoes, slice 3 mm thick, soak in water, then pat very dry.",
      "Whisk the gram flour, spices, salt and dhania with about 1/3 cup water into a batter that coats a spoon.",
      "Heat the oil on medium-high until a drop of batter floats and sizzles. Dip the slices.",
      "Fry in batches for 3 to 4 minutes per side until golden, crisp and soft inside. Drain.",
    ],
  }),
  part({
    id: "mbaazi-pigeon-peas-in-coconut-sauce", name: "Mbaazi ya Nazi", swahili_name: "Mbaazi ya Nazi", dish_role: "protein",
    description: "Pigeon peas in a creamy coconut sauce.",
    category: "Beans", meal_type: "Lunch", region: "Coast", one_pot: true, tags: ["One-pot", "Batch-cook"],
    prep_time_minutes: 10, cook_time_minutes: 80, cost_min_kes: 90, cost_max_kes: 180,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Pigeon peas", 0.75, "cup", "3/4 cup"), ing("Coconut milk", 0.75, "cup", "3/4 cup"), onion(), tomato(1), salt(),
      garlic(), ing("Turmeric", 0.5, "tsp", "1/2 tsp", true),
    ],
    instructions: [
      "Sort and wash the peas, and soak overnight if you can.",
      "Boil in 3 cups water on medium heat for 50 to 60 minutes until a pea mashes easily.",
      "Add the chopped onion, tomato, garlic and turmeric and cook 5 minutes.",
      "Add the coconut milk and salt. Simmer on low heat, stirring, for 15 minutes until thick and creamy.",
    ],
  }),
  part({
    id: "kunde-cowpeas-stew", name: "Kunde Stew", swahili_name: "Kunde", dish_role: "protein",
    description: "Cowpeas simmered in tomato and onion.",
    category: "Beans", meal_type: "Lunch", tags: ["Batch-cook", "Leftover-friendly"],
    prep_time_minutes: 10, cook_time_minutes: 65, cost_min_kes: 80, cost_max_kes: 160,
    audience: ["comrade", "family", "traditional"],
    ingredients: [ing("Cowpeas", 0.75, "cup", "3/4 cup"), tomato(2), onion(), oil(2), salt(), garlic()],
    instructions: [
      "Sort and wash the cowpeas. Boil in 3 cups water on medium heat for 40 to 50 minutes until a bean mashes easily.",
      "Fry the chopped onion and garlic in the oil on medium heat until golden.",
      "Add the tomatoes and cook 5 minutes until saucy.",
      "Add the cowpeas with some liquid and salt. Simmer on low heat for 10 minutes until thick.",
    ],
  }),
  part({
    id: "maharagwe-kenyan-coconut-beans", name: "Maharagwe ya Nazi", swahili_name: "Maharagwe ya Nazi", dish_role: "protein",
    description: "Red beans in coconut milk, a Swahili favourite.",
    category: "Beans", meal_type: "Lunch", region: "Coast", one_pot: true, tags: ["One-pot", "Batch-cook"],
    prep_time_minutes: 10, cook_time_minutes: 100, cost_min_kes: 85, cost_max_kes: 175,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Beans", 0.75, "cup", "3/4 cup"), ing("Coconut milk", 0.75, "cup", "3/4 cup"), tomato(1), onion(), salt(), garlic(),
    ],
    instructions: [
      "Sort, wash and soak the beans overnight if you can.",
      "Boil in plenty of water on medium heat for 60 to 90 minutes until a bean mashes easily. Drain most of the water.",
      "Add the chopped onion, tomato and garlic and simmer 5 minutes.",
      "Add the coconut milk and salt. Simmer on low heat for 15 minutes, mashing a few beans, until thick.",
    ],
  }),
  part({
    id: "irio-mashed-peas-and-potatoes", name: "Irio", swahili_name: "Irio", dish_role: "base",
    description: "Kikuyu mash of green peas, potatoes and maize.",
    category: "Potatoes", meal_type: "Dinner", region: "Central", one_pot: true, tags: ["One-pot"],
    prep_time_minutes: 15, cook_time_minutes: 25, cost_min_kes: 40, cost_max_kes: 60,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Green peas", 0.75, "cup", "3/4 cup"), ing("Potatoes", 350, "g", "2 large"),
      ing("Boiled maize", 0.5, "cup", "1/2 cup"), oil(1), salt(),
    ],
    instructions: [
      "Peel the potatoes and cut into chunks.",
      "Boil the potatoes, peas and maize in salted water on medium heat for 20 minutes until the potatoes break easily.",
      "Drain, keeping 1/2 cup of the water.",
      "Mash with a mwiko, adding water until soft but firm, then stir in the oil.",
    ],
  }),
  part({
    id: "sukuma-wiki-omelette", name: "Sukuma Omelette", swahili_name: "Omeleti ya Sukuma", dish_role: "protein",
    description: "Eggs set over soft sukuma, tomato and onion.",
    category: "Eggs", meal_type: "Breakfast", one_pot: true, tags: ["One-pot", "Bachelor-friendly", "Quick"],
    allergens: ["eggs"],
    prep_time_minutes: 5, cook_time_minutes: 10, cost_min_kes: 115, cost_max_kes: 165,
    audience: ["comrade", "family"],
    ingredients: [ing("Eggs", 4, "piece"), ing("Sukuma wiki", 0.5, "bunch", "1/2 bunch"), tomato(1), onion(), oil(2), salt()],
    instructions: [
      "Slice the sukuma very thinly and chop the onion and tomato.",
      "Fry them in half the oil on medium heat for 5 minutes until soft and the liquid is gone.",
      "Beat the eggs with salt.",
      "Add the rest of the oil, pour in the eggs and cook on medium-low for 3 to 4 minutes until set. Fold and cook 1 minute more.",
    ],
  }),
  part({
    id: "nyama-fry", name: "Nyama Fry", swahili_name: "Nyama ya Kukaanga", dish_role: "protein",
    description: "Beef boiled tender, then fried with onions until browned.",
    category: "Beef", meal_type: "Dinner", needs_fridge: true, tags: ["Protein-rich"],
    prep_time_minutes: 10, cook_time_minutes: 60, cost_min_kes: 220, cost_max_kes: 370,
    audience: ["family", "street"],
    ingredients: [ing("Beef", 350, "g"), onion(), tomato(1), oil(2), salt(), garlic(), dhania()],
    instructions: [
      "Cut the beef into cubes. Simmer with salt and 2 cups water on medium-low for 40 minutes until tender and the water has almost dried.",
      "Fry the sliced onion and garlic in the oil on medium heat until golden.",
      "Add the beef and fry on medium-high for 8 to 10 minutes until browned at the edges.",
      "Add the tomato, cook 3 minutes and top with dhania.",
    ],
  }),
  part({
    id: "banana-pancakes", name: "Banana Pancakes", swahili_name: "Pancake za Ndizi", dish_role: "base",
    description: "Soft pancakes sweetened with ripe banana.",
    category: "Breakfast", meal_type: "Breakfast", tags: ["Quick"], allergens: ["gluten", "eggs", "milk"],
    prep_time_minutes: 10, cook_time_minutes: 12, cost_min_kes: 60, cost_max_kes: 100,
    audience: ["family", "comrade"],
    ingredients: [
      ing("Ripe bananas", 1, "piece", "1 large"), ing("Wheat flour", 0.75, "cup", "3/4 cup"),
      ing("Milk", 0.5, "cup", "1/2 cup"), ing("Eggs", 1, "piece"), ing("Baking powder", 0.5, "tsp", "1/2 tsp"),
      ing("Sugar", 2, "tsp"), oil(1),
    ],
    instructions: [
      "Mash the banana until smooth.",
      "Whisk in the egg, milk and sugar, then stir in the flour and baking powder until just mixed.",
      "Heat a lightly oiled pan on medium-low.",
      "Pour in 1/4 cup batter and cook about 2 minutes until bubbles stay open, then flip and cook 1 to 2 minutes until golden.",
    ],
  }),
];

export const batch03Plates: SeedPlate[] = [
  {
    id: "sukuma-wiki-and-rice", name: "Rice & Sukuma Wiki", swahili_name: "Mchele na Sukuma Wiki",
    description: "Fluffy rice with sukuma wiki: simple, cheap and filling.",
    category: "Rice", meal_type: "Dinner", difficulty: "Easy", servings: 2,
    prep_time_minutes: 10, cook_time_minutes: 30, audience: ["comrade", "family"],
    region: "Nationwide", one_pot: false, needs_fridge: false, tags: ["Bachelor-friendly", "Quick"],
    plate_parts: [pick("rice", "wali-mweupe"), pick("greens", "sukuma-wiki"), optionalFruit()],
  },
  {
    id: "chicken-pilau", name: "Chicken Pilau", swahili_name: "Pilau ya Kuku",
    description: "Spiced chicken rice with fresh kachumbari.",
    category: "Rice", meal_type: "Lunch", difficulty: "Medium", servings: 2,
    prep_time_minutes: 20, cook_time_minutes: 60, audience: ["family", "traditional"],
    region: "Coast", one_pot: false, needs_fridge: true, tags: ["Weekend"],
    plate_parts: [fixed("pilau-kuku"), fixed("kachumbari"), optionalFruit()],
  },
];