
import { useState, useEffect } from 'react';

export type WeatherType = 'normal' | 'snow' | 'rain' | 'sunny' | 'cold';

export const useWeather = () => {
  const [weather, setWeather] = useState<WeatherType>('normal');

  useEffect(() => {
    const savedWeather = localStorage.getItem('mt-weather-preference');
    if (savedWeather) {
      setWeather(savedWeather as WeatherType);
    }
  }, []);

  const changeWeather = (newWeather: WeatherType) => {
    setWeather(newWeather);
    localStorage.setItem('mt-weather-preference', newWeather);
  };

  return { weather, changeWeather };
};
