/**
 * SkyPulse Weather Web Application
 * ES6 Vanilla JavaScript Module
 */

// Global State
const state = {
    unit: localStorage.getItem('skypulse_unit') || 'celsius', // 'celsius' or 'fahrenheit'
    currentCity: JSON.parse(localStorage.getItem('skypulse_last_city')) || {
        name: 'New York',
        country: 'United States',
        admin1: 'New York',
        lat: 40.7128,
        lon: -74.0060
    },
    weather: null,
    airQuality: null,
    favorites: JSON.parse(localStorage.getItem('skypulse_favorites')) || [
        { name: 'New York', country: 'United States', admin1: 'New York', lat: 40.7128, lon: -74.0060 },
        { name: 'London', country: 'United Kingdom', admin1: 'England', lat: 51.5074, lon: -0.1278 },
        { name: 'Tokyo', country: 'Japan', admin1: 'Tokyo', lat: 35.6762, lon: 139.6503 }
    ],
    map: null,
    marker: null,
    particlesAnimationId: null
};

// Weather Code Definitions (WMO Weather Standard)
const weatherCodeMap = {
    0: { label: 'Clear Sky', icon: 'sun', theme: 'clear-day', themeNight: 'clear-night' },
    1: { label: 'Mainly Clear', icon: 'sun-cloud', theme: 'clear-day', themeNight: 'clear-night' },
    2: { label: 'Partly Cloudy', icon: 'sun-cloud', theme: 'cloudy', themeNight: 'cloudy' },
    3: { label: 'Overcast', icon: 'cloud', theme: 'cloudy', themeNight: 'cloudy' },
    45: { label: 'Foggy', icon: 'fog', theme: 'cloudy', themeNight: 'cloudy' },
    48: { label: 'Rime Fog', icon: 'fog', theme: 'cloudy', themeNight: 'cloudy' },
    51: { label: 'Light Drizzle', icon: 'drizzle', theme: 'rainy', themeNight: 'rainy' },
    53: { label: 'Moderate Drizzle', icon: 'drizzle', theme: 'rainy', themeNight: 'rainy' },
    55: { label: 'Dense Drizzle', icon: 'drizzle', theme: 'rainy', themeNight: 'rainy' },
    56: { label: 'Freezing Drizzle', icon: 'snow-rain', theme: 'snowy', themeNight: 'snowy' },
    57: { label: 'Dense Freezing Drizzle', icon: 'snow-rain', theme: 'snowy', themeNight: 'snowy' },
    61: { label: 'Slight Rain', icon: 'rain', theme: 'rainy', themeNight: 'rainy' },
    63: { label: 'Moderate Rain', icon: 'rain', theme: 'rainy', themeNight: 'rainy' },
    65: { label: 'Heavy Rain', icon: 'heavy-rain', theme: 'rainy', themeNight: 'rainy' },
    66: { label: 'Light Freezing Rain', icon: 'snow-rain', theme: 'snowy', themeNight: 'snowy' },
    67: { label: 'Heavy Freezing Rain', icon: 'snow-rain', theme: 'snowy', themeNight: 'snowy' },
    71: { label: 'Slight Snow', icon: 'snow', theme: 'snowy', themeNight: 'snowy' },
    73: { label: 'Moderate Snow', icon: 'snow', theme: 'snowy', themeNight: 'snowy' },
    75: { label: 'Heavy Snow', icon: 'snow', theme: 'snowy', themeNight: 'snowy' },
    77: { label: 'Snow Grains', icon: 'snow', theme: 'snowy', themeNight: 'snowy' },
    80: { label: 'Slight Rain Showers', icon: 'rain', theme: 'rainy', themeNight: 'rainy' },
    81: { label: 'Moderate Rain Showers', icon: 'heavy-rain', theme: 'rainy', themeNight: 'rainy' },
    82: { label: 'Violent Rain Showers', icon: 'heavy-rain', theme: 'rainy', themeNight: 'rainy' },
    85: { label: 'Slight Snow Showers', icon: 'snow', theme: 'snowy', themeNight: 'snowy' },
    86: { label: 'Heavy Snow Showers', icon: 'snow', theme: 'snowy', themeNight: 'snowy' },
    95: { label: 'Thunderstorm', icon: 'thunder', theme: 'thunder', themeNight: 'thunder' },
    96: { label: 'Thunderstorm with Hail', icon: 'thunder', theme: 'thunder', themeNight: 'thunder' },
    99: { label: 'Heavy Thunderstorm', icon: 'thunder', theme: 'thunder', themeNight: 'thunder' }
};

