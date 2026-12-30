import { Component, OnInit } from '@angular/core'
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIcon } from '@angular/material/icon'
import { MatInputModule } from '@angular/material/input'
import { debounceTime } from 'rxjs'

import { WeatherService } from '../weather/weather.service'

@Component({
  selector: 'app-city-search',
  templateUrl: './city-search.component.html',
  styleUrl: './city-search.component.css',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIcon,
  ],
})
export class CitySearchComponent implements OnInit {
  search = new FormControl('', [Validators.minLength(2)])

  constructor(private weatherService: WeatherService) {}

  ngOnInit() {
    this.search.valueChanges
      .pipe(debounceTime(1000))
      .subscribe((searchValue: string | null) => {
        if (searchValue && !this.search.invalid) {
          const userInput = searchValue.split(',').map((item) => item.trim())
          const city = userInput[0]
          const country = userInput[1] || ''
          if (country) {
            this.weatherService.getCurrentWeather(city, country).subscribe((data) => {
              console.log(data)
            })
          } else {
            this.weatherService.getCurrentWeather(city).subscribe((data) => {
              console.log(data)
            })
          }
        }
      })
  }

  getSearchErrorMessage() {
    const invalid = this.search.hasError('minLength')
    return invalid ? `Type more than one character to search` : ''
  }
}
