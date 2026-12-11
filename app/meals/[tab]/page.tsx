// app/meals/[tab]/page.tsx
import { notFound } from "next/navigation";
import { FoodApp } from "@/components/food-app";
import { isMealsTab } from "@/lib/meals-tabs";

export default async function MealsTabPage({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = await params;
  if (!isMealsTab(tab)) notFound();
  return <FoodApp initialView="meals" mealsTab={tab} />;
}