// SVG Icon Generator
function getSVGIcon(type, isDay = 1) {
    const sunYellow = '#fbbf24';
    const moonIndigo = '#c084fc';
    const cloudWhite = '#e2e8f0';
    const cloudDark = '#94a3b8';
    const rainBlue = '#38bdf8';
    const lightningAmber = '#f59e0b';
    const snowWhite = '#f1f5f9';

    switch (type) {
        case 'sun':
            if (isDay) {
                return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="${sunYellow}" filter="drop-shadow(0 0 10px ${sunYellow})"/><g stroke="${sunYellow}" stroke-width="3" stroke-linecap="round"><line x1="32" y1="4" x2="32" y2="10"/><line x1="32" y1="54" x2="32" y2="60"/><line x1="4" y1="32" x2="10" y2="32"/><line x1="54" y1="32" x2="60" y2="32"/><line x1="12.22" y1="12.22" x2="16.46" y2="16.46"/><line x1="47.54" y1="47.54" x2="51.78" y2="51.78"/><line x1="12.22" y1="51.78" x2="16.46" y2="47.54"/><line x1="47.54" y1="16.46" x2="51.78" y2="12.22"/></g></svg>`;
            } else {
                return `<svg viewBox="0 0 64 64"><path d="M42 16A20 20 0 1 1 20 40a16 16 0 0 0 22-24z" fill="${moonIndigo}" filter="drop-shadow(0 0 12px ${moonIndigo})"/><circle cx="48" cy="18" r="2" fill="#fff"/><circle cx="54" cy="28" r="1.5" fill="#fff"/></svg>`;
            }
        case 'sun-cloud':
            return `<svg viewBox="0 0 64 64">
                <circle cx="24" cy="24" r="10" fill="${isDay ? sunYellow : moonIndigo}"/>
                <path d="M46 48H22a12 12 0 0 1-2.2-23.8A14 14 0 0 1 46 22a10 10 0 0 1 0 20z" fill="${cloudWhite}"/>
            </svg>`;
        case 'cloud':
            return `<svg viewBox="0 0 64 64">
                <path d="M48 46H20a13 13 0 0 1-2.4-25.8A15 15 0 0 1 47 20a11 11 0 0 1 1 26z" fill="${cloudWhite}"/>
            </svg>`;
        case 'fog':
            return `<svg viewBox="0 0 64 64">
                <path d="M44 32H18a10 10 0 0 1 0-20 12 12 0 0 1 22 2z" fill="${cloudDark}" opacity="0.7"/>
                <line x1="12" y1="42" x2="52" y2="42" stroke="${cloudWhite}" stroke-width="4" stroke-linecap="round"/>
                <line x1="18" y1="50" x2="46" y2="50" stroke="${cloudWhite}" stroke-width="4" stroke-linecap="round"/>
            </svg>`;
        case 'drizzle':
            return `<svg viewBox="0 0 64 64">
                <path d="M44 36H20a10 10 0 0 1-2-19.8A12 12 0 0 1 42 16a9 9 0 0 1 2 20z" fill="${cloudWhite}"/>
                <line x1="24" y1="44" x2="20" y2="50" stroke="${rainBlue}" stroke-width="3" stroke-linecap="round"/>
                <line x1="36" y1="44" x2="32" y2="50" stroke="${rainBlue}" stroke-width="3" stroke-linecap="round"/>
            </svg>`;
        case 'rain':
        case 'heavy-rain':
            return `<svg viewBox="0 0 64 64">
                <path d="M46 34H20a11 11 0 0 1-2-21.8A13 13 0 0 1 44 14a10 10 0 0 1 2 20z" fill="${cloudDark}"/>
                <line x1="22" y1="42" x2="16" y2="54" stroke="${rainBlue}" stroke-width="3.5" stroke-linecap="round"/>
                <line x1="32" y1="42" x2="26" y2="54" stroke="${rainBlue}" stroke-width="3.5" stroke-linecap="round"/>
                <line x1="42" y1="42" x2="36" y2="54" stroke="${rainBlue}" stroke-width="3.5" stroke-linecap="round"/>
            </svg>`;
        case 'snow':
        case 'snow-rain':
            return `<svg viewBox="0 0 64 64">
                <path d="M46 34H20a11 11 0 0 1-2-21.8A13 13 0 0 1 44 14a10 10 0 0 1 2 20z" fill="${cloudWhite}"/>
                <circle cx="22" cy="46" r="3" fill="${snowWhite}"/>
                <circle cx="32" cy="52" r="3" fill="${snowWhite}"/>
                <circle cx="42" cy="46" r="3" fill="${snowWhite}"/>
            </svg>`;
        case 'thunder':
            return `<svg viewBox="0 0 64 64">
                <path d="M46 32H20a11 11 0 0 1-2-21.8A13 13 0 0 1 44 12a10 10 0 0 1 2 20z" fill="${cloudDark}"/>
                <polygon points="30,30 22,46 30,46 26,60 42,42 34,42" fill="${lightningAmber}" filter="drop-shadow(0 0 8px ${lightningAmber})"/>
            </svg>`;
        default:
            return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="${sunYellow}"/></svg>`;
    }
}

// Helper Functions for Data Formatting & Conversions
function formatTemp(tempC) {
    if (tempC === null || tempC === undefined) return '--°';
    if (state.unit === 'fahrenheit') {
        const tempF = Math.round((tempC * 9 / 5) + 32);
        return `${tempF}°F`;
    }
    return `${Math.round(tempC)}°C`;
}

function formatSpeed(speedKmh) {
    if (speedKmh === null || speedKmh === undefined) return '0 km/h';
    if (state.unit === 'fahrenheit') {
        const mph = Math.round(speedKmh * 0.621371);
        return `${mph} mph`;
    }
    return `${Math.round(speedKmh)} km/h`;
}

function formatDistance(meters) {
    if (!meters) return 'N/A';
    const km = meters / 1000;
    if (state.unit === 'fahrenheit') {
        const miles = (km * 0.621371).toFixed(1);
        return `${miles} mi`;
    }
    return `${km.toFixed(1)} km`;
}

function getWindDirectionCardinal(deg) {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return directions[Math.round(deg / 45) % 8];
}

function formatTime(isoString) {
    if (!isoString) return '--:--';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
}

function getDayName(isoDateString) {
    const date = new Date(isoDateString);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    }
    return date.toLocaleDateString([], { weekday: 'short' });
}

