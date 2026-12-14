import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ReceptyService, Recipe } from '../../services/recepty.service';

@Component({
  selector: 'app-recepty',
  imports: [RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './recepty.html',
  styleUrl: './recepty.css'
})
export class Recepty {
  receptyService = inject(ReceptyService);

  readonly categories: Array<'Raňajky' | 'Obed' | 'Večera' | 'Dezert'> = [
    'Raňajky',
    'Obed',
    'Večera',
    'Dezert'
  ];

  selectedCategory = signal<string>('Všetky');
  searchQuery = signal<string>('');
  selectedRecipe = signal<Recipe | null>(null);
  confirmDeleteId = signal<number | null>(null);

  filteredCreatedRecipes = computed(() => {
    return this.filterList(this.receptyService.recipes());
  });

  filteredSearchedRecipes = computed(() => {
    return this.filterList(this.receptyService.searchedRecipes());
  });

  private filterList(list: Recipe[]): Recipe[] {
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();

    return list.filter((recipe) => {
      const matchesCategory = category === 'Všetky' || recipe.category === category;
      const matchesQuery =
        !query ||
        recipe.title.toLowerCase().includes(query) ||
        recipe.ingredients.some((i) => i.name.toLowerCase().includes(query));

      return matchesCategory && matchesQuery;
    });
  }

  resetFilters(): void {
    this.selectedCategory.set('Všetky');
    this.searchQuery.set('');
  }

  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  toggleFavorite(id: number, event?: Event): void {
    event?.stopPropagation();
    const res = this.receptyService.toggleFavorite(id);
    if (!res) return;

    if (this.selectedRecipe()?.id === id) {
      this.selectedRecipe.update((curr) => (curr ? { ...curr, isFavorite: res.isFavorite } : null));
    }
  }

  deleteRecipe(id: number): void {
    this.receptyService.deleteRecipe(id);
    this.confirmDeleteId.set(null);
    if (this.selectedRecipe()?.id === id) {
      this.selectedRecipe.set(null);
    }
  }

}