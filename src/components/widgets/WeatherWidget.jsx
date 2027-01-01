import React, { useState, useEffect, useRef } from 'react';
import {
  Sun,
  Cloud,
  CloudFog,
  CloudRain,
  MapPin,
  Droplets,
  Wind,
  Thermometer,
  ChevronDown,
  LocateFixed,
  RefreshCw,
} from 'lucide-react';
import { WEATHER_CITIES } from '../../data/liveWidgets';
import { fetchWeatherForCity } from '../../services/liveData';
import { usePolling } from '../../hooks/usePolling';

const STORAGE_KEY = 'vayuora_weather_city';

function WeatherIcon({ code, className = 'w-3.5 h-3.5 text-amber-500' }) {
  if (code >= 61) return <CloudRain className={className} />;
  if (code >= 45 && code <= 48) return <CloudFog className={className} />;
  if (code >= 2 && code <= 3) return <Cloud className={className} />;
  return <Sun className={className} />;
}

export default function WeatherWidget() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return 'ranchi';
  });
  const [locStatus, setLocStatus] = useState('');
  const wrapperRef = useRef(null);

  // Persist user city selection
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
    } catch {
      // ignore storage errors
    }
  }, [selected]);

  // Close popover on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  // Poll Open-Meteo every 3 minutes (pauses when tab is hidden)
  const { data: weather, loading, refresh } = usePolling(
    () => fetchWeatherForCity(selected),
    180000,
    [selected]
  );

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('ब्राउज़र लोकेशन उपलब्ध नहीं — रांची चुना गया');
      setSelected('ranchi');
      return;
    }
    setLocStatus('लोकेशन खोज रहे हैं...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocStatus('');
        setSelected({
          lat: Number(pos.coords.latitude.toFixed(3)),
          lon: Number(pos.coords.longitude.toFixed(3)),
          name: 'मेरा शहर',
        });
      },
      () => {
        setLocStatus('अनुमति नहीं मिली — रांची दिखाया जा रहा है');
        setSelected('ranchi');
      },
      { timeout: 6000 }
    );
  };

  return (
    <div ref={wrapperRef} className="relative">
      {/* Compact Top Utility Bar Chip */}
      <button
        type="button"
        onClick={() => {
          setOpen((v) => {
            if (!v) refresh();
            return !v;
          });
        }}
        aria-expanded={open}
        aria-label="मौसम विवरण खोलें"
        className="inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] text-gray-700 hover:text-brand-primary transition-colors whitespace-nowrap shrink-0 py-0.5 px-1.5 rounded hover:bg-gray-200/60"
      >
        {loading && !weather ? (
          <span className="inline-block w-24 h-3.5 bg-gray-200 rounded animate-pulse" />
        ) : (
          <>
            <WeatherIcon code={weather?.code ?? 0} className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="font-semibold num-tabular">
              {weather?.cityName || 'रांची'} {weather?.temp ?? '--'}°C
            </span>
            <span className="hidden md:inline text-gray-500">
              • {weather?.condition || 'अपडेट हो रहा है'}
            </span>
            <ChevronDown
              className={`w-3 h-3 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </>
        )}
      </button>

      {/* Expandable Weather Popover */}
      {open && (
        <div
          role="dialog"
          aria-label="स्थानीय मौसम व AQI"
          className="absolute left-0 sm:left-auto sm:right-0 lg:left-0 lg:right-auto top-full mt-1.5 w-[290px] sm:w-[320px] bg-white border border-gray-200 rounded-xl shadow-xl z-[60] p-4 animate-fade-in text-left"
        >
          {/* Current Reading Header */}
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center shrink-0">
                <WeatherIcon code={weather?.code ?? 0} className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-brand-charcoal flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-primary" />
                  {weather?.cityName || 'रांची'}
                </p>
                <p className="text-xs text-gray-500">{weather?.condition || 'साफ़ मौसम'}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={refresh}
                  aria-label="मौसम ताज़ा करें"
                  title="ताज़ा करें"
                  className="p-1 rounded-md text-gray-400 hover:text-brand-primary hover:bg-brand-primary-light/60 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <p className="text-2xl font-extrabold text-brand-charcoal leading-none num-tabular">
                  {weather?.temp ?? '--'}°C
                </p>
              </div>
              <span
                className="inline-block text-[10.5px] font-bold px-1.5 py-0.5 rounded mt-1 num-tabular"
                style={{
                  color: weather?.aqiColor || '#15803D',
                  backgroundColor: weather?.aqiBg || '#ECFDF5',
                }}
              >
                AQI {weather?.aqi ?? '--'} • {weather?.aqiLabel || '—'}
              </span>
            </div>
          </div>

          {/* Detailed Metrics Grid */}
          <div className="grid grid-cols-3 gap-2 my-3 text-center">
            <div className="bg-brand-surface rounded-lg p-2">
              <Thermometer className="w-3.5 h-3.5 text-brand-primary mx-auto mb-0.5" />
              <p className="text-[10.5px] text-gray-500">महसूस</p>
              <p className="text-xs font-extrabold text-gray-900 num-tabular">
                {weather?.feelsLike ?? '--'}°C
              </p>
            </div>
            <div className="bg-brand-surface rounded-lg p-2">
              <Droplets className="w-3.5 h-3.5 text-blue-600 mx-auto mb-0.5" />
              <p className="text-[10.5px] text-gray-500">नमी</p>
              <p className="text-xs font-extrabold text-gray-900 num-tabular">
                {weather?.humidity ?? '--'}%
              </p>
            </div>
            <div className="bg-brand-surface rounded-lg p-2">
              <Wind className="w-3.5 h-3.5 text-slate-600 mx-auto mb-0.5" />
              <p className="text-[10.5px] text-gray-500">हवा</p>
              <p className="text-xs font-extrabold text-gray-900 num-tabular">
                {weather?.windSpeed ?? '--'} km/h
              </p>
            </div>
          </div>

          {/* Quick City Switcher */}
          <div>
            <p className="text-[11px] font-bold text-gray-500 mb-1.5">शहर चुनें:</p>
            <div className="flex flex-wrap gap-1.5">
              {WEATHER_CITIES.map((city) => {
                const isActive = selected === city.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      setLocStatus('');
                      setSelected(city.id);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold border transition-colors ${
                      isActive
                        ? 'bg-brand-primary text-white border-brand-primary'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-brand-primary'
                    }`}
                  >
                    {city.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Use My Location */}
          <div className="mt-3 pt-2.5 border-t border-gray-100 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-brand-primary-light hover:bg-brand-primary hover:text-white text-brand-primary text-xs font-bold transition-colors"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              मेरा शहर चुनें (Use My Location)
            </button>
            {locStatus && (
              <p className="text-[11px] text-amber-700 text-center font-medium">{locStatus}</p>
            )}
            <p className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-1.5 flex-wrap">
              {weather?.isLive && (
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              )}
              <span>
                Open-Meteo {weather?.isLive ? 'लाइव' : 'ऑफ़लाइन'}
                {weather?.updatedAt && weather.isLive ? ` • ${weather.updatedAt}` : ''}
                {weather?.isAqiLive && weather?.pm25 !== null ? ` • PM2.5: ${weather.pm25}` : ''}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
