import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ReceptyService, Recipe } from '../../services/recepty.service';

@Component({
  selector: 'app-oblubene',
  imports: [RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './oblubene.html',
  styleUrl: './oblubene.css'
})
export class Oblubene {
  receptyService = inject(ReceptyService);

  selectedRecipe = signal<Recipe | null>(null);

  toggleFavorite(id: number, event?: Event): void {
    event?.stopPropagation();
    this.receptyService.toggleFavorite(id);

    if (this.selectedRecipe()?.id === id) {
      this.selectedRecipe.set(null);
    }
  }

}