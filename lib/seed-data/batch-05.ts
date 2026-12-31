// lib/seed-data/batch-05.ts
// Missing parts for the plate system, plus new plates.
// Every part serves 2. Costs are estimates for the WHOLE part (Nairobi).
// Plates are exported unbuilt; catalogue.ts builds them from all parts.
// Also holds the shared swap lists, so this file must not import another batch.

import type { PlatePart } from "../recipes";
import { ing, type SeedPlate, type SeedRecipeV2 } from "./recipe-v2";

export const SWAPS = {
  greens: ["sukuma-wiki", "cabbage-fry", "saget", "managu", "terere", "mrenda", "kunde-leaves"],
  legumes: [
    "ndengu-stew", "maharagwe-stew", "kamande-stew", "minji-stew", "kunde-cowpeas-stew",
    "maharagwe-kenyan-coconut-beans", "mbaazi-pigeon-peas-in-coconut-sauce",
  ],
  meat: ["kenyan-beef-stew", "mbuzi-stew", "nyama-fry", "mince-stew"],
  eggs: ["mayai-fry", "omelette", "mayai-nyanya"],
  chicken: ["kuku-stew", "kienyeji-chicken-stew"],
  fish: ["fish-fry", "samaki-wa-kupaka", "fish-stew"],
  rice: ["wali-mweupe", "wali-wa-nazi"],
  drinks: ["kenyan-tea", "uji-wa-wimbi"],
  fruit: ["ripe-banana", "mango-slices", "watermelon-slices"],
};

/** A required part with no swaps. */
export const fixed = (dishId: string): PlatePart => ({ dishId, swaps: [], optional: false });

/** A required part that can be swapped within its group. */
export const pick = (group: keyof typeof SWAPS, dishId: string): PlatePart => ({
  dishId,
  swaps: SWAPS[group].filter((id) => id !== dishId),
  optional: false,
});

/** Optional fruit for lunch and dinner plates. */
export const optionalFruit = (): PlatePart => ({ ...pick("fruit", "ripe-banana"), optional: true });

type PartInput = Pick<
  SeedRecipeV2,
  | "id" | "name" | "swahili_name" | "description" | "category" | "meal_type" | "dish_role"
  | "prep_time_minutes" | "cook_time_minutes" | "cost_min_kes" | "cost_max_kes"
  | "audience" | "ingredients" | "instructions"
> &
  Partial<Pick<SeedRecipeV2, "difficulty" | "region" | "one_pot" | "needs_fridge" | "tags" | "allergens">>;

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
const tomatoes = (qty = 2) => ing("Tomato", qty, "piece");
const onion = (qty = 1, amount?: string) => ing("Onion", qty, "piece", amount);
const garlic = () => ing("Garlic", 2, "clove", undefined, true);
const dhania = () => ing("Dhania", 1, "bunch", "a small handful", true);

