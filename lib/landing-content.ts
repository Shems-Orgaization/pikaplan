// lib/landing-content.ts
// Copy and data for the landing page. Edit text here; layout lives in the components.

import {
  BookOpen,
  Calendar,
  ChefHat,
  Flame,
  Heart,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Utensils,
  Zap,
} from "lucide-react";

import { LANDING_IMAGES } from "@/lib/landing-images";

export const STEPS = [
  { title: "Set your budget", text: "Pick what you can spend and how much time you have." },
  {
    title: "Choose a meal",
    text: "Browse real Kenyan meals with cost estimates, or match recipes to your pantry.",
  },
  {
    title: "Plan, shop and cook",
    text: "Add it to your week, send ingredients to a shopping list, then cook step by step. Ask Chakula whenever you get stuck.",
  },
];

/** Costs and times match the recipes in the app. */
export const MEALS = [
  { title: "Coastal Spiced Pilau", dish: "Pilau", cost: "KES 250–340", time: "75 min", img: LANDING_IMAGES.pilau, alt: "Beef pilau, spiced rice with tender beef" },
  { title: "Swahili Coconut Rice", dish: "Wali wa Nazi", cost: "KES 90–130", time: "30 min", img: LANDING_IMAGES.coconutRice, alt: "Fragrant coconut rice" },
  { title: "Charcoal Nyama Choma", dish: "Nyama Choma", cost: "KES 270–380", time: "60 min", img: LANDING_IMAGES.nyamaChoma, alt: "Charcoal-grilled beef with kachumbari" },
  { title: "Coconut Tilapia Stew", dish: "Samaki wa Nazi", cost: "KES 250–360", time: "40 min", img: LANDING_IMAGES.fishStew, alt: "Tilapia simmered in coconut sauce" },
  { title: "Mukimo & Slow Beef Stew", dish: "Mukimo na Nyama", cost: "KES 295–415", time: "90 min", img: LANDING_IMAGES.mukimoBeef, alt: "Mukimo served with beef stew" },
  { title: "Golden Chips", dish: "Chips Mayai", cost: "KES 150–220", time: "30 min", img: LANDING_IMAGES.chips, alt: "Golden chips fried crisp" },
  { title: "Spiced Coastal Biryani", dish: "Biriani", cost: "KES 270–370", time: "95 min", img: LANDING_IMAGES.biryani, alt: "Layered biryani with spiced beef" },
  { title: "Layered Chapati & Beef Stew", dish: "Chapati na Nyama", cost: "KES 230–330", time: "65 min", img: LANDING_IMAGES.chapatiMeat, alt: "Soft layered chapati with beef stew" },
];

export const AUDIENCES = [
  { icon: Zap, title: "Students and first-time cooks", text: "One-pot meals, quick cooks and recipes that stretch a small budget." },
  { icon: Heart, title: "Families", text: "Batch-cook stews and leftover-friendly dishes that feed the whole house." },
  { icon: Flame, title: "Home-style and street favourites", text: "Githeri, mukimo, matoke, chips mayai, viazi karai and more." },
];

export const DISHES = [
  "Ugali & Sukuma", "Githeri", "Mukimo", "Chips Mayai", "Rolex", "Uji",
  "Rice & Ndengu", "Chapati", "Viazi Karai", "Ugali & Omena", "Matoke", "Mandazi",
];

/** Where the assistant shows up in the app (matches the system documentation). */
export const ASSISTANT_PLACES = [
  { icon: Calendar, page: "Dashboard and Planner", ability: "Plan my day or week, fill empty slots" },
  { icon: Search, page: "Pantry", ability: "Update it from one message" },
  { icon: ShoppingBag, page: "Shopping", ability: "Tidy up a messy list" },
  { icon: ChefHat, page: "Cook mode", ability: "Explain any step" },
  { icon: SlidersHorizontal, page: "Explore", ability: "Set the filters for you" },
  { icon: BookOpen, page: "My Meals", ability: "Draft a recipe or build a collection" },
  { icon: Utensils, page: "Recipe page", ability: "Make your own version" },
];

export const FAQ = [
  { q: "Do I need an account?", a: "Yes. An account keeps your favourites, pantry, plans and shopping lists saved. Sign-up takes a minute and you confirm your email." },
  { q: "How accurate are the costs?", a: "Costs are estimates for the ingredients of the whole recipe at Nairobi prices. Gas or charcoal is not included, and prices vary by market and season. Use them to compare meals and plan a budget, not as a receipt." },
  { q: "What can the Chakula assistant do?", a: "Plan a day or a week within your budget, update your pantry from a message, tidy a shopping list, explain a cooking step, draft a recipe or build a collection. It only talks about cooking." },
  { q: "Does the assistant change things on its own?", a: "No. It proposes and you decide. Nothing changes until you tap Apply, and most changes have an Undo button. It can make mistakes, so check ingredients and cooking times." },
  { q: "What does the assistant see?", a: "Your question, budget, pantry, shopping list, diet preferences, and the names of your favourite and recently cooked recipes. It never gets your name, email or allergies." },
  { q: "Are the recipes checked for allergies?", a: "The assistant hides recipes that match allergies you list in Settings. Our ingredient data is not complete, so this is a filter, not a guarantee. Always read the ingredients." },
  { q: "Can I add my own recipes?", a: "Yes. Write your own, or let Chakula draft one. Group recipes into collections and log every time you cook." },
  { q: "Does it work on my phone?", a: "Yes. Chakula is built to work on phones, tablets and laptops." },
];