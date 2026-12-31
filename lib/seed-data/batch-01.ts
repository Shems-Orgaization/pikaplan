// lib/seed-data/batch-01.ts
// Batch 1, converted to the plate system. Ids are unchanged.
// Every part serves 2. Plate costs and ingredients come from buildPlate.

import { fixed, optionalFruit, pick } from "./batch-05";
import { ing, type SeedPlate, type SeedRecipeV2 } from "./recipe-v2";

type PlateInput = Pick<
  SeedPlate,
  | "id" | "name" | "swahili_name" | "description" | "category" | "meal_type"
  | "prep_time_minutes" | "cook_time_minutes" | "audience" | "plate_parts"
> &
  Partial<Pick<SeedPlate, "difficulty" | "region" | "needs_fridge" | "tags">>;

const plate = (input: PlateInput): SeedPlate => ({
  servings: 2,
  difficulty: "Easy",
  region: "Nationwide",
  one_pot: false,
  needs_fridge: false,
  tags: [],
  ...input,
});

type PartInput = Omit<
  SeedRecipeV2,
  "servings" | "difficulty" | "region" | "one_pot" | "needs_fridge" | "tags" | "allergens" | "plate_parts"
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

export const batch01Parts: SeedRecipeV2[] = [
  part({
    id: "chapati", name: "Chapati", swahili_name: "Chapati", dish_role: "base",
    description: "Soft, layered chapati.",
    category: "Chapati", meal_type: "Snack", difficulty: "Medium", tags: ["Weekend"], allergens: ["gluten"],
    prep_time_minutes: 35, cook_time_minutes: 15, cost_min_kes: 40, cost_max_kes: 60,
    audience: ["comrade", "family", "street", "traditional"],
    ingredients: [
      ing("Wheat flour", 2, "cup"), ing("Hot water", 0.75, "cup", "3/4 cup"), ing("Cooking oil", 4, "tbsp"), salt(), ing("Sugar", 1, "tsp", undefined, true),
    ],
    instructions: [
      "Mix the flour, salt and sugar. Rub in 1 tbsp oil.",
      "Add hot (not boiling) water little by little and knead 8 to 10 minutes until soft and not sticky. Cover and rest 20 minutes.",
      "Divide into 4. Roll each thin, brush with oil, roll into a rope, coil and rest 5 minutes.",
      "Roll each coil into a circle about 3 mm thick.",
      "Cook on a dry pan on medium heat for 1 minute, flip, brush with oil and cook 1 to 2 minutes a side until golden spots appear and no raw dough shows.",
      "Stack in a clean cloth to keep soft.",
    ],
  }),
  part({
    id: "githeri", name: "Githeri", swahili_name: "Githeri", dish_role: "base",
    description: "Maize and beans slow-cooked, then fried with tomato and onion.",
    category: "Beans", meal_type: "Lunch", region: "Central", one_pot: true, tags: ["One-pot", "Batch-cook", "Leftover-friendly"],
    prep_time_minutes: 10, cook_time_minutes: 105, cost_min_kes: 55, cost_max_kes: 105,
    audience: ["comrade", "family", "traditional"],
    ingredients: [
      ing("Dried maize", 0.5, "cup", "1/2 cup"), ing("Beans", 0.5, "cup", "1/2 cup"), ing("Tomato", 1, "piece"), ing("Onion", 1, "piece"), ing("Cooking oil", 1, "tbsp"), salt(), ing("Carrot", 1, "piece", undefined, true),
    ],
    instructions: [
      "Sort, wash and soak the maize and beans overnight if you can.",
      "Boil together in plenty of water on medium heat for 60 to 90 minutes, adding hot water as needed, until both are soft (about 35 minutes in a pressure cooker).",
      "Fry the onion in the oil on medium heat until golden, then cook the tomato and carrot for 5 minutes until soft.",
      "Add the maize and beans with some liquid and salt. Simmer on low for 10 minutes until thick.",
    ],
  }),
  part({
    id: "mukimo", name: "Mukimo", swahili_name: "Mukimo", dish_role: "base",
    description: "Potatoes, maize and peas mashed green with leaves.",
    category: "Potatoes", meal_type: "Dinner", region: "Central", one_pot: true, tags: ["One-pot"],
    prep_time_minutes: 15, cook_time_minutes: 25, cost_min_kes: 45, cost_max_kes: 75,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Potatoes", 350, "g", "2 large"), ing("Boiled maize", 0.75, "cup", "3/4 cup"), ing("Peas", 0.33, "cup", "1/3 cup"), ing("Sukuma wiki", 0.5, "bunch", "1/2 bunch, or pumpkin leaves"), ing("Cooking oil", 1, "tbsp"), salt(),
    ],
    instructions: [
      "Peel and chunk the potatoes. Wash and finely chop the leaves.",
      "Boil the potatoes, peas and maize in salted water on medium heat for 18 to 20 minutes until the potatoes break easily.",
      "Add the leaves for the last 3 minutes.",
      "Drain, keeping 1/2 cup water. Mash roughly, adding water until soft but firm, then stir in the oil.",
    ],
  }),
  part({
    id: "viazi-karai", name: "Viazi Karai", swahili_name: "Viazi Karai", dish_role: "base",
    description: "Coastal battered potatoes fried crisp.",
    category: "Potatoes", meal_type: "Snack", region: "Coast", tags: ["Quick"], allergens: ["gluten"],
    prep_time_minutes: 10, cook_time_minutes: 20, cost_min_kes: 100, cost_max_kes: 170,
    audience: ["street", "family"],
    ingredients: [
      ing("Potatoes", 500, "g", "4 medium"), ing("Wheat flour", 0.5, "cup", "1/2 cup"), ing("Cooking oil", 250, "ml", "250 ml for frying"), salt(), ing("Turmeric", 0.5, "tsp", "1/2 tsp", true), ing("Chili powder", 0.5, "tsp", "1/2 tsp", true), ing("Lemon", 1, "piece", undefined, true),
    ],
    instructions: [
      "Peel the potatoes and cut into thick wedges. Boil in salted water for 7 to 8 minutes until a knife just goes in, then drain and dry.",
      "Whisk the flour, turmeric, chili and salt with about 1/3 cup water into a thick batter.",
      "Heat the oil on medium-high until a drop of batter sizzles and floats.",
      "Coat the wedges and fry in batches for 4 to 5 minutes until golden and crisp. Drain and squeeze over lemon.",
    ],
  }),
  part({
    id: "rolex", name: "Rolex", swahili_name: "Rolex", dish_role: "base",
    description: "Chapati rolled around a thin vegetable omelette.",
    category: "Quick Meals", meal_type: "Breakfast", one_pot: true, tags: ["Bachelor-friendly", "Quick"], allergens: ["gluten", "eggs"],
    prep_time_minutes: 8, cook_time_minutes: 12, cost_min_kes: 130, cost_max_kes: 190,
    audience: ["comrade", "street"],
    ingredients: [
      ing("Chapati", 2, "piece"), ing("Eggs", 4, "piece"), ing("Tomato", 1, "piece"), ing("Onion", 0.5, "piece", "1/2"), ing("Cabbage", 100, "g", "2 small handfuls"), ing("Cooking oil", 2, "tbsp"), salt(),
    ],
    instructions: [
      "Chop the tomato, onion and cabbage very finely.",
      "Beat them with the eggs and salt.",
      "Heat half the oil on medium, pour in half the mixture and spread thin.",
      "When nearly set, press a warm chapati on top for 20 seconds, flip and cook until no runny egg is left.",
      "Roll tightly. Repeat for the second.",
    ],
  }),
  part({
    id: "uji-wa-wimbi", name: "Uji", swahili_name: "Uji wa Wimbi", dish_role: "drink",
    description: "Warm millet porridge.",
    category: "Breakfast", meal_type: "Breakfast", one_pot: true, tags: ["One-pot", "Bachelor-friendly"], allergens: ["milk"],
    prep_time_minutes: 3, cook_time_minutes: 18, cost_min_kes: 10, cost_max_kes: 35,
    audience: ["comrade", "family", "traditional"],
    ingredients: [
      ing("Millet flour", 0.5, "cup", "1/2 cup"), ing("Water", 3, "cup"), ing("Sugar", 2, "tbsp"), ing("Lemon", 0.5, "piece", "1/2", true), ing("Milk", 0.25, "cup", "1/4 cup", true),
    ],
    instructions: [
      "Whisk the flour with 1 cup cold water until no lumps remain.",
      "Boil the other 2 cups on high heat and pour in the paste while stirring.",
      "Cook on low for 12 to 15 minutes, stirring often, until thick, smooth and with no raw flour taste.",
      "Stir in sugar, then lemon or milk.",
    ],
  }),
];