// API Functions
async function fetchCitySuggestions(query) {
    if (!query || query.trim().length < 2) return [];
    try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch cities');
        const data = await response.json();
        return data.results || [];
    } catch (err) {
        console.error('Geocoding error:', err);
        return [];
    }
}

async function fetchWeatherData(lat, lon) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,pressure_msl,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,uv_index,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch weather data');
        return await response.json();
    } catch (err) {
        console.error('Weather fetch error:', err);
        showToast('Error loading weather data. Please try again.');
        return null;
    }
}

async function fetchAirQualityData(lat, lon) {
    try {
        const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch air quality');
        return await response.json();
    } catch (err) {
        console.error('AQI fetch error:', err);
        return null;
    }
}

// UI Updating Engine
async function loadLocation(cityObj) {
    state.currentCity = cityObj;
    localStorage.setItem('skypulse_last_city', JSON.stringify(cityObj));
    
    // Show Loading Spinner
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) loadingOverlay.classList.add('active');

    const [weather, airQuality] = await Promise.all([
        fetchWeatherData(cityObj.lat, cityObj.lon),
        fetchAirQualityData(cityObj.lat, cityObj.lon)
    ]);

    if (loadingOverlay) loadingOverlay.classList.remove('active');

    if (!weather) return;

    state.weather = weather;
    state.airQuality = airQuality;

    renderAll();
}

function renderAll() {
    if (!state.weather) return;

    renderHeroCard();
    renderHourlyForecast();
    renderHighlights();
    renderDailyForecast();
    renderTheme();
    renderMap();
    renderFavoriteButtonState();
    renderFavoritesList();
}

