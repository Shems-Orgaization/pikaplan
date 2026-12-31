// lib/seed-data/batch-02.ts
// Batch 2, converted to the plate system. Ids are unchanged.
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

export const batch02Parts: SeedRecipeV2[] = [
  part({
    id: "wali-wa-nazi", name: "Coconut Rice", swahili_name: "Wali wa Nazi", dish_role: "base",
    description: "Creamy coconut rice from the coast.",
    category: "Rice", meal_type: "Lunch", region: "Coast", one_pot: true, tags: ["One-pot"],
    prep_time_minutes: 5, cook_time_minutes: 25, cost_min_kes: 75, cost_max_kes: 125,
    audience: ["family", "traditional"],
    ingredients: [
      ing("Rice", 1, "cup"), ing("Coconut milk", 1, "cup"), ing("Water", 1, "cup"), ing("Salt", 0.5, "tsp", "1/2 tsp"), ing("Sugar", 1, "tsp", undefined, true),
    ],
    instructions: [
      "Sort and rinse the rice, then drain.",
      "Bring the coconut milk, water, salt and sugar to a gentle boil on medium heat, stirring.",
      "Add the rice, stir once, cover tightly and cook on the lowest heat for 18 to 20 minutes until the liquid is gone and the grains are soft.",
      "Rest 5 minutes and fluff.",
    ],
  }),
];

