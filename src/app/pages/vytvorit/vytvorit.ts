import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Ingredient, ReceptyService } from '../../services/recepty.service';

@Component({
  selector: 'app-vytvorit',
  imports: [ReactiveFormsModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './vytvorit.html',
  styleUrl: './vytvorit.css'
})
export class Vytvorit {
  private fb = inject(FormBuilder);
  private receptyService = inject(ReceptyService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  editingId: number | null = null;

  readonly categories: Array<'Raňajky' | 'Obed' | 'Večera' | 'Dezert'> = [
    'Raňajky',
    'Obed',
    'Večera',
    'Dezert'
  ];

  recipeForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(2)]],
    category: ['Obed', Validators.required],
    prepTime: [30, [Validators.required, Validators.min(1)]],
    servings: [2, [Validators.required, Validators.min(1)]],
    ingredients: this.fb.array([this.createIngredientGroup()]),
    instructions: ['', [Validators.required, Validators.minLength(10)]]
  });

  constructor() {
    const id = Number(this.route.snapshot.queryParamMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) return;

    const recipe = this.receptyService.recipes().find((item) => item.id === id);
    if (!recipe) return;

    this.editingId = id;
    this.recipeForm.reset({
      title: recipe.title,
      category: recipe.category,
      prepTime: recipe.prepTime,
      servings: recipe.servings,
      instructions: recipe.instructions
    });
    this.ingredientsArray.clear();
    for (const ingredient of recipe.ingredients) {
      this.ingredientsArray.push(this.fb.group({
        name: [ingredient.name, Validators.required],
        amount: [ingredient.amount, Validators.required]
      }));
    }
  }

  get ingredientsArray(): FormArray {
    return this.recipeForm.get('ingredients') as FormArray;
  }

  private createIngredientGroup(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      amount: ['', Validators.required]
    });
  }

  addIngredient(): void {
    this.ingredientsArray.push(this.createIngredientGroup());
  }

  removeIngredient(index: number): void {
    if (this.ingredientsArray.length > 1) {
      this.ingredientsArray.removeAt(index);
    }
  }

  onSubmit(): void {
    if (this.recipeForm.invalid) {
      this.recipeForm.markAllAsTouched();
      return;
    }

    const formValue = this.recipeForm.value;
    const recipeData = {
      title: formValue.title.trim(),
      category: formValue.category,
      prepTime: Number(formValue.prepTime),
      servings: Number(formValue.servings),
      ingredients: formValue.ingredients.map((ing: Ingredient) => ({
        name: ing.name.trim(),
        amount: ing.amount.trim()
      })),
      instructions: formValue.instructions.trim()
    };

    if (this.editingId !== null) {
      this.receptyService.updateRecipe(this.editingId, recipeData);
    } else {
      this.receptyService.addRecipe(recipeData);
    }

    this.router.navigate(['/recepty']);
  }
}