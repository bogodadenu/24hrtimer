import { useState, useEffect } from 'react';

interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  trackTemp?: number;
}

export function useWeather() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWeather() {
      try {
        setLoading(true);
        // Nürburgring coordinates: 50.3341, 6.9427
        const response = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=50.3341&longitude=6.9427&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m'
        );
        const data = await response.json();
        
        if (data.current) {
          const code = data.current.weather_code;
          let condition = 'Clear';
          if (code >= 1 && code <= 3) condition = 'Partly Cloudy';
          else if (code >= 45 && code <= 48) condition = 'Foggy';
          else if (code >= 51 && code <= 67) condition = 'Rain';
          else if (code >= 71 && code <= 86) condition = 'Snow';
          else if (code >= 95) condition = 'Thunderstorm';

          setWeather({
            temp: data.current.temperature_2m,
            condition,
            humidity: data.current.relative_humidity_2m,
            windSpeed: data.current.wind_speed_10m,
            trackTemp: data.current.temperature_2m + 4 // Heuristic for track temp
          });
        }
      } catch (error) {
        console.error('Failed to fetch weather:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchWeather();
    const interval = setInterval(fetchWeather, 300000); // Update every 5 mins
    return () => clearInterval(interval);
  }, []);

  return { weather, loading };
}