export const batch01Plates: SeedPlate[] = [
  plate({
    id: "ugali-sukuma-wiki", name: "Ugali & Sukuma Wiki", swahili_name: "Ugali na Sukuma Wiki",
    description: "The everyday Kenyan plate: firm ugali with soft greens.",
    category: "Ugali", meal_type: "Dinner", tags: ["Bachelor-friendly", "Quick"],
    prep_time_minutes: 10, cook_time_minutes: 30, audience: ["comrade", "family", "traditional"],
    plate_parts: [pick("greens", "sukuma-wiki"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "ugali-mayai", name: "Ugali & Mayai", swahili_name: "Ugali na Mayai",
    description: "Eggs with tomato and onion beside hot ugali.",
    category: "Eggs", meal_type: "Dinner", tags: ["Bachelor-friendly", "Quick"],
    prep_time_minutes: 5, cook_time_minutes: 22, audience: ["comrade", "family"],
    plate_parts: [pick("eggs", "mayai-fry"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "ugali-cabbage", name: "Ugali & Fried Cabbage", swahili_name: "Ugali na Kabichi",
    description: "Cheap and filling: crisp-tender cabbage with ugali.",
    category: "Ugali", meal_type: "Dinner", tags: ["Bachelor-friendly", "Quick"],
    prep_time_minutes: 10, cook_time_minutes: 27, audience: ["comrade", "family"],
    plate_parts: [pick("greens", "cabbage-fry"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "ugali-omena", name: "Ugali & Omena", swahili_name: "Ugali na Omena",
    description: "Small fish in tomato and onion with ugali, a lakeside favourite.",
    category: "Omena", meal_type: "Dinner", region: "Nyanza", tags: ["Protein-rich"],
    prep_time_minutes: 12, cook_time_minutes: 35, audience: ["comrade", "family", "traditional"],
    plate_parts: [pick("fish", "omena-stew"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "ugali-nyama-stew", name: "Ugali & Beef Stew", swahili_name: "Ugali na Nyama",
    description: "Tender beef in thick gravy with ugali.",
    category: "Beef", meal_type: "Dinner", needs_fridge: true, tags: ["Leftover-friendly"],
    prep_time_minutes: 15, cook_time_minutes: 80, audience: ["family", "traditional"],
    plate_parts: [pick("meat", "kenyan-beef-stew"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "mchele-ndengu", name: "Rice & Ndengu", swahili_name: "Mchele na Ndengu",
    description: "Green grams stewed in tomato and onion over rice.",
    category: "Ndengu", meal_type: "Lunch", tags: ["Batch-cook", "Leftover-friendly"],
    prep_time_minutes: 12, cook_time_minutes: 70, audience: ["comrade", "family", "traditional"],
    plate_parts: [pick("legumes", "ndengu-stew"), pick("rice", "wali-mweupe"), optionalFruit()],
  }),
  plate({
    id: "mchele-maharagwe", name: "Rice & Beans", swahili_name: "Mchele na Maharagwe",
    description: "Soft bean stew with plain rice.",
    category: "Beans", meal_type: "Lunch", tags: ["Batch-cook", "Leftover-friendly"],
    prep_time_minutes: 12, cook_time_minutes: 105, audience: ["comrade", "family", "traditional"],
    plate_parts: [pick("legumes", "maharagwe-stew"), pick("rice", "wali-mweupe"), optionalFruit()],
  }),
  plate({
    id: "chapati-ndengu", name: "Chapati & Ndengu", swahili_name: "Chapati na Ndengu",
    description: "Warm chapati with thick green grams.",
    category: "Ndengu", meal_type: "Dinner", tags: ["Batch-cook"],
    prep_time_minutes: 20, cook_time_minutes: 70, audience: ["comrade", "family", "traditional"],
    plate_parts: [pick("legumes", "ndengu-stew"), fixed("chapati"), optionalFruit()],
  }),
  plate({
    id: "chips-mayai", name: "Chips Mayai", swahili_name: "Chips Mayai",
    description: "Golden chips set in an egg omelette, with kachumbari.",
    category: "Eggs", meal_type: "Dinner", region: "Nairobi", tags: ["Bachelor-friendly"],
    prep_time_minutes: 15, cook_time_minutes: 30, audience: ["comrade", "street"],
    plate_parts: [fixed("chips"), fixed("chips-mayai-omelette"), fixed("kachumbari"), optionalFruit()],
  }),
];