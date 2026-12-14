import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatCheckboxModule } from '@angular/material/checkbox';

export interface NakupnaPolozka {
  id: number;
  nazov: string;
  kupene: boolean;
  isEditing?: boolean;
}

@Component({
  selector: 'app-zoznam',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatCheckboxModule
  ],
  templateUrl: './zoznam.html',
  styleUrl: './zoznam.css'
})
export class Zoznam {
  novaPolozkaText = '';
  polozky: NakupnaPolozka[] = [];

  pridatPolozku(): void {
    const text = this.novaPolozkaText.trim();
    if (!text) return;

    this.polozky.push({
      id: Date.now(),
      nazov: text,
      kupene: false,
      isEditing: false
    });
    this.novaPolozkaText = '';
  }

  upravitPolozku(polozka: NakupnaPolozka): void {
    polozka.isEditing = true;
  }

  ulozitUpravu(polozka: NakupnaPolozka): void {
    if (!polozka.nazov.trim()) {
      this.vymazatPolozku(polozka.id);
      return;
    }
    polozka.nazov = polozka.nazov.trim();
    polozka.isEditing = false;
  }

  vymazatPolozku(id: number): void {
    this.polozky = this.polozky.filter(p => p.id !== id);
  }

  zrusitKupene(): void {
    this.polozky = this.polozky.filter(p => !p.kupene);
  }
}