export const batch02Plates: SeedPlate[] = [
  plate({
    id: "ugali-samaki", name: "Ugali & Fried Fish", swahili_name: "Ugali na Samaki",
    description: "Crisp fried tilapia with kachumbari and ugali.",
    category: "Ugali", meal_type: "Dinner", difficulty: "Medium", region: "Nyanza", needs_fridge: true, tags: ["Protein-rich"],
    prep_time_minutes: 20, cook_time_minutes: 35, audience: ["family", "traditional"],
    plate_parts: [pick("fish", "fish-fry"), fixed("kachumbari"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "ugali-matumbo", name: "Ugali & Matumbo", swahili_name: "Ugali na Matumbo",
    description: "Tender tripe in tomato and onion sauce with ugali.",
    category: "Ugali", meal_type: "Dinner", difficulty: "Medium", needs_fridge: true, tags: ["Leftover-friendly"],
    prep_time_minutes: 20, cook_time_minutes: 115, audience: ["family", "traditional"],
    plate_parts: [pick("meat", "matumbo-stew"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "ugali-maini", name: "Ugali & Liver", swahili_name: "Ugali na Maini",
    description: "Quick-fried beef liver with ugali.",
    category: "Ugali", meal_type: "Dinner", needs_fridge: true, tags: ["Quick", "Protein-rich"],
    prep_time_minutes: 12, cook_time_minutes: 27, audience: ["comrade", "family"],
    plate_parts: [pick("meat", "maini-fry"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "ugali-kuku", name: "Ugali & Chicken Stew", swahili_name: "Ugali na Kuku",
    description: "Chicken in a rich tomato gravy with ugali.",
    category: "Ugali", meal_type: "Dinner", needs_fridge: true, tags: ["Protein-rich"],
    prep_time_minutes: 12, cook_time_minutes: 62, audience: ["family", "traditional"],
    plate_parts: [pick("chicken", "kuku-stew"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "managu-stew", name: "Ugali & Managu", swahili_name: "Ugali na Managu",
    description: "African nightshade with ugali.",
    category: "Ugali", meal_type: "Dinner", region: "Western", tags: ["Bachelor-friendly"],
    prep_time_minutes: 15, cook_time_minutes: 42, audience: ["comrade", "family", "traditional"],
    plate_parts: [pick("greens", "managu"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "ugali-terere", name: "Ugali & Terere", swahili_name: "Ugali na Terere",
    description: "Soft amaranth greens with ugali.",
    category: "Ugali", meal_type: "Dinner", tags: ["Bachelor-friendly", "Quick"],
    prep_time_minutes: 12, cook_time_minutes: 27, audience: ["comrade", "family", "traditional"],
    plate_parts: [pick("greens", "terere"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "ugali-mrenda", name: "Ugali & Mrenda", swahili_name: "Ugali na Mrenda",
    description: "Silky jute mallow leaves with ugali.",
    category: "Ugali", meal_type: "Dinner", region: "Western", tags: ["Bachelor-friendly"],
    prep_time_minutes: 12, cook_time_minutes: 32, audience: ["family", "traditional"],
    plate_parts: [pick("greens", "mrenda"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "ugali-kunde", name: "Ugali & Kunde Leaves", swahili_name: "Ugali na Kunde",
    description: "Cowpea leaves with ugali.",
    category: "Ugali", meal_type: "Dinner", tags: ["Bachelor-friendly"],
    prep_time_minutes: 12, cook_time_minutes: 37, audience: ["comrade", "family", "traditional"],
    plate_parts: [pick("greens", "kunde-leaves"), fixed("ugali"), optionalFruit()],
  }),
  plate({
    id: "mchele-minji", name: "Rice & Peas", swahili_name: "Mchele na Minji",
    description: "Peas stewed in tomato and onion over rice.",
    category: "Rice", meal_type: "Lunch", tags: ["Batch-cook", "Leftover-friendly"],
    prep_time_minutes: 12, cook_time_minutes: 70, audience: ["comrade", "family", "traditional"],
    plate_parts: [pick("legumes", "minji-stew"), pick("rice", "wali-mweupe"), optionalFruit()],
  }),
  plate({
    id: "mchele-kamande", name: "Rice & Lentils", swahili_name: "Mchele na Kamande",
    description: "A fast, protein-rich plate with no soaking.",
    category: "Rice", meal_type: "Lunch", tags: ["Protein-rich", "Bachelor-friendly"],
    prep_time_minutes: 8, cook_time_minutes: 50, audience: ["comrade", "family"],
    plate_parts: [pick("legumes", "kamande-stew"), pick("rice", "wali-mweupe"), optionalFruit()],
  }),
  plate({
    id: "mchele-kunde", name: "Rice & Cowpeas", swahili_name: "Mchele na Kunde",
    description: "Cowpeas in tomato sauce with rice.",
    category: "Rice", meal_type: "Lunch", tags: ["Batch-cook", "Leftover-friendly"],
    prep_time_minutes: 12, cook_time_minutes: 75, audience: ["comrade", "family", "traditional"],
    plate_parts: [pick("legumes", "kunde-cowpeas-stew"), pick("rice", "wali-mweupe"), optionalFruit()],
  }),
  plate({
    id: "mchele-kabichi", name: "Rice & Fried Cabbage", swahili_name: "Mchele na Kabichi",
    description: "A budget plate of rice and crisp fried cabbage.",
    category: "Rice", meal_type: "Dinner", tags: ["Bachelor-friendly", "Quick"],
    prep_time_minutes: 10, cook_time_minutes: 30, audience: ["comrade", "family"],
    plate_parts: [pick("greens", "cabbage-fry"), pick("rice", "wali-mweupe"), optionalFruit()],
  }),
  plate({
    id: "mchele-nyama", name: "Rice & Beef Stew", swahili_name: "Mchele na Nyama",
    description: "Soft beef in thick gravy over rice.",
    category: "Rice", meal_type: "Lunch", needs_fridge: true, tags: ["Leftover-friendly"],
    prep_time_minutes: 15, cook_time_minutes: 85, audience: ["family", "traditional"],
    plate_parts: [pick("meat", "kenyan-beef-stew"), pick("rice", "wali-mweupe"), optionalFruit()],
  }),
  plate({
    id: "pilau", name: "Beef Pilau", swahili_name: "Pilau",
    description: "Spiced beef rice with fresh kachumbari.",
    category: "Rice", meal_type: "Lunch", difficulty: "Medium", region: "Coast", needs_fridge: true, tags: ["Weekend"],
    prep_time_minutes: 20, cook_time_minutes: 75, audience: ["family", "traditional"],
    plate_parts: [fixed("pilau-nyama"), fixed("kachumbari"), optionalFruit()],
  }),
];