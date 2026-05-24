"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { CategoryNavigation } from "@/lib/catalog/category-tree";

const CategoryNavigationContext = createContext<CategoryNavigation | null>(null);

type CategoryNavigationProviderProps = {
  navigation: CategoryNavigation;
  children: ReactNode;
};

/**
 * Supplies `GET /api/categories` tree to header menus (temporary until dedicated top-nav API).
 */
export function CategoryNavigationProvider({ navigation, children }: CategoryNavigationProviderProps) {
  return (
    <CategoryNavigationContext.Provider value={navigation}>{children}</CategoryNavigationContext.Provider>
  );
}

export function useCategoryNavigation(): CategoryNavigation {
  const navigation = useContext(CategoryNavigationContext);
  if (!navigation) {
    throw new Error("useCategoryNavigation must be used within CategoryNavigationProvider");
  }
  return navigation;
}