function renderHeroCard() {
    const { current, daily } = state.weather;
    const city = state.currentCity;
    const wCode = current.weather_code;
    const info = weatherCodeMap[wCode] || weatherCodeMap[0];

    document.getElementById('current-city-name').innerHTML = `${city.name} <span style="font-size:0.9rem; font-weight:400; color:var(--text-secondary);">${city.country || ''}</span>`;
    
    const now = new Date();
    document.getElementById('current-date-time').textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    document.getElementById('hero-weather-icon').innerHTML = getSVGIcon(info.icon, current.is_day);
    document.getElementById('hero-temperature').textContent = formatTemp(current.temperature_2m);
    document.getElementById('hero-condition-desc').textContent = info.label;
    
    document.getElementById('hero-feels-like').textContent = formatTemp(current.apparent_temperature);
    document.getElementById('hero-temp-max').textContent = formatTemp(daily.temperature_2m_max[0]);
    document.getElementById('hero-temp-min').textContent = formatTemp(daily.temperature_2m_min[0]);

    // Quick Stats
    const pop = daily.precipitation_probability_max[0] || 0;
    document.getElementById('quick-precip').textContent = `${pop}%`;
    document.getElementById('quick-wind').textContent = formatSpeed(current.wind_speed_10m);
    document.getElementById('quick-humidity').textContent = `${current.relative_humidity_2m}%`;
}

function renderHourlyForecast() {
    const track = document.getElementById('hourly-forecast-track');
    track.innerHTML = '';

    const hourly = state.weather.hourly;
    const nowIso = new Date().toISOString().substring(0, 13);

    // Get next 24 hours starting from current hour
    let startIndex = hourly.time.findIndex(t => t.startsWith(nowIso));
    if (startIndex === -1) startIndex = 0;

    for (let i = startIndex; i < startIndex + 24 && i < hourly.time.length; i++) {
        const timeStr = hourly.time[i];
        const temp = hourly.temperature_2m[i];
        const wCode = hourly.weather_code[i];
        const isDay = hourly.is_day[i];
        const pop = hourly.precipitation_probability[i] || 0;
        const info = weatherCodeMap[wCode] || weatherCodeMap[0];

        const item = document.createElement('div');
        item.className = `hourly-item ${i === startIndex ? 'now' : ''}`;
        
        const dateObj = new Date(timeStr);
        const hourFormatted = i === startIndex ? 'Now' : dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

        item.innerHTML = `
            <div class="hour-time">${hourFormatted}</div>
            <div class="hour-icon">${getSVGIcon(info.icon, isDay)}</div>
            <div class="hour-temp">${formatTemp(temp)}</div>
            ${pop > 10 ? `<div class="hour-pop"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>${pop}%</div>` : ''}
        `;
        track.appendChild(item);
    }
}

