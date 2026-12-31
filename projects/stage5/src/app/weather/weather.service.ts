import { HttpClient, HttpParams } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { BehaviorSubject, Observable } from 'rxjs'
import { first, map } from 'rxjs/operators'

import { environment } from '../../environments/environment'
import { ICurrentWeather } from '../interfaces'

interface ICurrentWeatherData {
  weather: [
    {
      description: string
      icon: string
    },
  ]
  main: {
    temp: number
  }
  sys: {
    country: string
  }
  dt: number
  name: string
}

export interface IWeatherService {
  getCurrentWeather(
    search: string | number,
    country?: string
  ): Observable<ICurrentWeather>
  getCurrentWeatherByCoords(coords: GeolocationCoordinates): Observable<ICurrentWeather>
  updateCurrentWeather(search: string | number, country?: string): void
}

@Injectable({
  providedIn: 'root',
})
export class WeatherService implements IWeatherService {
  constructor(private httpClient: HttpClient) {}
  readonly currentWeather$: BehaviorSubject<ICurrentWeather> =
    new BehaviorSubject<ICurrentWeather>({
      city: '',
      country: '',
      date: Date.now(),
      image: '',
      temperature: 0,
      description: '',
    })

  getCurrentWeather(
    search: string | number,
    country?: string
  ): Observable<ICurrentWeather> {
    let params = new HttpParams()
    if (typeof search === 'string') {
      params = params.set('q', `${country ? `${search},${country}` : search}`)
    } else {
      params = params.set('zip', `${search}`)
    }
    return this.getCurrentWeatherHelper(params)
  }

  getCurrentWeatherByCoords({
    latitude,
    longitude,
  }: GeolocationCoordinates): Observable<ICurrentWeather> {
    let params = new HttpParams()
    params = params.set('lat', `${latitude.toString()}`)
    params = params.set('lon', `${longitude.toString()}`)
    return this.getCurrentWeatherHelper(params)
  }

  updateCurrentWeather(search: string | number, country?: string): void {
    this.getCurrentWeather(search, country)
      .pipe(first())
      .subscribe((data) => {
        this.currentWeather$.next(data)
      })
  }

  private getCurrentWeatherHelper(params: HttpParams) {
    params = params.set('appid', environment.appId)
    return this.httpClient
      .get<ICurrentWeatherData>(
        `${environment.baseUrl}api.openweathermap.org/data/2.5/weather`,
        { params }
      )
      .pipe(map((data) => this.transformToICurrentWeather(data)))
  }

  private transformToICurrentWeather(data: ICurrentWeatherData): ICurrentWeather {
    return {
      city: data.name,
      country: data.sys.country,
      date: data.dt * 1000,
      image: `http://openweathermap.org/img/w/${data.weather[0].icon}.png`,
      temperature: this.convertKelvinToFahrenheit(data.main.temp),
      description: data.weather[0].description,
    }
  }

  private convertKelvinToFahrenheit(kelvin: number): number {
    return (kelvin * 9) / 5 - 459.67
  }
}
