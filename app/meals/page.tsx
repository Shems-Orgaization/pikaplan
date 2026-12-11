// app/meals/page.tsx
import { redirect } from "next/navigation";
import { DEFAULT_MEALS_TAB, mealsPath } from "@/lib/meals-tabs";

export default function MealsIndexPage() {
  redirect(mealsPath(DEFAULT_MEALS_TAB));
}