function renderHighlights() {
    const { current, hourly, daily } = state.weather;

    // 1. Air Quality Index
    const aqiVal = state.airQuality?.current?.us_aqi ?? '--';
    document.getElementById('aqi-value').textContent = aqiVal;
    
    let aqiCategory = 'Good';
    let aqiColor = 'var(--accent-emerald)';
    let aqiPercent = Math.min(100, (aqiVal / 300) * 100);

    if (aqiVal > 50 && aqiVal <= 100) {
        aqiCategory = 'Moderate';
        aqiColor = 'var(--accent-amber)';
    } else if (aqiVal > 100 && aqiVal <= 150) {
        aqiCategory = 'Unhealthy for Sensitive Groups';
        aqiColor = '#f97316';
    } else if (aqiVal > 150) {
        aqiCategory = 'Unhealthy';
        aqiColor = 'var(--accent-rose)';
    }

    const indicator = document.getElementById('aqi-indicator');
    if (indicator) {
        indicator.style.width = `${aqiPercent}%`;
        indicator.style.background = aqiColor;
    }
    document.getElementById('aqi-status-text').innerHTML = `<span class="aqi-badge" style="background:${aqiColor}; color:#0f172a;">${aqiCategory}</span>`;

    // 2. UV Index
    const uvVal = daily.uv_index_max[0] || 0;
    document.getElementById('uv-value').textContent = uvVal.toFixed(1);
    const uvPercent = Math.min(100, (uvVal / 12) * 100);
    document.getElementById('uv-pin').style.left = `${uvPercent}%`;
    
    let uvText = 'Low UV index';
    if (uvVal >= 3 && uvVal <= 5) uvText = 'Moderate - Wear sun protection';
    else if (uvVal >= 6 && uvVal <= 7) uvText = 'High - Seek shade during midday';
    else if (uvVal >= 8) uvText = 'Very High - Avoid direct sun exposure';
    document.getElementById('uv-status-text').textContent = uvText;

    // 3. Wind & Compass
    const windSpeed = current.wind_speed_10m;
    const windDeg = current.wind_direction_10m;
    const windGusts = current.wind_gusts_10m;

    document.getElementById('wind-speed-val').textContent = formatSpeed(windSpeed);
    document.getElementById('wind-dir-text').textContent = `${getWindDirectionCardinal(windDeg)} (${windDeg}°)`;
    document.getElementById('wind-compass-arrow').style.transform = `rotate(${windDeg}deg)`;
    document.getElementById('wind-gust-text').textContent = `Gusts up to ${formatSpeed(windGusts)}`;

    // 4. Sunrise / Sunset
    const sunriseISO = daily.sunrise[0];
    const sunsetISO = daily.sunset[0];
    document.getElementById('sunrise-time').textContent = formatTime(sunriseISO);
    document.getElementById('sunset-time').textContent = formatTime(sunsetISO);

    // Sun position arch dot
    const sunriseTime = new Date(sunriseISO).getTime();
    const sunsetTime = new Date(sunsetISO).getTime();
    const nowTime = new Date().getTime();

    let sunPositionPercent = 0.5; // default center
    if (nowTime > sunriseTime && nowTime < sunsetTime) {
        sunPositionPercent = (nowTime - sunriseTime) / (sunsetTime - sunriseTime);
    } else if (nowTime >= sunsetTime) {
        sunPositionPercent = 1;
    } else {
        sunPositionPercent = 0;
    }

    const archX = 10 + sunPositionPercent * 180;
    const archY = 38 - Math.sin(sunPositionPercent * Math.PI) * 36;
    const sunDot = document.getElementById('sun-position-dot');
    if (sunDot) {
        sunDot.setAttribute('cx', archX);
        sunDot.setAttribute('cy', archY);
    }

    // 5. Humidity & Dew Point
    document.getElementById('humidity-val').textContent = `${current.relative_humidity_2m}%`;
    const dewPoint = hourly.dew_point_2m[0] ?? current.temperature_2m - ((100 - current.relative_humidity_2m) / 5);
    document.getElementById('dew-point-text').textContent = `Dew point: ${formatTemp(dewPoint)}`;

    // 6. Pressure & Visibility
    document.getElementById('pressure-val').textContent = `${Math.round(current.pressure_msl)} hPa`;
    const visMeters = hourly.visibility ? hourly.visibility[0] : 10000;
    document.getElementById('visibility-text').textContent = `Visibility: ${formatDistance(visMeters)}`;
}

function renderDailyForecast() {
    const list = document.getElementById('daily-forecast-list');
    list.innerHTML = '';

    const daily = state.weather.daily;
    if (!daily || !daily.time) return;

    // Calculate global weekly min and max temp for scaling range bars
    const allMin = Math.min(...daily.temperature_2m_min);
    const allMax = Math.max(...daily.temperature_2m_max);
    const tempRange = allMax - allMin || 1;

    for (let i = 0; i < daily.time.length; i++) {
        const dayIso = daily.time[i];
        const wCode = daily.weather_code[i];
        const minTemp = daily.temperature_2m_min[i];
        const maxTemp = daily.temperature_2m_max[i];
        const pop = daily.precipitation_probability_max[i] || 0;
        const info = weatherCodeMap[wCode] || weatherCodeMap[0];

        const row = document.createElement('div');
        row.className = 'daily-row';

        // Calculate percent positions for range visual bar
        const leftPercent = Math.max(0, ((minTemp - allMin) / tempRange) * 100);
        const widthPercent = Math.max(10, ((maxTemp - minTemp) / tempRange) * 100);

        row.innerHTML = `
            <div class="daily-day">${getDayName(dayIso)}</div>
            <div class="daily-condition">
                <div class="daily-icon">${getSVGIcon(info.icon, 1)}</div>
                ${pop > 15 ? `<span class="daily-pop">${pop}%</span>` : ''}
            </div>
            <div class="daily-temp-bar-wrapper">
                <span class="daily-min-temp">${formatTemp(minTemp)}</span>
                <div class="range-bar-track">
                    <div class="range-bar-fill" style="margin-left: ${leftPercent}%; width: ${widthPercent}%;"></div>
                </div>
                <span class="daily-max-temp">${formatTemp(maxTemp)}</span>
            </div>
        `;
        list.appendChild(row);
    }
}

