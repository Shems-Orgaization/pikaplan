// lib/seed-data/batch-04.ts
// The rest of the catalogue, converted to the plate system. Ids are unchanged.
// Every part serves 2. Costs are estimates for the WHOLE part (Nairobi).

import { fixed, optionalFruit, pick } from "./batch-05";
import { ing, type Audience, type SeedPlate, type SeedRecipeV2 } from "./recipe-v2";

type Req = Pick<
  SeedRecipeV2,
  | "id" | "name" | "swahili_name" | "description" | "category" | "meal_type" | "dish_role"
  | "prep_time_minutes" | "cook_time_minutes" | "cost_min_kes" | "cost_max_kes"
  | "audience" | "ingredients" | "instructions"
> &
  Partial<Pick<SeedRecipeV2, "difficulty" | "region" | "one_pot" | "needs_fridge" | "tags" | "allergens">>;

/** A part (single food). Plates use plate() below. */
const mk = (o: Req): SeedRecipeV2 => ({
  servings: 2,
  difficulty: "Easy",
  region: "Nationwide",
  one_pot: false,
  needs_fridge: false,
  tags: [],
  allergens: [],
  ...o,
});

type PlateInput = Pick<
  SeedPlate,
  | "id" | "name" | "swahili_name" | "description" | "category" | "meal_type"
  | "prep_time_minutes" | "cook_time_minutes" | "audience" | "plate_parts"
> &
  Partial<Pick<SeedPlate, "difficulty" | "region" | "needs_fridge" | "tags">>;

const plate = (o: PlateInput): SeedPlate => ({
  servings: 2,
  difficulty: "Easy",
  region: "Nationwide",
  one_pot: false,
  needs_fridge: false,
  tags: [],
  ...o,
});

const CFT: Audience[] = ["comrade", "family", "traditional"];
const CF: Audience[] = ["comrade", "family"];
const FT: Audience[] = ["family", "traditional"];
const CS: Audience[] = ["comrade", "street"];
const ST: Audience[] = ["street", "family"];

const salt = () => ing("Salt", null, "to_taste");
const oil = (n: number) => ing("Cooking oil", n, "tbsp");
const frying = (ml: number) => ing("Cooking oil", ml, "ml", `${ml} ml for frying`);
const tomato = (n: number) => ing("Tomato", n, "piece");
const onion = (n = 1, amount?: string) => ing("Onion", n, "piece", amount);
const garlic = (n = 2) => ing("Garlic", n, "clove", undefined, true);
const eggs = (n: number) => ing("Eggs", n, "piece");
const spice = (name: string, tsp: number, amount?: string) => ing(name, tsp, "tsp", amount, true);
const dhania = () => ing("Dhania", 1, "bunch", "a small handful", true);

const FRY_ONION = "Fry the chopped onion in the oil on medium heat for 5 minutes until golden.";
const SAUCE = "Add the chopped tomatoes and cook 5 minutes until soft and saucy.";

const legume = (name: string, mins: string) => [
  `Sort and wash the ${name}. Boil in 3 cups water on medium heat for ${mins} minutes, adding hot water if needed, until they mash easily.`,
  FRY_ONION,
  SAUCE,
  `Add the ${name} with some liquid and salt. Simmer on low heat for 10 minutes until thick.`,
];

