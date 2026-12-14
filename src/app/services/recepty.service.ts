import { Injectable, signal, computed } from '@angular/core';

export interface Ingredient {
  name: string;
  amount: string;
}

export interface Recipe {
  id: number;
  title: string;
  nazov: string;
  category: 'Raňajky' | 'Obed' | 'Večera' | 'Dezert';
  prepTime: number;
  casPripravy: number;
  servings: number;
  ingredients: Ingredient[];
  ingrediencie: string;
  instructions: string;
  postup: string;
  isFavorite?: boolean;
  source?: 'created' | 'searched';
  createdAt: Date;
}

export type Recept = Recipe;

@Injectable({
  providedIn: 'root'
})
export class ReceptyService {
  private readonly STORAGE_KEY = 'moja_kucharska_kniha_recepty_v1';
  private readonly SEARCHED_KEY = 'vyhladane_recepty_suroviny_v1';

  recipes = signal<Recipe[]>(this.loadRecipesFromStorage());
  searchedRecipes = signal<Recipe[]>(this.loadSearchedFromStorage());

  favoriteRecipes = computed(() => {
    const all = [...this.recipes(), ...this.searchedRecipes()];
    return all.filter(r => r.isFavorite);
  });

  getOblubeneRecepty(): Recipe[] {
    return this.favoriteRecipes();
  }

  prepniOblubeny(id: string | number): void {
    this.toggleFavorite(Number(id));
  }

  addRecipe(
    data: Omit<
      Recipe,
      'id' | 'createdAt' | 'isFavorite' | 'nazov' | 'casPripravy' | 'ingrediencie' | 'postup' | 'source'
    >
  ): Recipe {
    const newRecipe: Recipe = {
      ...data,
      id: Date.now(),
      nazov: data.title,
      casPripravy: data.prepTime,
      ingrediencie: data.ingredients.map(i => `${i.name} (${i.amount})`).join(', '),
      postup: data.instructions,
      isFavorite: false,
      source: 'created',
      createdAt: new Date()
    };

    this.recipes.update(list => {
      const updated = [newRecipe, ...list];
      this.saveRecipesToStorage(updated);
      return updated;
    });

    return newRecipe;
  }

  setSearchedRecipes(
    items: Array<
      Omit<Recipe, 'createdAt' | 'nazov' | 'casPripravy' | 'ingrediencie' | 'postup' | 'source'>
    >
  ): void {
    const existingById = new Map(this.searchedRecipes().map(r => [r.id, r]));
    const normalized: Recipe[] = items.map(item => {
      const prev = existingById.get(item.id);
      return {
        ...item,
        nazov: item.title,
        casPripravy: item.prepTime,
        ingrediencie: item.ingredients.map(i => `${i.name} (${i.amount})`).join(', '),
        postup: item.instructions,
        isFavorite: prev?.isFavorite ?? Boolean(item.isFavorite),
        source: 'searched',
        createdAt: prev?.createdAt ?? new Date()
      };
    });

    this.searchedRecipes.set(normalized);
    this.saveSearchedToStorage(normalized);
  }

  toggleFavorite(id: number): { title: string; isFavorite: boolean } | null {
    let result: { title: string; isFavorite: boolean } | null = null;

    this.recipes.update(list => {
      const updated = list.map(r => {
        if (r.id === id) {
          const nowFavorite = !r.isFavorite;
          result = { title: r.title, isFavorite: nowFavorite };
          return { ...r, isFavorite: nowFavorite };
        }
        return r;
      });
      this.saveRecipesToStorage(updated);
      return updated;
    });

    this.searchedRecipes.update(list => {
      const updated = list.map(r => {
        if (r.id === id) {
          const nowFavorite = !r.isFavorite;
          if (!result) {
            result = { title: r.title, isFavorite: nowFavorite };
          }
          return { ...r, isFavorite: nowFavorite };
        }
        return r;
      });
      this.saveSearchedToStorage(updated);
      return updated;
    });

    return result;
  }

  deleteRecipe(id: number): void {
    this.recipes.update(list => {
      const updated = list.filter(r => r.id !== id);
      this.saveRecipesToStorage(updated);
      return updated;
    });
  }

  updateRecipe(
    id: number,
    data: Omit<Recipe, 'id' | 'createdAt' | 'isFavorite' | 'nazov' | 'casPripravy' | 'ingrediencie' | 'postup' | 'source'>
  ): Recipe | null {
    let updatedRecipe: Recipe | null = null;
    this.recipes.update(list => {
      const updated = list.map(recipe => {
        if (recipe.id !== id) return recipe;
        updatedRecipe = {
          ...recipe,
          ...data,
          nazov: data.title,
          casPripravy: data.prepTime,
          ingrediencie: data.ingredients.map(i => `${i.name} (${i.amount})`).join(', '),
          postup: data.instructions
        };
        return updatedRecipe;
      });
      this.saveRecipesToStorage(updated);
      return updated;
    });
    return updatedRecipe;
  }

  private loadRecipesFromStorage(): Recipe[] {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveRecipesToStorage(list: Recipe[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list));
    } catch {
    }
  }

  private loadSearchedFromStorage(): Recipe[] {
    try {
      const raw = localStorage.getItem(this.SEARCHED_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveSearchedToStorage(list: Recipe[]): void {
    try {
      localStorage.setItem(this.SEARCHED_KEY, JSON.stringify(list));
    } catch {
    }
  }
}