export const batch05Parts: SeedRecipeV2[] = [
  // ---------- Bases ----------
  part({
    id: "wali-mweupe", name: "White Rice", swahili_name: "Wali Mweupe",
    description: "Plain fluffy rice to go with any stew or greens.",
    category: "Rice", meal_type: "Lunch", dish_role: "base",
    prep_time_minutes: 3, cook_time_minutes: 20, cost_min_kes: 30, cost_max_kes: 50,
    audience: ["comrade", "family", "traditional"], one_pot: true,
    ingredients: [ing("Rice", 1, "cup"), ing("Water", 2, "cup"), salt()],
    instructions: [
      "Sort the rice, rinse until the water runs almost clear, then drain.",
      "Bring the water and salt to the boil on high heat, add the rice and stir once.",
      "Cover tightly and cook on the lowest heat for 15 minutes, without stirring, until the water is gone and small holes show on top.",
      "Turn off the heat, rest covered for 5 minutes, then fluff with a fork.",
    ],
  }),
  part({
    id: "pilau-nyama", name: "Beef Pilau Rice", swahili_name: "Wali wa Pilau na Nyama",
    description: "Brown spiced rice cooked in beef stock with well-browned onions.",
    category: "Rice", meal_type: "Lunch", dish_role: "base", difficulty: "Medium",
    region: "Coast", one_pot: true, needs_fridge: true, tags: ["One-pot", "Weekend"],
    prep_time_minutes: 15, cook_time_minutes: 75, cost_min_kes: 160, cost_max_kes: 280,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Rice", 1, "cup"), ing("Beef", 170, "g"), onion(2), oil(3), salt(),
      ing("Pilau masala", 2, "tsp"), garlic(),
    ],
    instructions: [
      "Cut the beef into small cubes. Cover with 2 1/2 cups water, add salt and simmer covered on medium-low heat for 35 to 40 minutes until a piece is easy to bite. Keep the stock.",
      "Slice the onions thinly. Fry in the oil on medium heat for 10 to 12 minutes, stirring often, until deep brown but not black. This gives pilau its colour.",
      "Add the crushed garlic and pilau masala and stir on low heat for 1 minute until fragrant.",
      "Add the beef and fry on medium heat for 3 minutes, then stir in the washed rice for 1 minute.",
      "Add 2 cups of hot stock (top up with hot water if short) and check the salt. Bring to the boil on high heat.",
      "Cover tightly and cook on the lowest heat for 18 to 20 minutes until the liquid is gone and the grains are soft. Rest 5 minutes and fluff.",
    ],
  }),
  part({
    id: "pilau-kuku", name: "Chicken Pilau Rice", swahili_name: "Wali wa Pilau na Kuku",
    description: "Brown spiced rice cooked in chicken stock with well-browned onions.",
    category: "Rice", meal_type: "Lunch", dish_role: "base", difficulty: "Medium",
    region: "Coast", one_pot: true, needs_fridge: true, tags: ["One-pot", "Weekend"],
    prep_time_minutes: 15, cook_time_minutes: 60, cost_min_kes: 225, cost_max_kes: 375,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Rice", 1, "cup"), ing("Chicken", 300, "g", "3 small pieces"), onion(2), oil(3), salt(),
      ing("Pilau masala", 2, "tsp"), garlic(),
    ],
    instructions: [
      "Cover the chicken with 2 1/2 cups water, add salt and simmer covered on medium-low heat for 20 minutes. Keep the stock.",
      "Slice the onions thinly. Fry in the oil on medium heat for 10 to 12 minutes, stirring often, until deep brown but not black.",
      "Add the crushed garlic and pilau masala and stir on low heat for 1 minute until fragrant.",
      "Add the chicken and fry on medium heat for 3 minutes, then stir in the washed rice for 1 minute.",
      "Add 2 cups of hot stock (top up with hot water if short) and check the salt. Bring to the boil on high heat.",
      "Cover tightly and cook on the lowest heat for 18 to 20 minutes until the rice is soft and dry and the chicken juices run clear with no pink at the bone.",
    ],
  }),
  part({
    id: "chips", name: "Chips", swahili_name: "Chips",
    description: "Golden potato chips, soft inside and crisp outside.",
    category: "Potatoes", meal_type: "Snack", dish_role: "base",
    prep_time_minutes: 10, cook_time_minutes: 20, cost_min_kes: 95, cost_max_kes: 140,
    audience: ["comrade", "family", "street"],
    ingredients: [
      ing("Potatoes", 500, "g", "4 medium"),
      ing("Cooking oil", 250, "ml", "250 ml for frying"), salt(),
    ],
    instructions: [
      "Peel the potatoes and cut into finger-thick sticks. Rinse, then dry very well so the oil does not spit.",
      "Heat the oil on medium-high until one stick sizzles as soon as it goes in.",
      "Fry in small batches for 8 to 10 minutes, turning, until golden and soft when pressed.",
      "Drain and sprinkle with salt while hot.",
    ],
  }),
  part({
    id: "viazi-mash", name: "Mashed Potatoes", swahili_name: "Viazi Vilivyopondwa",
    description: "Smooth, soft mashed potatoes with milk.",
    category: "Potatoes", meal_type: "Dinner", dish_role: "base", allergens: ["milk"],
    prep_time_minutes: 10, cook_time_minutes: 25, cost_min_kes: 35, cost_max_kes: 55,
    audience: ["family", "traditional"], one_pot: true,
    ingredients: [ing("Potatoes", 500, "g", "4 medium"), ing("Milk", 0.25, "cup", "1/4 cup"), salt()],
    instructions: [
      "Peel the potatoes and cut into equal chunks so they cook evenly.",
      "Boil in salted water on medium heat for 18 to 20 minutes until a fork goes through easily.",
      "Drain well, then mash while still hot.",
      "Warm the milk on low heat and beat it in until smooth. Check the salt.",
    ],
  }),
  part({
    id: "viazi-vitamu-boiled", name: "Boiled Sweet Potatoes", swahili_name: "Viazi Vitamu vya Kuchemsha",
    description: "Soft boiled sweet potatoes, a filling breakfast base.",
    category: "Breakfast", meal_type: "Breakfast", dish_role: "base",
    prep_time_minutes: 5, cook_time_minutes: 30, cost_min_kes: 25, cost_max_kes: 40,
    audience: ["comrade", "family", "traditional"], one_pot: true,
    ingredients: [ing("Sweet potatoes", 500, "g"), ing("Water", 4, "cup")],
    instructions: [
      "Scrub the sweet potatoes well and leave the skins on. Halve any very big ones.",
      "Put in a sufuria with the water, cover and boil on medium heat for 25 to 30 minutes.",
      "They are ready when a knife slides into the thickest one. Drain, cool a little and peel.",
    ],
  }),
  part({
    id: "indomie-noodles", name: "Indomie Noodles", swahili_name: "Tambi za Indomie",
    description: "Instant noodles cooked just right with their seasoning.",
    category: "Pasta", meal_type: "Dinner", dish_role: "base", allergens: ["gluten", "soy"],
    prep_time_minutes: 1, cook_time_minutes: 6, cost_min_kes: 50, cost_max_kes: 80,
    audience: ["comrade", "street"], one_pot: true, tags: ["Quick"],
    ingredients: [ing("Noodles", 2, "piece", "2 packets"), ing("Water", 2, "cup")],
    instructions: [
      "Bring the water to a full boil on high heat.",
      "Add the noodles and cook on medium heat for 3 minutes, loosening them with a fork, until soft but still springy.",
      "Pour off most of the water, add the seasoning from the packets and stir until evenly coated.",
    ],
  }),

  // ---------- Proteins ----------
  part({
    id: "maharagwe-stew", name: "Bean Stew", swahili_name: "Maharagwe",
    description: "Soft beans in a thick tomato and onion sauce.",
    category: "Beans", meal_type: "Lunch", dish_role: "protein", tags: ["Batch-cook", "Leftover-friendly"],
    prep_time_minutes: 10, cook_time_minutes: 100, cost_min_kes: 75, cost_max_kes: 135,
    audience: ["comrade", "family", "traditional"],
    ingredients: [ing("Beans", 0.75, "cup", "3/4 cup"), tomatoes(), onion(), oil(2), salt(), dhania()],
    instructions: [
      "Sort and wash the beans. Soak overnight if you can.",
      "Cover with plenty of water and boil on medium heat for 60 to 90 minutes, adding hot water as needed, until a bean mashes easily (about 30 minutes in a pressure cooker).",
      "Fry the chopped onion in the oil on medium heat for 5 minutes until golden.",
      "Add the chopped tomatoes and cook 5 minutes until they break down into a sauce.",
      "Add the beans with about 1 cup of their liquid and salt. Simmer on low heat for 10 to 15 minutes, mashing a few beans, until thick. Top with dhania.",
    ],
  }),
  part({
    id: "omena-stew", name: "Omena Stew", swahili_name: "Omena",
    description: "Small lake fish fried crisp, then simmered in tomato and onion.",
    category: "Omena", meal_type: "Dinner", dish_role: "protein", region: "Nyanza",
    allergens: ["fish"], tags: ["Protein-rich"],
    prep_time_minutes: 10, cook_time_minutes: 20, cost_min_kes: 110, cost_max_kes: 195,
    audience: ["comrade", "family", "traditional"],
    ingredients: [ing("Omena", 150, "g"), tomatoes(), onion(), oil(3), salt(), dhania()],
    instructions: [
      "Sort out stones and dirt. Soak in hot water for 5 minutes, then rinse 2 to 3 times until no sand is left. Drain well.",
      "Fry the omena in the oil on medium heat for 6 to 8 minutes until dry and crisp. Remove.",
      "In the same oil fry the onion on medium heat for 5 minutes until golden, then cook the chopped tomatoes for 5 minutes until saucy.",
      "Return the omena with 1/2 cup water and salt. Simmer on low heat for 5 minutes until the sauce clings to the fish. Add dhania.",
    ],
  }),
  part({
    id: "matumbo-stew", name: "Matumbo Stew", swahili_name: "Matumbo",
    description: "Tender tripe in a thick onion and tomato gravy.",
    category: "Meat", meal_type: "Dinner", dish_role: "protein", difficulty: "Medium",
    needs_fridge: true, tags: ["Leftover-friendly"],
    prep_time_minutes: 20, cook_time_minutes: 105, cost_min_kes: 100, cost_max_kes: 180,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Matumbo", 250, "g"), tomatoes(), onion(), oil(2), salt(),
      ing("Lemon", 1, "piece", undefined, true),
    ],
    instructions: [
      "Scrub the matumbo with salt (and lemon) and rinse in several changes of water. Cut into small pieces.",
      "Cover with water, add salt and simmer covered on medium-low heat for 60 to 90 minutes until soft to bite (about 30 minutes in a pressure cooker).",
      "Fry the chopped onion in the oil on medium heat for 5 minutes until golden, then cook the tomatoes for 5 minutes until saucy.",
      "Add the matumbo with 1/2 cup of its stock and simmer on low heat for 10 minutes until the gravy thickens.",
    ],
  }),
  part({
    id: "maini-fry", name: "Fried Liver", swahili_name: "Maini",
    description: "Soft beef liver quickly fried with onion and tomato.",
    category: "Beef", meal_type: "Dinner", dish_role: "protein", needs_fridge: true,
    tags: ["Quick", "Protein-rich"],
    prep_time_minutes: 10, cook_time_minutes: 15, cost_min_kes: 165, cost_max_kes: 245,
    audience: ["comrade", "family"],
    ingredients: [ing("Beef liver", 250, "g"), tomatoes(), onion(), oil(2), salt()],
    instructions: [
      "Wash the liver, remove any skin and tubes, slice thinly and pat dry.",
      "Fry the sliced onion in the oil on medium-high heat for 4 minutes until golden.",
      "Add the liver and fry for 4 to 6 minutes, turning, until browned and no longer pink in the middle. Longer makes it hard.",
      "Add the chopped tomatoes and salt and cook 3 to 4 minutes until just saucy.",
    ],
  }),
  part({
    id: "kuku-stew", name: "Chicken Stew", swahili_name: "Mchuzi wa Kuku",
    description: "Chicken simmered until tender in a rich tomato gravy.",
    category: "Chicken", meal_type: "Dinner", dish_role: "protein", needs_fridge: true,
    tags: ["Protein-rich"],
    prep_time_minutes: 10, cook_time_minutes: 50, cost_min_kes: 265, cost_max_kes: 440,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Chicken", 400, "g", "4 pieces"), tomatoes(), onion(), oil(3), salt(), garlic(), dhania(),
    ],
    instructions: [
      "Season the chicken with salt. Brown it in the oil on medium-high heat for 6 to 8 minutes, then remove.",
      "In the same oil fry the onion (and garlic) on medium heat until golden.",
      "Add the chopped tomatoes and cook 5 minutes until saucy.",
      "Return the chicken with 1 cup water, cover and simmer on low heat for 30 minutes until the juices run clear and there is no pink at the bone. Add dhania.",
    ],
  }),
  part({
    id: "kuku-fry", name: "Fried Chicken", swahili_name: "Kuku wa Kukaanga",
    description: "Chicken boiled until tender, then fried golden and crisp.",
    category: "Chicken", meal_type: "Dinner", dish_role: "protein", region: "Nairobi",
    needs_fridge: true, tags: ["Protein-rich"],
    prep_time_minutes: 10, cook_time_minutes: 35, cost_min_kes: 225, cost_max_kes: 315,
    audience: ["family", "street"],
    ingredients: [
      ing("Chicken", 400, "g", "4 pieces"),
      ing("Cooking oil", 100, "ml", "100 ml for shallow frying"), salt(),
    ],
    instructions: [
      "Put the chicken in a sufuria with salt and 1 cup water. Cover and simmer on medium heat for 20 minutes.",
      "Drain and pat very dry.",
      "Heat the oil on medium-high and fry for 10 to 12 minutes, turning, until golden and crisp with no pink at the bone.",
    ],
  }),
  part({
    id: "chips-mayai-omelette", name: "Chips Omelette", swahili_name: "Mayai ya Chips",
    description: "Eggs poured over hot chips and set into one thick omelette.",
    category: "Eggs", meal_type: "Dinner", dish_role: "protein", allergens: ["eggs"],
    prep_time_minutes: 3, cook_time_minutes: 7, cost_min_kes: 50, cost_max_kes: 65,
    audience: ["comrade", "street"],
    ingredients: [ing("Eggs", 3, "piece"), oil(1), salt()],
    instructions: [
      "Beat the eggs with a pinch of salt.",
      "Heat the oil in a small pan on medium heat and spread the hot chips in one layer.",
      "Pour the eggs over the chips and cook for 3 to 4 minutes until the bottom is golden and the top is nearly set.",
      "Turn over using a plate and cook 2 minutes more until no runny egg is left.",
    ],
  }),

  // ---------- Greens ----------
  part({
    id: "managu", name: "Managu", swahili_name: "Managu",
    description: "African nightshade leaves softened with tomato and onion.",
    category: "Side Dish", meal_type: "Dinner", dish_role: "greens", region: "Western",
    allergens: ["milk"],
    prep_time_minutes: 15, cook_time_minutes: 30, cost_min_kes: 95, cost_max_kes: 150,
    audience: ["comrade", "family", "traditional"],
    ingredients: [
      ing("Managu", 1, "bunch"), tomatoes(), onion(), oil(2), salt(),
      ing("Milk", 0.25, "cup", "1/4 cup", true),
    ],
    instructions: [
      "Pick the leaves and soft tips, discard any berries, and wash well.",
      "Boil on medium heat for 10 minutes, then drain to reduce the bitterness.",
      "Fry the onion in the oil on medium heat until golden, then cook the tomatoes for 5 minutes until saucy.",
      "Add the managu and salt, cover and cook on low heat for 10 minutes until tender. Stir in the milk, if using, and simmer 2 minutes.",
    ],
  }),
  part({
    id: "terere", name: "Terere", swahili_name: "Terere",
    description: "Soft amaranth greens, quick to cook and very cheap.",
    category: "Side Dish", meal_type: "Dinner", dish_role: "greens", tags: ["Quick"],
    prep_time_minutes: 10, cook_time_minutes: 15, cost_min_kes: 95, cost_max_kes: 145,
    audience: ["comrade", "family", "traditional"],
    ingredients: [ing("Terere", 1, "bunch"), tomatoes(), onion(), oil(2), salt()],
    instructions: [
      "Pick the leaves and tender stems, wash in several changes of water and chop.",
      "Fry the onion in the oil on medium heat until soft, then cook the tomatoes for 5 minutes until saucy.",
      "Add the terere and salt, cover and cook on medium heat for 5 to 7 minutes until wilted and tender but still green.",
    ],
  }),
  part({
    id: "mrenda", name: "Mrenda", swahili_name: "Mrenda",
    description: "Jute mallow leaves with their smooth, silky texture.",
    category: "Side Dish", meal_type: "Dinner", dish_role: "greens", region: "Western",
    prep_time_minutes: 10, cook_time_minutes: 20, cost_min_kes: 95, cost_max_kes: 155,
    audience: ["family", "traditional"],
    ingredients: [ing("Mrenda", 1, "bunch"), tomatoes(), onion(), oil(2), salt()],
    instructions: [
      "Pick the leaves off the stems, wash well and chop finely.",
      "Fry the onion in the oil on medium heat until golden, then cook the tomatoes for 5 minutes until saucy.",
      "Add the mrenda, salt and 2 tbsp water. Cook uncovered on low heat, stirring, for 8 to 10 minutes until smooth, thick and stretchy.",
    ],
  }),
  part({
    id: "kunde-leaves", name: "Kunde Leaves", swahili_name: "Majani ya Kunde",
    description: "Cowpea leaves cooked soft with onion and tomato.",
    category: "Side Dish", meal_type: "Dinner", dish_role: "greens", allergens: ["milk"],
    prep_time_minutes: 10, cook_time_minutes: 25, cost_min_kes: 95, cost_max_kes: 150,
    audience: ["comrade", "family", "traditional"],
    ingredients: [
      ing("Kunde leaves", 1, "bunch"), tomatoes(), onion(), oil(2), salt(),
      ing("Milk", 0.25, "cup", "1/4 cup", true),
    ],
    instructions: [
      "Pick the leaves, wash well and chop.",
      "Fry the onion in the oil on medium heat until golden, then cook the tomatoes for 5 minutes until saucy.",
      "Add the leaves, salt and 1/4 cup water. Cover and cook on low heat for 12 to 15 minutes until tender.",
      "Stir in the milk, if using, and simmer 2 minutes.",
    ],
  }),
  // ---------- Fruit ----------
  part({
    id: "ripe-banana", name: "Ripe Banana", swahili_name: "Ndizi Mbivu",
    description: "A ripe banana each to finish the meal.",
    category: "Dessert", meal_type: "Snack", dish_role: "fruit",
    prep_time_minutes: 1, cook_time_minutes: 0, cost_min_kes: 40, cost_max_kes: 80,
    audience: ["comrade", "family", "traditional"],
    ingredients: [ing("Ripe bananas", 2, "piece")],
    instructions: ["Peel just before eating."],
  }),
  part({
    id: "mango-slices", name: "Mango Slices", swahili_name: "Vipande vya Embe",
    description: "Sweet fresh mango.",
    category: "Dessert", meal_type: "Snack", dish_role: "fruit",
    prep_time_minutes: 5, cook_time_minutes: 0, cost_min_kes: 40, cost_max_kes: 70,
    audience: ["comrade", "family", "traditional"],
    ingredients: [ing("Mango", 1, "piece", "1 large")],
    instructions: ["Wash the mango, slice off both cheeks, then peel and cut into pieces."],
  }),
  part({
    id: "watermelon-slices", name: "Watermelon Slices", swahili_name: "Vipande vya Tikiti Maji",
    description: "Cool, juicy watermelon.",
    category: "Dessert", meal_type: "Snack", dish_role: "fruit",
    prep_time_minutes: 5, cook_time_minutes: 0, cost_min_kes: 30, cost_max_kes: 50,
    audience: ["comrade", "family", "traditional"],
    ingredients: [ing("Watermelon", 500, "g", "2 slices")],
    instructions: ["Wash the skin, cut with a clean knife and serve straight away."],
  }),
];

export const batch05Plates: SeedPlate[] = [
  {
    id: "indomie",
    name: "Indomie",
    swahili_name: "Indomie",
    description: "Plain instant noodles, ready in minutes.",
    category: "Pasta",
    meal_type: "Dinner",
    difficulty: "Easy",
    prep_time_minutes: 1,
    cook_time_minutes: 6,
    servings: 2,
    audience: ["comrade", "street"],
    region: "Nationwide",
    one_pot: true,
    needs_fridge: false,
    tags: ["Quick", "Bachelor-friendly"],
    plate_parts: [fixed("indomie-noodles"), optionalFruit()],
  },
];