export const batch04Parts: SeedRecipeV2[] = [
  // ---------- Bases ----------
  mk({
    id: "egg-fried-rice", name: "Egg Fried Rice", swahili_name: "Wali wa Mayai", dish_role: "base",
    description: "Cold rice stir-fried with eggs and vegetables.",
    category: "Rice", meal_type: "Dinner", prep_time_minutes: 8, cook_time_minutes: 15,
    cost_min_kes: 115, cost_max_kes: 180, audience: CF, one_pot: true, tags: ["One-pot", "Quick", "Bachelor-friendly"],
    allergens: ["eggs", "soy", "gluten"],
    ingredients: [ing("Cooked rice", 3, "cup", "3 vikombe, cold"), eggs(3), ing("Carrot", 1, "piece"), onion(), oil(3), salt(), ing("Soy sauce", 1, "tbsp", undefined, true)],
    instructions: [
      "Break up the cold rice. Keep leftover rice in the fridge and use it within a day.",
      "Scramble the beaten eggs in 1 tbsp oil on medium heat until just set, then remove.",
      "Fry the chopped onion and grated carrot in the rest of the oil for 3 minutes.",
      "Add the rice, salt and soy sauce and stir-fry on high heat for 5 minutes until steaming hot throughout.",
      "Fold the eggs back in.",
    ],
  }),
  mk({
    id: "biryani", name: "Biryani", swahili_name: "Biriani", dish_role: "base",
    description: "Layered rice with spiced beef, potato and browned onions.",
    category: "Rice", meal_type: "Lunch", prep_time_minutes: 30, cook_time_minutes: 80,
    cost_min_kes: 185, cost_max_kes: 345, audience: FT, region: "Coast", difficulty: "Medium",
    needs_fridge: true, tags: ["Weekend"], allergens: ["milk"],
    ingredients: [
      ing("Rice", 1, "cup"), ing("Beef", 170, "g"), onion(2), tomato(1), ing("Potatoes", 1, "piece"), oil(3), salt(),
      spice("Garam masala", 2), garlic(), ing("Yoghurt", 0.25, "cup", "1/4 cup", true),
    ],
    instructions: [
      "Cube the beef and potato. Mix the beef with crushed garlic, garam masala, yoghurt and salt. Marinate 20 minutes in the fridge.",
      "Fry the sliced onions in the oil on medium heat for 12 minutes until deep brown. Set half aside.",
      "Add the beef, chopped tomato and 1 cup water. Cover and simmer on low heat for 40 minutes until nearly tender, then add the potato for 10 to 15 minutes until soft and the sauce is thick.",
      "Boil the rice in plenty of salted water for 7 minutes until firm in the middle, then drain.",
      "Spread the rice over the beef, top with the saved onions, cover tightly and steam on the lowest heat for 20 minutes until the rice is soft.",
    ],
  }),
  mk({
    id: "fried-githeri", name: "Fried Githeri", swahili_name: "Githeri ya Kukaanga", dish_role: "base",
    description: "Maize and beans fried with potato, tomato and onion.",
    category: "Beans", meal_type: "Dinner", prep_time_minutes: 10, cook_time_minutes: 110,
    cost_min_kes: 70, cost_max_kes: 110, audience: CFT, region: "Central", one_pot: true, tags: ["One-pot", "Batch-cook", "Leftover-friendly"],
    ingredients: [ing("Dried maize", 0.5, "cup", "1/2 cup"), ing("Beans", 0.5, "cup", "1/2 cup"), ing("Potatoes", 1, "piece"), tomato(1), onion(), oil(2), salt()],
    instructions: [
      "Soak the maize and beans overnight if you can. Boil in plenty of water on medium heat for 60 to 90 minutes until both are soft.",
      "Add the diced potato for the last 15 minutes, then drain most of the water.",
      FRY_ONION,
      SAUCE,
      "Add the githeri and salt and fry on medium heat for 10 minutes, turning, until browned at the edges.",
    ],
  }),
  mk({
    id: "nyoyo", name: "Nyoyo", swahili_name: "Nyoyo", dish_role: "base",
    description: "Luo-style maize and beans boiled until soft.",
    category: "Beans", meal_type: "Lunch", prep_time_minutes: 10, cook_time_minutes: 110,
    cost_min_kes: 35, cost_max_kes: 55, audience: FT, region: "Nyanza", one_pot: true, tags: ["One-pot", "Batch-cook"],
    ingredients: [ing("Dried maize", 0.5, "cup", "1/2 cup"), ing("Beans", 0.5, "cup", "1/2 cup"), onion(), oil(1), salt()],
    instructions: [
      "Sort and wash the maize and beans, and soak overnight if you can.",
      "Boil in plenty of water on medium heat for 80 to 100 minutes, adding hot water as needed, until very soft.",
      "Add the chopped onion, oil and salt and simmer on low heat for 10 minutes until most of the water is gone.",
    ],
  }),
  mk({
    id: "chips-masala", name: "Chips Masala", swahili_name: "Chips Masala", dish_role: "base",
    description: "Crisp chips tossed in a tomato masala sauce.",
    category: "Potatoes", meal_type: "Snack", prep_time_minutes: 15, cook_time_minutes: 30,
    cost_min_kes: 150, cost_max_kes: 285, audience: ST, region: "Coast",
    ingredients: [ing("Potatoes", 500, "g", "4 medium"), frying(250), tomato(2), onion(), salt(), garlic(), spice("Chili powder", 1), dhania()],
    instructions: [
      "Peel and cut the potatoes into sticks, rinse and dry well.",
      "Fry in oil on medium-high in batches for 8 to 10 minutes until golden and soft inside. Drain.",
      "In 2 tbsp of the oil fry the onion and garlic on medium heat until soft.",
      "Add the tomatoes, chili powder and salt and cook 6 to 8 minutes into a thick sauce.",
      "Toss the chips in the sauce for 1 minute until coated. Add dhania.",
    ],
  }),
  mk({
    id: "muhogo-wa-kukaanga", name: "Fried Cassava", swahili_name: "Muhogo wa Kukaanga", dish_role: "base",
    description: "Cassava boiled, then fried crisp with chilli and lemon.",
    category: "Snack", meal_type: "Snack", prep_time_minutes: 15, cook_time_minutes: 40,
    cost_min_kes: 105, cost_max_kes: 160, audience: ST, region: "Coast",
    ingredients: [ing("Cassava", 500, "g"), frying(250), ing("Lemon", 1, "piece"), salt(), spice("Chili powder", 0.5, "1/2 tsp")],
    instructions: [
      "Peel off all the skin and the pink layer, remove the woody core and cut into thick sticks. Never eat cassava raw.",
      "Boil uncovered in plenty of salted water for 20 to 25 minutes until a fork goes through. Throw the water away and dry the pieces.",
      "Fry in oil on medium-high for 6 to 8 minutes until golden and crisp.",
      "Sprinkle with salt, chili and lemon juice.",
    ],
  }),
  mk({
    id: "nduma", name: "Boiled Arrowroots", swahili_name: "Nduma", dish_role: "base",
    description: "Soft boiled arrowroots, a classic with tea.",
    category: "Potatoes", meal_type: "Breakfast", prep_time_minutes: 5, cook_time_minutes: 45,
    cost_min_kes: 40, cost_max_kes: 75, audience: CFT, one_pot: true, tags: ["One-pot", "Bachelor-friendly"],
    ingredients: [ing("Arrow roots", 500, "g"), ing("Water", 4, "cup"), ing("Salt", 0.5, "tsp", "1/2 tsp")],
    instructions: [
      "Scrub the arrowroots and keep the skins on.",
      "Cover with the salted water and boil on medium heat for 35 to 45 minutes, topping up if needed.",
      "They are ready when a knife goes through the thickest one easily. Cool a little and peel.",
    ],
  }),
  mk({
    id: "matoke-nyama", name: "Matoke & Beef", swahili_name: "Matoke na Nyama", dish_role: "base",
    description: "Green bananas and beef stewed in one pot.",
    category: "Main Dish", meal_type: "Dinner", prep_time_minutes: 20, cook_time_minutes: 75,
    cost_min_kes: 205, cost_max_kes: 305, audience: FT, region: "Central", one_pot: true, needs_fridge: true, tags: ["One-pot"],
    ingredients: [ing("Matoke", 4, "piece", "4 green bananas"), ing("Beef", 200, "g"), tomato(1), onion(), oil(2), salt()],
    instructions: [
      "Simmer the beef cubes with salt and 2 cups water on medium-low for 40 minutes until almost tender.",
      "In a second sufuria, fry the onion in the oil until golden, then cook the tomato until saucy.",
      "Add the beef with its stock and the peeled matoke in chunks.",
      "Cover and simmer on low heat for 25 minutes until the matoke is soft and the beef tender.",
    ],
  }),
  mk({
    id: "egg-sandwich", name: "Egg Sandwich", swahili_name: "Sandwich ya Mayai", dish_role: "base",
    description: "Boiled egg, tomato and onion between slices of bread.",
    category: "Quick Meals", meal_type: "Snack", prep_time_minutes: 5, cook_time_minutes: 12,
    cost_min_kes: 70, cost_max_kes: 110, audience: CS, tags: ["Quick", "Bachelor-friendly"], allergens: ["eggs", "gluten"],
    ingredients: [ing("Bread", 4, "piece", "4 slices"), eggs(2), tomato(1), onion(0.5, "1/2"), salt(), ing("Mayonnaise", 1, "tbsp", undefined, true)],
    instructions: [
      "Boil the eggs on medium heat for 10 minutes, cool in cold water and peel.",
      "Mash with salt, the finely chopped onion and mayonnaise.",
      "Spread on 2 slices, add tomato and close with the other slices.",
    ],
  }),
  mk({
    id: "bread-eggs", name: "Bread & Eggs", swahili_name: "Mkate na Mayai", dish_role: "base",
    description: "Bread dipped in seasoned egg and fried golden.",
    category: "Eggs", meal_type: "Breakfast", prep_time_minutes: 5, cook_time_minutes: 10,
    cost_min_kes: 95, cost_max_kes: 135, audience: CS, tags: ["Quick", "Bachelor-friendly"], allergens: ["eggs", "gluten"],
    ingredients: [ing("Bread", 4, "piece", "4 slices"), eggs(3), onion(0.5, "1/2"), tomato(1), oil(2), salt()],
    instructions: [
      "Beat the eggs with salt and the very finely chopped onion and tomato.",
      "Dip each slice briefly on both sides.",
      "Fry in the oil on medium heat for 2 to 3 minutes per side until golden with no wet egg.",
    ],
  }),
  mk({
    id: "spaghetti-nyanya", name: "Spaghetti & Tomato", swahili_name: "Spaghetti na Nyanya", dish_role: "base",
    description: "Spaghetti in a fresh tomato and onion sauce.",
    category: "Pasta", meal_type: "Dinner", prep_time_minutes: 8, cook_time_minutes: 25,
    cost_min_kes: 135, cost_max_kes: 240, audience: CF, tags: ["Quick", "Bachelor-friendly"], allergens: ["gluten"],
    ingredients: [ing("Spaghetti", 250, "g"), tomato(3), onion(), oil(2), salt(), garlic()],
    instructions: [
      "Boil the spaghetti in plenty of salted water for 8 to 10 minutes until tender with a slight bite. Drain.",
      "Fry the onion and garlic in the oil on medium heat until soft.",
      "Add the chopped tomatoes and salt and cook 8 to 10 minutes until thick.",
      "Toss the spaghetti in the sauce for 1 minute.",
    ],
  }),
  mk({
    id: "spaghetti-mayai", name: "Spaghetti & Eggs", swahili_name: "Spaghetti na Mayai", dish_role: "base",
    description: "Spaghetti tossed with scrambled eggs, onion and tomato.",
    category: "Pasta", meal_type: "Dinner", prep_time_minutes: 8, cook_time_minutes: 20,
    cost_min_kes: 125, cost_max_kes: 180, audience: CS, tags: ["Quick", "Bachelor-friendly"], allergens: ["gluten", "eggs"],
    ingredients: [ing("Spaghetti", 250, "g"), eggs(2), tomato(1), onion(), oil(2), salt()],
    instructions: [
      "Boil the spaghetti in salted water for 8 to 10 minutes until tender with a slight bite. Drain.",
      "Fry the onion and tomato in the oil on medium heat for 4 minutes until soft.",
      "Push aside, pour in the beaten eggs and stir until set with nothing runny.",
      "Add the spaghetti and salt and toss on low heat for 1 minute.",
    ],
  }),
  mk({
    id: "macaroni-mince", name: "Macaroni & Mince", swahili_name: "Macaroni na Nyama ya Kusaga", dish_role: "base",
    description: "Macaroni in a minced beef and tomato sauce.",
    category: "Pasta", meal_type: "Dinner", prep_time_minutes: 10, cook_time_minutes: 30,
    cost_min_kes: 160, cost_max_kes: 280, audience: CF, needs_fridge: true, allergens: ["gluten"],
    ingredients: [ing("Macaroni", 170, "g"), ing("Beef mince", 130, "g"), tomato(2), onion(), oil(2), salt(), garlic()],
    instructions: [
      "Boil the macaroni in salted water for 8 to 10 minutes until tender. Drain.",
      "Fry the onion and garlic in the oil on medium heat until soft.",
      "Add the mince and cook 8 minutes, breaking up lumps, until browned with no pink.",
      "Add the tomatoes and salt and simmer 8 minutes until thick. Stir in the macaroni for 2 minutes.",
    ],
  }),
  mk({
    id: "mahindi-choma", name: "Roast Maize", swahili_name: "Mahindi Choma", dish_role: "base",
    description: "Maize roasted over charcoal with lemon, salt and chilli.",
    category: "Snack", meal_type: "Snack", prep_time_minutes: 5, cook_time_minutes: 20,
    cost_min_kes: 130, cost_max_kes: 260, audience: ST, tags: ["Quick"],
    ingredients: [ing("Maize cobs", 4, "piece"), ing("Lemon", 1, "piece"), ing("Salt", 0.5, "tsp", "1/2 tsp"), spice("Chili powder", 0.5, "1/2 tsp")],
    instructions: [
      "Remove the husks and silk.",
      "Roast over medium charcoal for 15 to 20 minutes, turning often, until golden with charred spots and tender.",
      "Dip half a lemon in the salt and chilli and rub over the hot cobs.",
    ],
  }),
  mk({
    id: "mahindi-ya-kuchemsha", name: "Boiled Maize", swahili_name: "Mahindi ya Kuchemsha", dish_role: "base",
    description: "Cobs boiled in salted water until tender.",
    category: "Snack", meal_type: "Snack", prep_time_minutes: 5, cook_time_minutes: 35,
    cost_min_kes: 120, cost_max_kes: 240, audience: CFT, one_pot: true, tags: ["One-pot", "Bachelor-friendly"],
    ingredients: [ing("Maize cobs", 4, "piece"), ing("Water", 6, "cup"), ing("Salt", 1, "tsp")],
    instructions: [
      "Remove the husks and silk.",
      "Boil covered in the salted water on medium heat for 25 to 35 minutes.",
      "Ready when a kernel is soft to bite. Drain.",
    ],
  }),
  mk({
    id: "home-pizza", name: "Home Pizza", swahili_name: "Pizza ya Nyumbani", dish_role: "base",
    description: "Pan pizza with no oven needed.",
    category: "Quick Meals", meal_type: "Dinner", prep_time_minutes: 80, cook_time_minutes: 25,
    cost_min_kes: 195, cost_max_kes: 310, audience: CF, difficulty: "Medium", needs_fridge: true, allergens: ["gluten", "milk"],
    ingredients: [ing("Wheat flour", 1.25, "cup", "1 1/4 cups"), ing("Yeast", 0.75, "tsp", "3/4 tsp"), tomato(1), onion(0.5, "1/2"), ing("Green pepper", 1, "piece", "1 small"), ing("Cheese", 70, "g"), oil(2), salt()],
    instructions: [
      "Knead the flour, yeast, salt, half the oil and about 1/3 cup warm water for 5 minutes. Cover 1 hour until doubled.",
      "Cook the chopped tomato with salt on medium heat for 8 minutes into a thick sauce.",
      "Roll thin and cook in a lightly oiled pan, covered, on low heat for 5 minutes until golden underneath.",
      "Flip, add the sauce, sliced onion, pepper and grated cheese.",
      "Cover and cook on low for 6 to 8 minutes until the cheese melts and the base is cooked.",
    ],
  }),

  // ---------- Legumes ----------
  mk({
    id: "njahi", name: "Njahi", swahili_name: "Njahi", dish_role: "protein",
    description: "Black beans cooked soft and lightly mashed.",
    category: "Beans", meal_type: "Dinner", prep_time_minutes: 10, cook_time_minutes: 115,
    cost_min_kes: 65, cost_max_kes: 95, audience: FT, region: "Central", tags: ["Batch-cook"],
    ingredients: [ing("Njahi", 0.75, "cup", "3/4 cup"), tomato(1), onion(), oil(2), salt()],
    instructions: legume("njahi", "80 to 100"),
  }),
  mk({
    id: "ndengu-stew", name: "Ndengu Stew", swahili_name: "Ndengu", dish_role: "protein",
    description: "Green grams in a tomato and onion sauce.",
    category: "Ndengu", meal_type: "Lunch", prep_time_minutes: 10, cook_time_minutes: 60,
    cost_min_kes: 85, cost_max_kes: 125, audience: CFT, tags: ["Batch-cook", "Leftover-friendly"],
    ingredients: [ing("Ndengu", 0.75, "cup", "3/4 cup"), tomato(2), onion(), oil(2), salt()],
    instructions: legume("ndengu", "35 to 45"),
  }),
  mk({
    id: "kamande-stew", name: "Lentil Stew", swahili_name: "Kamande", dish_role: "protein",
    description: "Lentils in tomato and onion, no soaking needed.",
    category: "Beans", meal_type: "Lunch", prep_time_minutes: 5, cook_time_minutes: 40,
    cost_min_kes: 90, cost_max_kes: 135, audience: CF, tags: ["Quick", "Protein-rich"],
    ingredients: [ing("Lentils", 0.75, "cup", "3/4 cup"), tomato(2), onion(), oil(2), salt()],
    instructions: legume("lentils", "20 to 25"),
  }),
  mk({
    id: "minji-stew", name: "Peas Stew", swahili_name: "Minji", dish_role: "protein",
    description: "Dried peas in a thick tomato sauce.",
    category: "Beans", meal_type: "Lunch", prep_time_minutes: 10, cook_time_minutes: 60,
    cost_min_kes: 80, cost_max_kes: 120, audience: CFT, tags: ["Batch-cook"],
    ingredients: [ing("Dried peas", 0.75, "cup", "3/4 cup"), tomato(2), onion(), oil(2), salt()],
    instructions: legume("peas", "35 to 45"),
  }),

  // ---------- Eggs, meat and fish ----------
  mk({
    id: "viazi-na-mayai", name: "Potato & Egg Stew", swahili_name: "Viazi na Mayai", dish_role: "protein",
    description: "Potatoes and boiled eggs in tomato sauce.",
    category: "Potatoes", meal_type: "Dinner", prep_time_minutes: 10, cook_time_minutes: 35,
    cost_min_kes: 95, cost_max_kes: 140, audience: CF, tags: ["Bachelor-friendly"], allergens: ["eggs"],
    ingredients: [ing("Potatoes", 350, "g", "2 large"), eggs(2), tomato(1), onion(), oil(2), salt()],
    instructions: [
      "Boil the eggs for 10 minutes, cool and peel. Peel and chunk the potatoes.",
      FRY_ONION,
      SAUCE,
      "Add the potatoes, salt and 1 cup water. Cover and simmer on low for 15 minutes until soft.",
      "Add the eggs and simmer 3 minutes until the sauce is thick.",
    ],
  }),
  mk({
    id: "mayai-fry", name: "Fried Eggs", swahili_name: "Mayai Fry", dish_role: "protein",
    description: "Eggs fried with onion and tomato.",
    category: "Eggs", meal_type: "Breakfast", prep_time_minutes: 3, cook_time_minutes: 8,
    cost_min_kes: 105, cost_max_kes: 145, audience: CS, one_pot: true, tags: ["One-pot", "Quick", "Bachelor-friendly"], allergens: ["eggs"],
    ingredients: [eggs(4), tomato(1), onion(), oil(2), salt()],
    instructions: [
      "Fry the onion in the oil on medium heat until soft, then add the tomato for 2 minutes.",
      "Crack in the eggs and add salt.",
      "Cover and cook on medium-low for 3 to 4 minutes until the whites are firm and the yolks as you like them.",
    ],
  }),
  mk({
    id: "mayai-nyanya", name: "Egg & Tomato Stew", swahili_name: "Mayai na Nyanya", dish_role: "protein",
    description: "Eggs poached in tomato sauce.",
    category: "Eggs", meal_type: "Dinner", prep_time_minutes: 5, cook_time_minutes: 18,
    cost_min_kes: 165, cost_max_kes: 245, audience: CF, one_pot: true, tags: ["One-pot", "Quick", "Bachelor-friendly"], allergens: ["eggs"],
    ingredients: [eggs(4), tomato(4), onion(), oil(2), salt(), ing("Chili", 1, "piece", undefined, true)],
    instructions: [
      "Fry the onion and chili in the oil on medium heat until soft.",
      "Add the chopped tomatoes and salt and cook 8 to 10 minutes into a thick sauce.",
      "Make 4 hollows and crack an egg into each.",
      "Cover and cook on low for 4 to 6 minutes until the whites are set.",
    ],
  }),
  mk({
    id: "omelette", name: "Omelette", swahili_name: "Omeleti", dish_role: "protein",
    description: "A soft omelette with onion, tomato and dhania.",
    category: "Eggs", meal_type: "Breakfast", prep_time_minutes: 5, cook_time_minutes: 10,
    cost_min_kes: 105, cost_max_kes: 165, audience: CS, one_pot: true, tags: ["One-pot", "Quick", "Bachelor-friendly"], allergens: ["eggs"],
    ingredients: [eggs(4), tomato(1), onion(), oil(2), salt(), dhania()],
    instructions: [
      "Beat the eggs with salt and the finely chopped onion, tomato and dhania.",
      "Heat half the oil on medium and pour in half the mixture.",
      "Cook 2 to 3 minutes until set, fold and cook 1 minute. Repeat for the second omelette.",
    ],
  }),
  mk({
    id: "smokie-pasua", name: "Smokie Pasua", swahili_name: "Smokie Pasua", dish_role: "protein",
    description: "Smokies split and stuffed with kachumbari.",
    category: "Snack", meal_type: "Snack", prep_time_minutes: 8, cook_time_minutes: 8,
    cost_min_kes: 155, cost_max_kes: 285, audience: CS, region: "Nairobi", tags: ["Quick", "Bachelor-friendly"], allergens: ["gluten", "soy"],
    ingredients: [ing("Smokie", 4, "piece"), tomato(1), onion(), salt(), dhania(), ing("Chili sauce", 1, "tbsp", undefined, true)],
    instructions: [
      "Heat the smokies in a pan on medium for 6 to 8 minutes, turning, until hot right through and lightly browned.",
      "Finely chop the tomato, onion and dhania and mix with salt.",
      "Split each smokie, stuff it and add chili sauce.",
    ],
  }),
  mk({
    id: "mkate-wa-mayai", name: "Mkate wa Mayai", swahili_name: "Mkate wa Mayai", dish_role: "protein",
    description: "Thin dough folded around spiced mince and egg.",
    category: "Snack", meal_type: "Snack", prep_time_minutes: 40, cook_time_minutes: 20,
    cost_min_kes: 120, cost_max_kes: 175, audience: ST, region: "Coast", difficulty: "Medium", needs_fridge: true, allergens: ["gluten", "eggs"],
    ingredients: [ing("Wheat flour", 1, "cup"), ing("Beef mince", 100, "g"), eggs(2), onion(), oil(4), salt(), spice("Curry powder", 0.5, "1/2 tsp")],
    instructions: [
      "Knead the flour, salt, 1 tbsp oil and water into a soft dough. Rest 20 minutes and make 2 balls.",
      "Fry the onion and mince with curry powder and salt on medium heat for 8 minutes until dry and browned. Cool, then mix in the eggs.",
      "Roll each ball very thin, fill the middle and fold the edges over.",
      "Fry in the remaining oil on medium-low for 4 to 5 minutes per side until golden and the egg is set.",
    ],
  }),
  mk({
    id: "mutura", name: "Mutura", swahili_name: "Mutura", dish_role: "protein",
    description: "Intestine stuffed with minced meat, boiled then grilled.",
    category: "Snack", meal_type: "Snack", prep_time_minutes: 60, cook_time_minutes: 60,
    cost_min_kes: 160, cost_max_kes: 290, audience: ["street", "traditional"], difficulty: "Medium", needs_fridge: true,
    ingredients: [ing("Goat intestines", 250, "g"), ing("Beef mince", 130, "g"), onion(), oil(1), salt(), garlic(), spice("Black pepper", 0.5, "1/2 tsp")],
    instructions: [
      "Turn the intestines inside out and wash with salt and lemon in several changes of water until completely clean.",
      "Fry the mince, onion, garlic, pepper and salt on medium heat for 5 minutes.",
      "Stuff loosely and tie both ends.",
      "Simmer gently in salted water for 40 minutes.",
      "Grill over medium charcoal for 10 to 15 minutes until browned and piping hot. Slice.",
    ],
  }),
  mk({
    id: "mishkaki", name: "Mishkaki", swahili_name: "Mishkaki", dish_role: "protein",
    description: "Marinated beef skewers grilled over charcoal.",
    category: "Snack", meal_type: "Dinner", prep_time_minutes: 75, cook_time_minutes: 15,
    cost_min_kes: 150, cost_max_kes: 280, audience: ST, region: "Coast", needs_fridge: true,
    ingredients: [ing("Beef", 270, "g"), ing("Lemon", 1, "piece"), oil(1), salt(), garlic(3), spice("Pilau masala", 1)],
    instructions: [
      "Cut the beef into 2 cm cubes. Mix with crushed garlic, lemon juice, pilau masala, oil and salt. Marinate at least 1 hour in the fridge.",
      "Thread onto skewers.",
      "Grill over hot charcoal for 10 to 15 minutes, turning often, until browned and cooked through.",
    ],
  }),
  mk({
    id: "fish-fry", name: "Fish Fry", swahili_name: "Samaki wa Kukaanga", dish_role: "protein",
    description: "Whole tilapia fried crisp with lemon.",
    category: "Seafood", meal_type: "Dinner", prep_time_minutes: 15, cook_time_minutes: 18,
    cost_min_kes: 205, cost_max_kes: 310, audience: ST, needs_fridge: true, tags: ["Protein-rich"], allergens: ["fish"],
    ingredients: [ing("Tilapia", 1, "piece", "1 medium fish"), oil(4), ing("Lemon", 1, "piece"), salt()],
    instructions: [
      "Clean the fish, slash each side 2 or 3 times, rub with salt and lemon and rest 10 minutes.",
      "Pat very dry so the oil does not spit.",
      "Fry in hot oil on medium for 7 to 8 minutes per side until golden and the flesh at the bone is white and flakes.",
    ],
  }),
  mk({
    id: "mince-stew", name: "Mince Stew", swahili_name: "Nyama ya Kusaga", dish_role: "protein",
    description: "Minced beef simmered with potato and tomato.",
    category: "Beef", meal_type: "Dinner", prep_time_minutes: 10, cook_time_minutes: 30,
    cost_min_kes: 135, cost_max_kes: 240, audience: CF, needs_fridge: true, tags: ["Quick"],
    ingredients: [ing("Beef mince", 170, "g"), ing("Potatoes", 1, "piece"), tomato(1), onion(), oil(2), salt(), garlic()],
    instructions: [
      "Fry the onion and garlic in the oil on medium heat until golden.",
      "Add the mince and cook 8 minutes, breaking up lumps, until browned.",
      "Add the tomato, diced potato, salt and 3/4 cup water.",
      "Cover and simmer on low for 15 minutes until the potato is soft and the gravy thick.",
    ],
  }),
  mk({
    id: "samaki-wa-kupaka", name: "Samaki wa Kupaka", swahili_name: "Samaki wa Kupaka", dish_role: "protein",
    description: "Fried fish coated in a spiced coconut sauce.",
    category: "Seafood", meal_type: "Lunch", prep_time_minutes: 20, cook_time_minutes: 25,
    cost_min_kes: 250, cost_max_kes: 385, audience: FT, region: "Coast", difficulty: "Medium", needs_fridge: true, allergens: ["fish"],
    ingredients: [ing("Tilapia", 1, "piece", "1 medium fish"), ing("Coconut milk", 0.5, "cup", "1/2 cup"), tomato(1), ing("Lemon", 1, "piece"), oil(4), salt(), spice("Chili powder", 1), spice("Turmeric", 0.5, "1/2 tsp")],
    instructions: [
      "Clean and slash the fish. Rub with salt, turmeric and lemon and rest 15 minutes.",
      "Pat dry and fry on medium heat for 6 to 7 minutes per side until golden and it flakes at the bone. Remove.",
      "Simmer the coconut milk, grated tomato, chili and salt on low for 8 minutes, stirring, until thick.",
      "Spoon over the fish and simmer 2 minutes.",
    ],
  }),
  mk({
    id: "mbuzi-stew", name: "Goat Stew", swahili_name: "Mchuzi wa Mbuzi", dish_role: "protein",
    description: "Goat slow-cooked in an onion and tomato gravy.",
    category: "Meat", meal_type: "Dinner", prep_time_minutes: 15, cook_time_minutes: 105,
    cost_min_kes: 195, cost_max_kes: 305, audience: FT, needs_fridge: true, tags: ["Weekend"],
    ingredients: [ing("Goat meat", 250, "g"), onion(), tomato(1), oil(2), salt(), garlic()],
    instructions: [
      "Simmer the goat with salt and 3 cups water, covered, on medium-low for 60 to 80 minutes until tender (about 30 minutes in a pressure cooker).",
      "Fry the sliced onion and garlic in the oil until golden.",
      "Add the tomato and cook until saucy.",
      "Add the meat and its stock and simmer 15 minutes until the gravy is thick.",
    ],
  }),
  mk({
    id: "sausage-fry", name: "Sausage Fry", swahili_name: "Soseji ya Kukaanga", dish_role: "protein",
    description: "Sausages fried with onion and tomato.",
    category: "Quick Meals", meal_type: "Dinner", prep_time_minutes: 5, cook_time_minutes: 15,
    cost_min_kes: 205, cost_max_kes: 305, audience: CS, needs_fridge: true, tags: ["Quick", "Bachelor-friendly"], allergens: ["gluten", "soy"],
    ingredients: [ing("Sausage", 4, "piece"), tomato(1), onion(), oil(2), salt()],
    instructions: [
      "Slice the sausages.",
      "Fry in the oil on medium heat for 6 to 8 minutes until browned and hot right through.",
      "Add the onion and tomato and cook 5 minutes until soft.",
    ],
  }),
  mk({
    id: "beef-burger", name: "Beef Burger", swahili_name: "Burger ya Nyama", dish_role: "protein",
    description: "Home-style burger with a juicy mince patty.",
    category: "Quick Meals", meal_type: "Dinner", prep_time_minutes: 15, cook_time_minutes: 15,
    cost_min_kes: 215, cost_max_kes: 325, audience: CS, needs_fridge: true, allergens: ["gluten", "eggs"],
    ingredients: [ing("Burger buns", 2, "piece"), ing("Beef mince", 200, "g"), ing("Egg", 1, "piece"), onion(), tomato(1), ing("Cabbage", 50, "g", "a handful"), oil(1), salt()],
    instructions: [
      "Mix the mince, half the onion (grated), the egg and salt. Shape 2 flat patties.",
      "Fry in the oil on medium for 6 to 7 minutes per side until no pink remains and juices run clear.",
      "Toast the buns on a dry pan for 1 minute.",
      "Fill with the patty, tomato, onion rings and shredded cabbage.",
    ],
  }),
  mk({
    id: "chicken-shawarma", name: "Chicken Shawarma", swahili_name: "Shawarma ya Kuku", dish_role: "protein",
    description: "Seasoned chicken rolled in chapati with cabbage and sauce.",
    category: "Quick Meals", meal_type: "Dinner", prep_time_minutes: 25, cook_time_minutes: 15,
    cost_min_kes: 240, cost_max_kes: 385, audience: CS, difficulty: "Medium", needs_fridge: true, allergens: ["gluten", "eggs"],
    ingredients: [ing("Chicken breast", 300, "g"), ing("Chapati", 2, "piece"), ing("Cabbage", 50, "g", "a handful"), ing("Lemon", 1, "piece"), ing("Mayonnaise", 2, "tbsp"), oil(2), salt(), garlic(), spice("Curry powder", 1)],
    instructions: [
      "Slice the chicken thinly and marinate with half the garlic, the curry powder, lemon juice and salt for 15 minutes in the fridge.",
      "Fry in the oil on medium-high for 8 to 10 minutes until browned with no pink inside.",
      "Mix the mayonnaise with the rest of the garlic and a little lemon.",
      "Spread on warm chapati, add cabbage and chicken, roll tightly and toast 1 minute per side.",
    ],
  }),

  // ---------- Greens and sides ----------
  mk({
    id: "sukuma-wiki", name: "Sukuma Wiki", swahili_name: "Sukuma Wiki", dish_role: "greens",
    description: "The everyday greens with tomato and onion.",
    category: "Side Dish", meal_type: "Dinner", prep_time_minutes: 8, cook_time_minutes: 15,
    cost_min_kes: 85, cost_max_kes: 135, audience: CFT, tags: ["Quick", "Bachelor-friendly"],
    ingredients: [ing("Sukuma wiki", 1, "bunch"), tomato(2), onion(), oil(2), salt()],
    instructions: [
      "Wash the sukuma, remove the thick stems and slice thinly.",
      FRY_ONION,
      SAUCE,
      "Add the sukuma and salt and cook on medium, stirring, for 5 to 7 minutes until tender but still bright green.",
    ],
  }),
  mk({
    id: "cabbage-fry", name: "Fried Cabbage", swahili_name: "Kabichi ya Kukaanga", dish_role: "greens",
    description: "Crisp-tender cabbage with carrot, tomato and onion.",
    category: "Side Dish", meal_type: "Dinner", prep_time_minutes: 8, cook_time_minutes: 12,
    cost_min_kes: 65, cost_max_kes: 105, audience: CFT, tags: ["Quick", "Bachelor-friendly"],
    ingredients: [ing("Cabbage", 0.33, "head", "1/3 head"), ing("Carrot", 1, "piece"), tomato(1), onion(), oil(2), salt()],
    instructions: [
      "Shred the cabbage finely and grate the carrot.",
      "Fry the onion in the oil on medium until soft, then add the tomato for 3 minutes.",
      "Add the cabbage, carrot and salt and cook uncovered on medium-high for 5 to 6 minutes until tender with a slight crunch.",
    ],
  }),
  mk({
    id: "saget", name: "Saget", swahili_name: "Saget", dish_role: "greens",
    description: "Spider plant leaves with tomato, onion and a little milk.",
    category: "Side Dish", meal_type: "Dinner", prep_time_minutes: 10, cook_time_minutes: 30,
    cost_min_kes: 65, cost_max_kes: 110, audience: FT, region: "Rift Valley", allergens: ["milk"],
    ingredients: [ing("Saget", 1, "bunch"), tomato(1), onion(), oil(2), salt(), ing("Milk", 0.25, "cup", "1/4 cup", true)],
    instructions: [
      "Pick and wash the leaves. Boil 10 minutes, drain and chop.",
      "Fry the onion in the oil on medium until golden, then cook the tomato until saucy.",
      "Add the saget and salt, cover and cook on low for 8 to 10 minutes until tender.",
      "Stir in the milk and simmer 2 minutes.",
    ],
  }),
  mk({
    id: "pilipili-sauce", name: "Pilipili Sauce", swahili_name: "Pilipili ya Kukaanga", dish_role: "greens",
    description: "A fresh chilli and tomato sauce.",
    category: "Side Dish", meal_type: "Snack", prep_time_minutes: 10, cook_time_minutes: 10,
    cost_min_kes: 45, cost_max_kes: 100, audience: ST, tags: ["Quick"],
    ingredients: [ing("Chili", 2, "piece"), tomato(1), onion(0.5, "1/2"), ing("Lemon", 0.5, "piece", "1/2"), oil(1), salt(), garlic(1)],
    instructions: [
      "Chop the chilies, tomato, onion and garlic. Wash your hands well after handling chilli.",
      "Cook in the oil with salt on medium-low for 8 minutes until soft and thick.",
      "Mash, add lemon juice and cool. Keep in the fridge and use within 3 days.",
    ],
  }),

  // ---------- Drinks ----------
  mk({
    id: "uji-wa-mahindi", name: "Maize Uji", swahili_name: "Uji wa Mahindi", dish_role: "drink",
    description: "Smooth maize porridge with sugar and lemon.",
    category: "Breakfast", meal_type: "Breakfast", prep_time_minutes: 3, cook_time_minutes: 20,
    cost_min_kes: 5, cost_max_kes: 20, audience: CFT, one_pot: true, tags: ["One-pot", "Bachelor-friendly"],
    ingredients: [ing("Maize flour", 0.5, "cup", "1/2 cup"), ing("Water", 3, "cup"), ing("Sugar", 2, "tbsp"), ing("Lemon", 0.5, "piece", "1/2", true)],
    instructions: [
      "Whisk the flour with 1 cup cold water until smooth.",
      "Boil the other 2 cups and pour in the paste while stirring.",
      "Cook on low for 15 minutes, stirring often, until thick with no raw flour taste.",
      "Add sugar and lemon.",
    ],
  }),
  mk({
    id: "embe-smoothie", name: "Mango Smoothie", swahili_name: "Smoothie ya Embe", dish_role: "drink",
    description: "Thick mango smoothie with milk.",
    category: "Beverage", meal_type: "Snack", prep_time_minutes: 5, cook_time_minutes: 0,
    cost_min_kes: 95, cost_max_kes: 160, audience: CF, tags: ["Quick"], allergens: ["milk"],
    ingredients: [ing("Mango", 2, "piece"), ing("Milk", 1, "cup"), ing("Sugar", 1, "tsp", undefined, true)],
    instructions: [
      "Wash and peel the mangoes and cut the flesh from the seed.",
      "Blend with cold pasteurised or boiled and cooled milk, and sugar if needed, until smooth.",
      "Serve at once.",
    ],
  }),
  mk({
    id: "ndizi-smoothie", name: "Banana Smoothie", swahili_name: "Smoothie ya Ndizi", dish_role: "drink",
    description: "Filling banana and milk smoothie.",
    category: "Beverage", meal_type: "Breakfast", prep_time_minutes: 5, cook_time_minutes: 0,
    cost_min_kes: 75, cost_max_kes: 140, audience: CF, tags: ["Quick", "Bachelor-friendly"], allergens: ["milk"],
    ingredients: [ing("Ripe bananas", 3, "piece"), ing("Milk", 1, "cup"), ing("Sugar", 1, "tsp", undefined, true)],
    instructions: [
      "Peel and break up the bananas.",
      "Blend with cold pasteurised or boiled and cooled milk until smooth.",
      "Taste, add sugar if needed and serve at once.",
    ],
  }),
  mk({
    id: "passion-juice", name: "Passion Juice", swahili_name: "Juisi ya Pasheni", dish_role: "drink",
    description: "Fresh, tangy passion fruit juice.",
    category: "Beverage", meal_type: "Snack", prep_time_minutes: 10, cook_time_minutes: 0,
    cost_min_kes: 45, cost_max_kes: 85, audience: CFT, tags: ["Quick"],
    ingredients: [ing("Passion fruit", 4, "piece"), ing("Sugar", 3, "tbsp"), ing("Water", 2, "cup")],
    instructions: [
      "Wash the fruits, halve them and scoop the pulp into a jug.",
      "Add the sugar and safe drinking water and stir until dissolved.",
      "Strain if you like and serve cold.",
    ],
  }),

  // ---------- Fruit ----------
  mk({
    id: "ndizi-kaanga", name: "Fried Ripe Bananas", swahili_name: "Ndizi Kaanga", dish_role: "fruit",
    description: "Ripe bananas fried until caramelised.",
    category: "Snack", meal_type: "Snack", prep_time_minutes: 3, cook_time_minutes: 8,
    cost_min_kes: 70, cost_max_kes: 135, audience: CF, tags: ["Quick", "Bachelor-friendly"],
    ingredients: [ing("Ripe bananas", 3, "piece"), oil(3), ing("Sugar", 1, "tsp", undefined, true)],
    instructions: [
      "Peel the bananas and halve them lengthways.",
      "Heat the oil on medium.",
      "Fry 2 to 3 minutes per side until golden brown and soft. Sprinkle with sugar.",
    ],
  }),
  mk({
    id: "fruit-salad", name: "Fruit Salad", swahili_name: "Saladi ya Matunda", dish_role: "fruit",
    description: "Fresh mango, banana and orange.",
    category: "Dessert", meal_type: "Snack", prep_time_minutes: 10, cook_time_minutes: 0,
    cost_min_kes: 75, cost_max_kes: 150, audience: CF, tags: ["Quick"],
    ingredients: [ing("Mango", 1, "piece"), ing("Ripe bananas", 1, "piece"), ing("Orange", 1, "piece"), ing("Lemon", 0.5, "piece", "1/2", true)],
    instructions: [
      "Wash the fruit, then peel and cut into bite-size pieces.",
      "Mix with the orange juice and a squeeze of lemon.",
      "Serve soon, chilled if you can.",
    ],
  }),
];

