import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';

export interface Surovina {
  nazov: string;
  kategoria: 'zelenina' | 'maso' | 'mliecne' | 'prilohy';
  obrazok: string;
}

export interface KategoriaSurovin {
  kluc: Surovina['kategoria'];
  nazov: string;
  polozky: Surovina[];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule
  ],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  private router = inject(Router);

  // Vyhľadávací text pre filtrovanie / menej časté suroviny
  hladanyText: string = '';

  // Stav vybraných surovín z chladničky
  vybraneSuroviny: string[] = [];

  // Reaktívny filter pre zoznam tlačidiel
  private filterQuery = signal<string>('');

  readonly vsetkySuroviny: Surovina[] = [
 // Zelenina
    { nazov: 'paradajka', kategoria: 'zelenina', obrazok: 'assets/suroviny/paradajka.png' },
    { nazov: 'uhorka', kategoria: 'zelenina', obrazok: 'assets/suroviny/uhorka.png' },
    { nazov: 'cibuľa', kategoria: 'zelenina', obrazok: 'assets/suroviny/cibula.png' },
    { nazov: 'cesnak', kategoria: 'zelenina', obrazok: 'assets/suroviny/cesnak.png' },
    { nazov: 'paprika', kategoria: 'zelenina', obrazok: 'assets/suroviny/paprika.png' },
    { nazov: 'mrkva', kategoria: 'zelenina', obrazok: 'assets/suroviny/mrkva.png' },
    { nazov: 'petržlen', kategoria: 'zelenina', obrazok: 'assets/suroviny/petrzlen.png' },
    { nazov: 'zeler', kategoria: 'zelenina', obrazok: 'assets/suroviny/zeler.png' },
    { nazov: 'cuketa', kategoria: 'zelenina', obrazok: 'assets/suroviny/cuketa.png' },
    { nazov: 'kapusta', kategoria: 'zelenina', obrazok: 'assets/suroviny/kapusta.png' },
    { nazov: 'špenát', kategoria: 'zelenina', obrazok: 'assets/suroviny/spenat.png' },
    { nazov: 'kukurica', kategoria: 'zelenina', obrazok: 'assets/suroviny/kukurica.png' },
    { nazov: 'hrášok', kategoria: 'zelenina', obrazok: 'assets/suroviny/hrasok.png' },
    { nazov: 'šampiňóny', kategoria: 'zelenina', obrazok: 'assets/suroviny/sampinony.png' },
   

    // Mäso
    { nazov: 'kuracie mäso', kategoria: 'maso', obrazok: 'assets/suroviny/kuracie-maso.png' },
    { nazov: 'kuracie stehná', kategoria: 'maso', obrazok: 'assets/suroviny/kuracie-stehna.png' },
    { nazov: 'bravčové mäso', kategoria: 'maso', obrazok: 'assets/suroviny/bravcove-maso.png' },
    { nazov: 'hovädzie mäso', kategoria: 'maso', obrazok: 'assets/suroviny/hovadzie-maso.png' },
    { nazov: 'mleté mäso', kategoria: 'maso', obrazok: 'assets/suroviny/mlete-maso.png' },
    { nazov: 'slanina', kategoria: 'maso', obrazok: 'assets/suroviny/slanina.png' },
    { nazov: 'šunka', kategoria: 'maso', obrazok: 'assets/suroviny/sunka.png' },
    { nazov: 'klobása', kategoria: 'maso', obrazok: 'assets/suroviny/klobasa.png' },
    { nazov: 'párky', kategoria: 'maso', obrazok: 'assets/suroviny/parky.png' },
    { nazov: 'tuniak', kategoria: 'maso', obrazok: 'assets/suroviny/tuniak.png' },

    // Mliečne výrobky a vajcia
    { nazov: 'vajcia', kategoria: 'mliecne', obrazok: 'assets/suroviny/vajcia.png' },
    { nazov: 'syr', kategoria: 'mliecne', obrazok: 'assets/suroviny/syr.png' },
    { nazov: 'maslo', kategoria: 'mliecne', obrazok: 'assets/suroviny/maslo.png' },
    { nazov: 'mlieko', kategoria: 'mliecne', obrazok: 'assets/suroviny/mlieko.png' },
    { nazov: 'smotana', kategoria: 'mliecne', obrazok: 'assets/suroviny/smotana.png' },
    { nazov: 'tvaroh', kategoria: 'mliecne', obrazok: 'assets/suroviny/tvaroh.png' },
    { nazov: 'biely jogurt', kategoria: 'mliecne', obrazok: 'assets/suroviny/jogurt.png' },
    { nazov: 'niva', kategoria: 'mliecne', obrazok: 'assets/suroviny/niva.png' },
    { nazov: 'mozzarella', kategoria: 'mliecne', obrazok: 'assets/suroviny/mozzarella.png' },
    { nazov: 'bryndza', kategoria: 'mliecne', obrazok: 'assets/suroviny/bryndza.png' },

    // Prílohy a pečivo
    { nazov: 'ryža', kategoria: 'prilohy', obrazok: 'assets/suroviny/ryza.png' },
    { nazov: 'cestoviny', kategoria: 'prilohy', obrazok: 'assets/suroviny/cestoviny.png' },
    { nazov: 'zemiaky', kategoria: 'prilohy', obrazok: 'assets/suroviny/zemiaky.png' },
    { nazov: 'chlieb', kategoria: 'prilohy', obrazok: 'assets/suroviny/chlieb.png' },
    { nazov: 'rožky / pečivo', kategoria: 'prilohy', obrazok: 'assets/suroviny/pecivo.png' },
    { nazov: 'ovsené vločky', kategoria: 'prilohy', obrazok: 'assets/suroviny/ovsene-vlocky.png' },
    { nazov: 'fazuľa', kategoria: 'prilohy', obrazok: 'assets/suroviny/fazula.png' },
    { nazov: 'šošovica', kategoria: 'prilohy', obrazok: 'assets/suroviny/sosovica.png' },
    { nazov: 'cícer', kategoria: 'prilohy', obrazok: 'assets/suroviny/cicer.png' }
  ];

  private readonly nazvyKategorii: Record<Surovina['kategoria'], string> = {
    zelenina: 'Zelenina',
    maso: 'Mäso',
    mliecne: 'Mliečne výrobky',
    prilohy: 'Prílohy'
  };

  filtrovaneKategorie = computed<KategoriaSurovin[]>(() => {
    const q = this.filterQuery().trim().toLowerCase();
    const poradie: Surovina['kategoria'][] = ['zelenina', 'maso', 'mliecne', 'prilohy'];

    return poradie
      .map(kluc => ({
        kluc,
        nazov: this.nazvyKategorii[kluc],
        polozky: this.vsetkySuroviny.filter(
          s => s.kategoria === kluc && (!q || s.nazov.toLowerCase().includes(q))
        )
      }))
      .filter(kat => kat.polozky.length > 0);
  });

  onHladanyTextChange(hodnota: string) {
    this.hladanyText = hodnota;
    this.filterQuery.set(hodnota);
  }

  prepniSurovinu(nazov: string) {
    const cisty = nazov.trim().toLowerCase();
    if (!cisty) return;

    if (this.vybraneSuroviny.includes(cisty)) {
      this.vybraneSuroviny = this.vybraneSuroviny.filter(s => s !== cisty);
    } else {
      this.vybraneSuroviny = [...this.vybraneSuroviny, cisty];
    }
  }

  pridajZInputu() {
    const cisty = this.hladanyText.trim().toLowerCase();
    if (!cisty) return;

    if (!this.vybraneSuroviny.includes(cisty)) {
      this.vybraneSuroviny = [...this.vybraneSuroviny, cisty];
    }
    this.onHladanyTextChange('');
  }

  jeVybrana(nazov: string): boolean {
    return this.vybraneSuroviny.includes(nazov.toLowerCase());
  }

  vymazVyber() {
    this.vybraneSuroviny = [];
  }

  vyhladatRecepty() {
    // Ak používateľ niečo napísal do poľa a ešte neklikol pridať, pripojíme to
    const cisty = this.hladanyText.trim().toLowerCase();
    const zoznam = cisty && !this.vybraneSuroviny.includes(cisty)
      ? [...this.vybraneSuroviny, cisty]
      : this.vybraneSuroviny;

    console.log('Hľadám recepty pre suroviny:', zoznam);

    this.router.navigate(['/recepty'], {
      queryParams: { suroviny: zoznam.join(',') }
    });
  }
}