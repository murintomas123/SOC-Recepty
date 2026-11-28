import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Recept {
  id: number;
  nazov: string;
  ingrediencie: string;
  postup: string;
  casPripravy: number;
  oblubeny: boolean;
}

export interface ReceptVysledok {
  id: number;
  nazov: string;
  casPripravy?: string;
  postup: string;
  suroviny: string[];
  zhodneSuroviny: string[];
  chybajuceSuroviny: string[];
  mamPocet: number;
  celkomPocet: number;
  percentaZhody: number;
  skore: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReceptyService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/recepty';
  private storageKey = 'moje_recepty';
  private recepty: Recept[] = [];

  constructor() {
    this.nacitajRecepty();
  }

  najdiPodlaSurovin(vybraneSuroviny: string[]): Observable<ReceptVysledok[]> {
    return this.http.get<ReceptVysledok[]>(this.apiUrl, {
      params: { suroviny: vybraneSuroviny.join(',') }
    });
  }

  private nacitajRecepty() {
    const data = localStorage.getItem(this.storageKey);
    if (data) {
      this.recepty = JSON.parse(data);
    } else {
      this.recepty = [];
      this.ulozDoStorage();
    }
  }

  private ulozDoStorage() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.recepty));
  }

  getRecepty(): Recept[] {
    return this.recepty;
  }

  getOblubeneRecepty(): Recept[] {
    return this.recepty.filter(r => r.oblubeny);
  }

  pridajRecept(recept: Omit<Recept, 'id' | 'oblubeny'>) {
    const novyRecept: Recept = {
      ...recept,
      id: Date.now(),
      oblubeny: false
    };
    this.recepty.push(novyRecept);
    this.ulozDoStorage();
  }

  vymazRecept(id: number) {
    this.recepty = this.recepty.filter(r => r.id !== id);
    this.ulozDoStorage();
  }

  prepniOblubeny(id: number) {
    const recept = this.recepty.find(r => r.id === id);
    if (recept) {
      recept.oblubeny = !recept.oblubeny;
      this.ulozDoStorage();
    }
  }
}