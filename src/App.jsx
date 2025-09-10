import axios from "axios";
import weatherIcons from "./data/iconData";
import { useState, useEffect } from "react";
import {
  WiDaySunny,
  WiCloud,
  WiRain,
  WiThunderstorm,
  WiSnow,
  WiFog,
} from "react-icons/wi";

export const weatherIcon = (main, className = "w-10 h-10") => {
  switch (main) {
    case "Clear":
      return <WiDaySunny className={`text-yellow-400 ${className}`} />;
    case "Clouds":
      return <WiCloud className={`text-gray-300 ${className}`} />;
    case "Rain":
      return <WiRain className={`text-blue-400 ${className}`} />;
    case "Thunderstorm":
      return <WiThunderstorm className={`text-purple-400 ${className}`} />;
    case "Snow":
      return <WiSnow className={`text-cyan-200 ${className}`} />;
    case "Mist":
    case "Fog":
      return <WiFog className={`text-gray-400 ${className}`} />;
    default:
      return <WiDaySunny className={`text-yellow-400 ${className}`} />;
  }
};

function App() {
  const API_KEY = import.meta.env.VITE_API_KEY;

  const [city, setCity] = useState("Bekasi");
  const [data, setData] = useState([]);
  const [section, setSection] = useState("weather"); // NEW: track active section
  const [favorites, setFavorites] = useState(["Bekasi", "Jakarta", "Bandung"]); // NEW: favorite cities
  const [unit, setUnit] = useState("metric"); // NEW: °C / °F toggle
  const [forecast, setForecast] = useState([]);
  const [daily, setDaily] = useState([]);

  const processDailyForecast = (list) => {
    const dailyMap = {};

    list.forEach((item) => {
      const date = new Date(item.dt * 1000).toLocaleDateString("en-US", {
        weekday: "short",
      });

      if (!dailyMap[date]) {
        dailyMap[date] = {
          temps: [],
          weather: item.weather[0].main,
        };
      }

      dailyMap[date].temps.push(item.main.temp);

      // prioritize non-Clear weather (e.g. Rain over Clear)
      if (item.weather[0].main !== "Clear") {
        dailyMap[date].weather = item.weather[0].main;
      }
    });

    return Object.entries(dailyMap).map(([day, data]) => ({
      day,
      min: Math.round(Math.min(...data.temps)),
      max: Math.round(Math.max(...data.temps)),
      weather: data.weather,
    }));
  };

  const fetchWeather = async () => {
    try {
      // Current weather
      const weatherRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=${unit}`
      );
      setData(weatherRes.data);

      // 3-hour forecast
      const forecastRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=${unit}`
      );
      setForecast(forecastRes.data.list);

      // Process daily forecast from free API
      const dailyProcessed = processDailyForecast(forecastRes.data.list);
      setDaily(dailyProcessed);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [city, unit]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      setCity(query);
    }
  };

  function WeatherIcon({ code }) {
    const iconSrc = weatherIcons[code] || "/weather-icons/clear-day.svg";
    return <img src={iconSrc} alt="Weather icon" />;
  }

  return (
    <main className="w-full h-screen bg-gradient-to-br from-[#1c1c1c] to-[#0d0d0d] text-[#EAEAEA] font-[Plus Jakarta Sans] flex">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col justify-between bg-[#1F1F1F] p-6 w-20 rounded-r-2xl shadow-xl">
        <div className="flex flex-col items-center gap-8">
          {/* Weather */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            onClick={() => setSection("weather")}
            className={`w-7 h-7 cursor-pointer transition ${
              section === "weather" ? "opacity-100" : "opacity-60"
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3v1m0 16v1m8.485-8.485h1M3.515 12.515h1M16.95 7.05l.707.707M6.343 17.657l.707.707M7.05 7.05l.707.707M17.657 17.657l.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>

          {/* Cities */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            onClick={() => setSection("cities")}
            className={`w-7 h-7 cursor-pointer transition ${
              section === "cities" ? "opacity-100" : "opacity-60"
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 21h18M9 8h6M10 12h4m-7 9V5a2 2 0 012-2h4a2 2 0 012 2v16"
            />
          </svg>

          {/* Map */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            onClick={() => setSection("map")}
            className={`w-7 h-7 cursor-pointer transition ${
              section === "map" ? "opacity-100" : "opacity-60"
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 20l-5.447-2.724A2 2 0 013 15.382V6.618a2 2 0 01.553-1.382L9 2m6 18l5.447-2.724A2 2 0 0021 15.382V6.618a2 2 0 00-.553-1.382L15 2M9 20V2m6 18V2"
            />
          </svg>

          {/* Settings */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            onClick={() => setSection("settings")}
            className={`w-7 h-7 cursor-pointer transition ${
              section === "settings" ? "opacity-100" : "opacity-60"
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.25 3c-.414 0-.75.336-.75.75V5.5c0 .414-.336.75-.75.75h-1.5a.75.75 0 00-.75.75v2.25c0 .414.336.75.75.75h1.5c.414 0 .75.336.75.75v1.5c0 .414.336.75.75.75h1.5c.414 0 .75-.336.75-.75v-1.5c0-.414.336-.75.75-.75h1.5a.75.75 0 00.75-.75V7c0-.414-.336-.75-.75-.75h-1.5a.75.75 0 01-.75-.75V3.75c0-.414-.336-.75-.75-.75h-1.5z"
            />
          </svg>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:flex-row gap-6 p-6 overflow-y-auto">
        {section === "weather" && (
          <>
            {/* --- Your existing weather + forecast UI --- */}
            <div className="flex-1 flex flex-col gap-6">
              {/* Search */}
              <div className="flex items-center gap-3 px-4 py-2.5 w-full bg-[#2A2A2A] rounded-full shadow-sm">
                <img
                  src="/search-ic.svg"
                  alt="Search"
                  className="w-5 h-5 opacity-60"
                />
                <input
                  type="text"
                  placeholder="Search city..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="flex-1 text-sm text-[#EEE] placeholder:text-[#777] bg-transparent outline-none"
                />
              </div>

              {/* Weather Card */}
              <div className="bg-[#1F1F1F] rounded-2xl p-6 shadow-lg flex flex-col gap-6 transition hover:scale-[1.01]">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-semibold">
                      {data.name}
                      {data.sys?.country && (
                        <span className="text-lg text-[#A0A0A0] ml-2">
                          ({data.sys.country})
                        </span>
                      )}
                    </h2>
                    <p className="text-sm text-[#A0A0A0]">
                      {data.weather?.[0].main}
                    </p>
                  </div>
                  {data.weather && (
                    <img
                      src={`https://openweathermap.org/img/wn/${data.weather?.[0].icon}@4x.png`}
                      alt={data.weather?.[0].description}
                      className="w-20 h-20 animate-fadeIn"
                    />
                  )}
                </div>
                <p className="text-6xl font-bold">
                  {data.main?.temp}°{unit === "metric" ? "C" : "F"}
                </p>
                <div className="flex flex-wrap gap-6 text-sm text-[#CFCFCF]">
                  <p>Feels like: {data.main?.feels_like}°</p>
                  <p>Humidity: {data.main?.humidity}%</p>
                  <p>Wind: {data.wind?.speed} km/h</p>
                </div>

                <button
                  onClick={() => {
                    if (!favorites.includes(data.name)) {
                      setFavorites([...favorites, data.name]);
                    }
                  }}
                  className="ml-auto bg-[#2A2A2A] hover:bg-[#333] px-4 py-2 rounded-lg text-sm transition cursor-pointer"
                >
                  + Favorite
                </button>
              </div>

              {/* Today Forecast */}
              <div className="bg-[#1F1F1F] rounded-2xl p-6 shadow-lg">
                <h3 className="text-lg font-semibold mb-4">Today’s Forecast</h3>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-6">
                  {forecast.slice(0, 6).map((f, i) => (
                    <div
                      key={i}
                      className="flex flex-col items-center gap-2 text-sm bg-[#2A2A2A] p-3 rounded-xl hover:scale-105 transition"
                    >
                      {weatherIcon(f.weather[0].main)}
                      <p className="text-xs text-gray-400">
                        {new Date(f.dt_txt).toLocaleTimeString([], {
                          hour: "numeric",
                          hour12: true,
                        })}
                      </p>
                      <p className="font-semibold">
                        {Math.round(f.main.temp)}°
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Air Conditions */}
              <div className="bg-[#1F1F1F] rounded-2xl p-6 shadow-lg mt-4">
                <h3 className="text-lg font-semibold mb-4">Air Conditions</h3>
                <div className="grid grid-cols-2 gap-6 text-sm">
                  <div>
                    <p className="text-[#A0A0A0]">Real Feel</p>
                    <p className="text-2xl font-bold">
                      {data.main?.feels_like}°
                    </p>
                  </div>
                  <div>
                    <p className="text-[#A0A0A0]">Wind</p>
                    <p className="text-2xl font-bold">
                      {data.wind?.speed} km/h
                    </p>
                  </div>
                  <div>
                    <p className="text-[#A0A0A0]">Chance of Rain</p>
                    <p className="text-2xl font-bold">0%</p>
                  </div>
                  <div>
                    <p className="text-[#A0A0A0]">Humidity</p>
                    <p className="text-2xl font-bold">{data.main?.humidity}%</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 7-Day Forecast */}
            <div className="w-full md:w-[300px] bg-[#1F1F1F] rounded-2xl p-6 shadow-lg flex flex-col gap-4">
              <h3 className="text-lg font-semibold">7-Day Forecast</h3>

              {daily && daily.length > 0 ? (
                daily.slice(0, 7).map((day, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center py-2 border-b border-[#333] text-sm"
                  >
                    <span>{day.day}</span>
                    <div className="flex items-center gap-2">
                      {weatherIcon(day.weather)}
                      <p>
                        {day.max}°/{day.min}°
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-sm">Loading forecast...</p>
              )}
            </div>
          </>
        )}

        {section === "cities" && (
          <div className="flex-1 flex flex-col gap-4">
            <h2 className="text-2xl font-semibold">Favorite Cities</h2>

            <div className="grid grid-cols-2 gap-4">
              {favorites.map((fav, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center bg-[#2A2A2A] rounded-xl p-4"
                >
                  <button
                    onClick={() => {
                      setCity(fav);
                      setSection("weather");
                    }}
                    className="flex-1 text-left hover:text-blue-400 transition cursor-pointer"
                  >
                    {fav}
                  </button>
                  <button
                    onClick={() => {
                      const removed = fav;
                      setFavorites(favorites.filter((c) => c !== fav));
                      setSnackbar({
                        message: `${removed} removed`,
                        undo: () => {
                          setFavorites([...favorites, removed]);
                        },
                      });
                    }}
                    className="ml-2 text-red-400 hover:text-red-600 cursor-pointer transition"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === "map" && (
          <div className="flex-1 flex items-center justify-center text-[#A0A0A0]">
            <p>
              [ Map View Placeholder – can integrate Leaflet or Google Maps ]
            </p>
          </div>
        )}

        {section === "settings" && (
          <div className="flex-1 flex flex-col gap-6">
            <h2 className="text-2xl font-semibold">Settings</h2>
            <div>
              <p className="mb-2">Temperature Unit</p>
              <button
                onClick={() => setUnit("metric")}
                className={`cursor-pointer hover:bg-blue-500 transition-all duration-500 px-4 py-2 mr-2 rounded ${
                  unit === "metric" ? "bg-blue-800" : "bg-[#2A2A2A]"
                }`}
              >
                °C
              </button>
              <button
                onClick={() => setUnit("imperial")}
                className={`cursor-pointer hover:bg-blue-600 transition-all duration-500 px-4 py-2 rounded ${
                  unit === "imperial" ? "bg-blue-700" : "bg-[#2A2A2A]"
                }`}
              >
                °F
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default App;