function renderTheme() {
    const { current } = state.weather;
    const info = weatherCodeMap[current.weather_code] || weatherCodeMap[0];
    const theme = current.is_day ? info.theme : (info.themeNight || info.theme);
    document.body.setAttribute('data-theme', theme);

    // Initialize or restart atmospheric particle canvas animation
    initParticles(theme);
}

function renderMap() {
    const { lat, lon, name } = state.currentCity;
    const mapContainer = document.getElementById('weather-map-container');
    if (!mapContainer || !window.L) return;

    if (!state.map) {
        state.map = L.map('weather-map-container', {
            zoomControl: false,
            attributionControl: false
        }).setView([lat, lon], 10);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            maxZoom: 19
        }).addTo(state.map);

        state.marker = L.marker([lat, lon]).addTo(state.map);
    } else {
        state.map.setView([lat, lon], 10);
        state.marker.setLatLng([lat, lon]);
    }

    state.marker.bindPopup(`<b>${name}</b><br>${formatTemp(state.weather.current.temperature_2m)}`).openPopup();
}

// Favorites Management
function renderFavoriteButtonState() {
    const btn = document.getElementById('toggle-favorite-city-btn');
    if (!btn) return;
    const isFav = state.favorites.some(f => f.lat === state.currentCity.lat && f.lon === state.currentCity.lon);
    if (isFav) {
        btn.classList.add('active');
    } else {
        btn.classList.remove('active');
    }
}

function renderFavoritesList() {
    const container = document.getElementById('favorites-list');
    if (!container) return;
    container.innerHTML = '';

    if (state.favorites.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding: 2rem; color: var(--text-muted);">No saved locations yet. Click the heart icon to save locations!</div>`;
        return;
    }

    state.favorites.forEach((fav, index) => {
        const item = document.createElement('div');
        item.className = 'favorite-item';
        item.innerHTML = `
            <div>
                <div class="favorite-city-name">${fav.name}</div>
                <div class="favorite-country">${fav.country || ''}</div>
            </div>
            <button type="button" class="remove-favorite-btn" data-index="${index}" title="Remove">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        `;

        item.addEventListener('click', (e) => {
            if (e.target.closest('.remove-favorite-btn')) return;
            loadLocation(fav);
            toggleFavoritesDrawer(false);
        });

        const removeBtn = item.querySelector('.remove-favorite-btn');
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            state.favorites.splice(index, 1);
            localStorage.setItem('skypulse_favorites', JSON.stringify(state.favorites));
            renderFavoritesList();
            renderFavoriteButtonState();
            showToast(`Removed ${fav.name} from saved locations.`);
        });

        container.appendChild(item);
    });
}

function toggleFavoritesDrawer(open) {
    const modal = document.getElementById('favorites-modal');
    const overlay = document.getElementById('favorites-overlay');
    if (open) {
        modal.classList.add('open');
        overlay.classList.add('open');
    } else {
        modal.classList.remove('open');
        overlay.classList.remove('open');
    }
}

// Particle Canvas Animation Engine
function initParticles(theme) {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    if (state.particlesAnimationId) {
        cancelAnimationFrame(state.particlesAnimationId);
    }

    const particles = [];
    const count = theme.includes('rain') ? 120 : theme.includes('snow') ? 70 : 35;

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 2 + 1,
            length: Math.random() * 15 + 10,
            speedY: theme.includes('rain') ? Math.random() * 10 + 12 : theme.includes('snow') ? Math.random() * 2 + 1 : Math.random() * 0.5 + 0.2,
            speedX: theme.includes('rain') ? -2 : Math.random() * 1 - 0.5,
            opacity: Math.random() * 0.6 + 0.2
        });
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        particles.forEach(p => {
            ctx.beginPath();
            if (theme.includes('rain')) {
                ctx.strokeStyle = `rgba(56, 189, 248, ${p.opacity})`;
                ctx.lineWidth = 1.5;
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x + p.speedX * 2, p.y + p.length);
                ctx.stroke();
            } else if (theme.includes('snow')) {
                ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
                ctx.arc(p.x, p.y, p.radius * 1.5, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = `rgba(251, 191, 36, ${p.opacity * 0.4})`;
                ctx.arc(p.x, p.y, p.radius * 2, 0, Math.PI * 2);
                ctx.fill();
            }

            p.y += p.speedY;
            p.x += p.speedX;

            if (p.y > height) {
                p.y = -20;
                p.x = Math.random() * width;
            }
        });

        state.particlesAnimationId = requestAnimationFrame(animate);
    }

    animate();
}

