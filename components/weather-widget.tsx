"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent 
} from "@/components/ui/card"; 
import { Input } from "@/components/ui/input"; 
import { Button } from "@/components/ui/button"; 
import { CloudIcon, MapPinIcon, ThermometerIcon } from "lucide-react";

interface WeatherData {
  temperature: number;
  description: string;
  location: string;
  unit: string;
}

export default function WeatherWidget() {
  const [location, setLocation] = useState<string>(""); 
  const [weather, setWeather] = useState<WeatherData | null>(null); 
  const [error, setError] = useState<string | null>(null); 
  const [isLoading, setIsLoading] = useState<boolean>(false); 

  const handleSearch = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); 
    
    const trimmedLocation = location.trim(); 
    
    if (!trimmedLocation) {
      setError("Please enter a valid location"); 
      setWeather(null); 
      return; 
    }

    setIsLoading(true); 
    setError(null); 

    try {
      const response = await fetch(
        `https://api.weatherapi.com/v1/current.json?key=${process.env.NEXT_PUBLIC_WEATHER_API_KEY}&q=${trimmedLocation}`
      );

      if (!response.ok) {
        throw new Error("City not found");
      }

      const data = await response.json();
      
      setWeather({
        temperature: data.current.temp_c,
        description: data.current.condition.text,
        location: data.location.name,
        unit: "C",
      });
    } catch (err: any) {
      setError(err.message || "An error occurred");
      setWeather(null);
    } finally {
      setIsLoading(false);
    }
  };

  const getTemperatureMessage = (temp: number, unit: string) => {
    if (unit === "C") {
      if (temp < 0) return `It's freezing at ${temp}°C! Pack warm.`;
      if (temp < 15) return `It's cool at ${temp}°C. Wear a jacket.`;
      if (temp < 30) return `It's a pleasant ${temp}°C. Enjoy the nice weather!`;
      return `It's hot at ${temp}°C. Stay hydrated!`;
    }
    return `It's ${temp}°${unit}.`;
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <Card className="w-full max-w-md mx-auto shadow-lg bg-white rounded-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Weather Widget</CardTitle>
          <CardDescription>
            Search for the current weather conditions in your city.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex items-center gap-2 mb-4">
            <Input
              type="text"
              placeholder="Enter a city name"
              value={location}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setLocation(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Loading..." : "Search"}
            </Button>
          </form>

          {error && <div className="text-red-500 text-sm mb-4 text-center">{error}</div>}

          {weather && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-700">
                <ThermometerIcon className="w-5 h-5 text-blue-500" />
                <span className="font-semibold">Temperature:</span> {weather.temperature}°{weather.unit}
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <CloudIcon className="w-5 h-5 text-blue-500" />
                <span className="font-semibold">Condition:</span> {weather.description}
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <MapPinIcon className="w-5 h-5 text-blue-500" />
                <span className="font-semibold">Location:</span> {weather.location}
              </div>
              <div className="bg-blue-50 p-3 rounded-lg text-blue-700 text-sm font-medium text-center shadow-inner">
                {getTemperatureMessage(weather.temperature, weather.unit)}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}