export const batch04Plates: SeedPlate[] = [
  plate({
    id: "ugali-nyama-choma", name: "Ugali & Nyama Choma", swahili_name: "Ugali na Nyama Choma",
    description: "Grilled beef with kachumbari and hot ugali.", category: "Ugali", meal_type: "Dinner",
    prep_time_minutes: 25, cook_time_minutes: 50, difficulty: "Medium", needs_fridge: true, tags: ["Weekend"],
    audience: ["family", "street", "traditional"],
    plate_parts: [pick("meat", "nyama-choma-grilled-meat"), fixed("kachumbari"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "chapati-maharagwe", name: "Chapati & Beans", swahili_name: "Chapati na Maharagwe",
    description: "Warm chapati with bean stew.", category: "Chapati", meal_type: "Dinner",
    prep_time_minutes: 20, cook_time_minutes: 110, audience: CFT, tags: ["Batch-cook"],
    plate_parts: [pick("legumes", "maharagwe-stew"), fixed("chapati"), optionalFruit()],
  }),
  plate({
    id: "chapati-minji", name: "Chapati & Peas", swahili_name: "Chapati na Minji",
    description: "Soft chapati with thick peas stew.", category: "Chapati", meal_type: "Dinner",
    prep_time_minutes: 20, cook_time_minutes: 70, audience: CFT, tags: ["Batch-cook"],
    plate_parts: [pick("legumes", "minji-stew"), fixed("chapati"), optionalFruit()],
  }),
  plate({
    id: "chapati-kamande", name: "Chapati & Lentils", swahili_name: "Chapati na Kamande",
    description: "Chapati with protein-rich lentil stew.", category: "Chapati", meal_type: "Dinner",
    prep_time_minutes: 30, cook_time_minutes: 45, audience: CF, tags: ["Protein-rich"],
    plate_parts: [pick("legumes", "kamande-stew"), fixed("chapati"), optionalFruit()],
  }),
  plate({
    id: "chapati-kunde", name: "Chapati & Cowpeas", swahili_name: "Chapati na Kunde",
    description: "Chapati with cowpeas in tomato sauce.", category: "Chapati", meal_type: "Dinner",
    prep_time_minutes: 20, cook_time_minutes: 75, audience: CFT, tags: ["Batch-cook"],
    plate_parts: [pick("legumes", "kunde-cowpeas-stew"), fixed("chapati"), optionalFruit()],
  }),
  plate({
    id: "chapati-mayai", name: "Chapati & Eggs", swahili_name: "Chapati na Mayai",
    description: "Fried eggs, warm chapati and chai.", category: "Chapati", meal_type: "Breakfast",
    prep_time_minutes: 35, cook_time_minutes: 30, audience: CS, tags: ["Weekend"],
    plate_parts: [pick("eggs", "mayai-fry"), fixed("chapati"), pick("drinks", "kenyan-tea")],
  }),
  plate({
    id: "chapati-sukuma", name: "Chapati & Sukuma", swahili_name: "Chapati na Sukuma Wiki",
    description: "Chapati with sukuma wiki.", category: "Chapati", meal_type: "Dinner",
    prep_time_minutes: 35, cook_time_minutes: 30, audience: CF, tags: ["Bachelor-friendly"],
    plate_parts: [pick("greens", "sukuma-wiki"), fixed("chapati"), optionalFruit()],
  }),
  plate({
    id: "chapati-nyama", name: "Chapati & Beef Stew", swahili_name: "Chapati na Nyama",
    description: "Tender beef stew with warm chapati.", category: "Chapati", meal_type: "Dinner",
    prep_time_minutes: 30, cook_time_minutes: 75, audience: FT, needs_fridge: true,
    plate_parts: [pick("meat", "kenyan-beef-stew"), fixed("chapati"), optionalFruit()],
  }),
  plate({
    id: "mukimo-nyama", name: "Mukimo & Beef Stew", swahili_name: "Mukimo na Nyama",
    description: "Green mukimo with beef stew.", category: "Potatoes", meal_type: "Dinner",
    prep_time_minutes: 30, cook_time_minutes: 75, audience: FT, region: "Central", needs_fridge: true, tags: ["Weekend"],
    plate_parts: [pick("meat", "kenyan-beef-stew"), fixed("mukimo"), optionalFruit()],
  }),
  plate({
    id: "chips-kuku", name: "Chips Kuku", swahili_name: "Chips Kuku",
    description: "Chips with fried chicken and kachumbari.", category: "Potatoes", meal_type: "Dinner",
    prep_time_minutes: 25, cook_time_minutes: 55, audience: ST, region: "Nairobi", needs_fridge: true,
    plate_parts: [fixed("kuku-fry"), fixed("chips"), fixed("kachumbari"), optionalFruit()],
  }),
  plate({
    id: "viazi-vilivyopondwa", name: "Mashed Potatoes & Stew", swahili_name: "Viazi Vilivyopondwa na Nyama",
    description: "Creamy mash with beef stew.", category: "Potatoes", meal_type: "Dinner",
    prep_time_minutes: 20, cook_time_minutes: 75, audience: FT, needs_fridge: true,
    plate_parts: [pick("meat", "kenyan-beef-stew"), fixed("viazi-mash"), optionalFruit()],
  }),
  plate({
    id: "viazi-vitamu", name: "Sweet Potatoes & Chai", swahili_name: "Viazi Vitamu na Chai",
    description: "Boiled sweet potatoes with hot chai.", category: "Breakfast", meal_type: "Breakfast",
    prep_time_minutes: 5, cook_time_minutes: 35, audience: CFT, tags: ["Bachelor-friendly"],
    plate_parts: [fixed("viazi-vitamu-boiled"), pick("drinks", "kenyan-tea")],
  }),
  plate({
    id: "indomie-mayai", name: "Indomie & Egg", swahili_name: "Indomie na Yai",
    description: "Instant noodles with fried eggs.", category: "Pasta", meal_type: "Dinner",
    prep_time_minutes: 3, cook_time_minutes: 14, audience: CS, tags: ["Quick", "Bachelor-friendly"],
    plate_parts: [pick("eggs", "mayai-fry"), fixed("indomie-noodles"), optionalFruit()],
  }),
  plate({
    id: "chapati-chai", name: "Chapati & Chai", swahili_name: "Chapati na Chai",
    description: "Warm chapati with milky chai.", category: "Breakfast", meal_type: "Breakfast",
    prep_time_minutes: 30, cook_time_minutes: 22, audience: CFT, tags: ["Weekend"],
    plate_parts: [fixed("chapati"), pick("drinks", "kenyan-tea")],
  }),
];