// Toast Notifications
function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
        <span>${message}</span>
    `;

    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Event Listeners Initialization
function setupEventListeners() {
    // Search Autocomplete
    const searchInput = document.getElementById('city-search-input');
    const searchDropdown = document.getElementById('search-dropdown');
    const clearBtn = document.getElementById('clear-search-btn');

    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value;
        if (query.trim().length > 0) {
            clearBtn.style.display = 'flex';
        } else {
            clearBtn.style.display = 'none';
            searchDropdown.classList.remove('active');
        }

        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
            const results = await fetchCitySuggestions(query);
            if (results.length > 0) {
                searchDropdown.innerHTML = '';
                results.forEach(res => {
                    const item = document.createElement('div');
                    item.className = 'dropdown-item';
                    item.innerHTML = `
                        <span class="dropdown-city">${res.name}${res.admin1 ? ', ' + res.admin1 : ''}</span>
                        <span class="dropdown-country">${res.country || ''}</span>
                    `;
                    item.addEventListener('click', () => {
                        loadLocation({
                            name: res.name,
                            country: res.country,
                            admin1: res.admin1,
                            lat: res.latitude,
                            lon: res.longitude
                        });
                        searchInput.value = '';
                        clearBtn.style.display = 'none';
                        searchDropdown.classList.remove('active');
                    });
                    searchDropdown.appendChild(item);
                });
                searchDropdown.classList.add('active');
            } else {
                searchDropdown.classList.remove('active');
            }
        }, 300);
    });

    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearBtn.style.display = 'none';
        searchDropdown.classList.remove('active');
        searchInput.focus();
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            searchDropdown.classList.remove('active');
        }
    });

    // Geolocation
    document.getElementById('geolocation-btn').addEventListener('click', () => {
        if (!navigator.geolocation) {
            showToast('Geolocation is not supported by your browser.');
            return;
        }

        showToast('Acquiring your location...');
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const lat = pos.coords.latitude;
                const lon = pos.coords.longitude;
                // Reverse geocode city name
                try {
                    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${lat},${lon}&count=1`);
                    const data = await res.json();
                    let name = 'Your Location';
                    let country = '';
                    if (data.results && data.results[0]) {
                        name = data.results[0].name;
                        country = data.results[0].country;
                    }
                    loadLocation({ name, country, lat, lon });
                    showToast(`Loaded weather for ${name}`);
                } catch {
                    loadLocation({ name: 'Current Location', country: '', lat, lon });
                }
            },
            (err) => {
                showToast('Unable to retrieve location. Permission denied.');
            }
        );
    });

    // Unit Toggle
    const unitToggle = document.getElementById('unit-toggle');
    unitToggle.addEventListener('click', (e) => {
        const btn = e.target.closest('.unit-btn');
        if (!btn || btn.classList.contains('active')) return;

        unitToggle.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        state.unit = btn.dataset.unit;
        localStorage.setItem('skypulse_unit', state.unit);
        renderAll();
    });

    // Favorite Button
    document.getElementById('toggle-favorite-city-btn').addEventListener('click', () => {
        const index = state.favorites.findIndex(f => f.lat === state.currentCity.lat && f.lon === state.currentCity.lon);
        if (index > -1) {
            state.favorites.splice(index, 1);
            showToast(`Removed ${state.currentCity.name} from favorites.`);
        } else {
            state.favorites.push(state.currentCity);
            showToast(`Saved ${state.currentCity.name} to favorites!`);
        }
        localStorage.setItem('skypulse_favorites', JSON.stringify(state.favorites));
        renderFavoriteButtonState();
        renderFavoritesList();
    });

    // Favorites Drawer Toggle
    document.getElementById('open-favorites-btn').addEventListener('click', () => toggleFavoritesDrawer(true));
    document.getElementById('close-favorites-btn').addEventListener('click', () => toggleFavoritesDrawer(false));
    document.getElementById('favorites-overlay').addEventListener('click', () => toggleFavoritesDrawer(false));
}

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
    // Set initial unit toggle state
    const activeBtn = document.querySelector(`.unit-btn[data-unit="${state.unit}"]`);
    if (activeBtn) {
        document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('active'));
        activeBtn.classList.add('active');
    }

    setupEventListeners();
    loadLocation(state.currentCity);
});
