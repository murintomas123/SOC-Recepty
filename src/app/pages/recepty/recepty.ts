import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { switchMap } from 'rxjs';
import {
  ReceptyService,
  Recept,
  ReceptVysledok
} from '../../services/recepty.service';

@Component({
  selector: 'app-recepty',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recepty.html',
  styleUrl: './recepty.css'
})
export class Recepty {
  private route = inject(ActivatedRoute);

  otvorenyRecept: Recept | ReceptVysledok | null = null;
  vybraneSuroviny = signal<string[]>([]);
  vysledky = signal<ReceptVysledok[]>([]);

  constructor(public receptyService: ReceptyService) {
    this.route.queryParamMap
      .pipe(
        switchMap(params => {
          const raw = params.get('suroviny') || '';
          const zoznam = raw
            .split(',')
            .map(s => s.trim().toLowerCase())
            .filter(Boolean);

          this.vybraneSuroviny.set(zoznam);
          return this.receptyService.najdiPodlaSurovin(zoznam);
        })
      )
      .subscribe(data => {
        this.vysledky.set(data);
      });
  }

  otvorDetail(recept: Recept | ReceptVysledok) {
    this.otvorenyRecept = recept;
  }

  zatvorDetail() {
    this.otvorenyRecept = null;
  }

  prepniHeart(event: Event, id: number) {
    event.stopPropagation(); // Zabráni otvoreniu modal okna pri kliknutí na srdiečko
    this.receptyService.prepniOblubeny(id);
  }
}