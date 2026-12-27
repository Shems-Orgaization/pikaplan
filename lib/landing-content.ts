// lib/landing-content.ts
// Copy and data for the landing page. Edit text here; layout lives in the components.

import { BookOpen, Flame, Heart, PiggyBank } from "lucide-react";

import { LANDING_IMAGES } from "@/lib/landing-images";

export const STEPS = [
  {
    title: "Set your budget",
    text: "Pick what you can spend and how much time you have. Every meal is filtered to fit.",
  },
  {
    title: "Match your pantry",
    text: "Add what is already in your kitchen. PikaPlan shows what you have and what is missing.",
  },
  {
    title: "Plan the week",
    text: "Put breakfast, lunch and dinner across seven days and see the estimated cost of your week.",
  },
  {
    title: "Shop once, cook step by step",
    text: "Missing ingredients go to one shopping list with prices and a budget bar. Then cook one step at a time, and ask PikaPlan if you get stuck.",
  },
];

export const ALSO_INSIDE = [
  { icon: PiggyBank, title: "Spending insights", text: "See what you actually spent, by week and by category, from the prices you enter." },
  { icon: Flame, title: "Nutrition estimates", text: "Calories and macros on recipes. They are estimates, so use them as a guide." },
  { icon: BookOpen, title: "Your own recipes", text: "Write your own, group them into collections and log every time you cook." },
  { icon: Heart, title: "Favourites", text: "Save the meals you love and find them again in one tap." },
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

export const FAQ = [
  { q: "Do I need an account?", a: "Yes. An account keeps your favourites, pantry, plans and shopping lists saved. Sign-up takes a minute and you confirm your email." },
  { q: "How accurate are the costs?", a: "Costs are estimates for the ingredients of the whole recipe at Nairobi prices. Gas or charcoal is not included, and prices vary by market and season. Use them to compare meals and plan a budget, not as a receipt." },
  { q: "What can the PikaPlan assistant do?", a: "Plan a day or a week within your budget, update your pantry from a message, tidy a shopping list, explain a cooking step, draft a recipe or build a collection. It only talks about cooking." },
  { q: "Does the assistant change things on its own?", a: "No. It proposes and you decide. Nothing changes until you tap Apply, and most changes have an Undo button. It can make mistakes, so check ingredients and cooking times." },
  { q: "What does the assistant see?", a: "Your question, budget, pantry, shopping list, diet preferences, and the names of your favourite and recently cooked recipes. It never gets your name, email or allergies." },
  { q: "Are the recipes checked for allergies?", a: "The assistant hides recipes that match allergies you list in Settings. Our ingredient data is not complete, so this is a filter, not a guarantee. Always read the ingredients." },
  { q: "Are the nutrition numbers exact?", a: "No. Calories and macros are estimates. Use them as a guide, not as medical advice." },
  { q: "Does it work on my phone?", a: "Yes. PikaPlan is built to work on phones, tablets and laptops." },
];

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

/**
 * Add ONLY real quotes from real people who agreed to be quoted.
 * While this list is empty, the testimonials section is hidden automatically.
 * Example: { quote: "…", name: "Full name", role: "Student, Nairobi" }
 */
export const TESTIMONIALS: Testimonial[] = [];