

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const statusMessage = document.getElementById("status");

const weatherResults = document.getElementById("weatherResults");
const forecastContainer = document.getElementById("forecastContainer");

const cityName = document.getElementById("cityName");
const countryName = document.getElementById("countryName");
const currentDate = document.getElementById("currentDate");

const currentTemp = document.getElementById("currentTemp");
const currentIcon = document.getElementById("currentIcon");
const currentCondition = document.getElementById("currentCondition");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");




const GEOCODING_URL =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_URL =
    "https://api.open-meteo.com/v1/forecast";




const weatherCodes = {

    0: {
        label: "Clear Sky",
        icon: "☀️"
    },

    1: {
        label: "Mainly Clear",
        icon: "🌤️"
    },

    2: {
        label: "Partly Cloudy",
        icon: "⛅"
    },

    3: {
        label: "Overcast",
        icon: "☁️"
    },

    45: {
        label: "Foggy",
        icon: "🌫️"
    },

    48: {
        label: "Rime Fog",
        icon: "🌫️"
    },

    51: {
        label: "Light Drizzle",
        icon: "🌦️"
    },

    53: {
        label: "Moderate Drizzle",
        icon: "🌦️"
    },

    55: {
        label: "Dense Drizzle",
        icon: "🌧️"
    },

    61: {
        label: "Light Rain",
        icon: "🌧️"
    },

    63: {
        label: "Moderate Rain",
        icon: "🌧️"
    },

    65: {
        label: "Heavy Rain",
        icon: "🌧️"
    },

    71: {
        label: "Light Snow",
        icon: "🌨️"
    },

    73: {
        label: "Moderate Snow",
        icon: "🌨️"
    },

    75: {
        label: "Heavy Snow",
        icon: "❄️"
    },

    80: {
        label: "Rain Showers",
        icon: "🌦️"
    },

    81: {
        label: "Moderate Showers",
        icon: "🌧️"
    },

    82: {
        label: "Heavy Showers",
        icon: "⛈️"
    },

    95: {
        label: "Thunderstorm",
        icon: "⛈️"
    },

    96: {
        label: "Thunderstorm with Hail",
        icon: "⛈️"
    },

    99: {
        label: "Severe Thunderstorm",
        icon: "⛈️"
    }

};



function getWeatherInfo(code) {

    return weatherCodes[code] || {
        label: "Unknown Condition",
        icon: "🌡️"
    };

}




async function findCity(name) {

    const url = GEOCODING_URL +
        "?count=1&language=en&name=" +
        encodeURIComponent(name);

    let response;

    try {
        response = await fetch(url);
    } catch (error) {
        throw new Error(
            "Network problem. Please check your internet connection."
        );
    }

    if (!response.ok) {
        throw new Error(
            "The city search service is temporarily unavailable."
        );
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error(
            "City not found. Please check the spelling and try again."
        );
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country || "Unknown country",
        lat: city.latitude,
        lon: city.longitude
    };

}



async function getWeather(lat, lon) {

    const url = WEATHER_URL +
        "?latitude=" + lat +
        "&longitude=" + lon +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&forecast_days=5" +
        "&timezone=auto";

    let response;

    try {
        response = await fetch(url);
    } catch (error) {
        throw new Error(
            "Network problem. Unable to load weather information."
        );
    }

    if (!response.ok) {
        throw new Error(
            "Weather service is temporarily unavailable. Try again later."
        );
    }

    return await response.json();

}




function displayCurrentWeather(city, data) {

    const current = data.current;

    const info = getWeatherInfo(current.weather_code);

    cityName.textContent = city.name;
    countryName.textContent = city.country;

    currentDate.textContent =
        new Date(current.time).toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

    currentTemp.textContent =
        Math.round(current.temperature_2m);

    currentIcon.textContent = info.icon;
    currentCondition.textContent = info.label;

    feelsLike.textContent =
        Math.round(current.apparent_temperature) + "°C";

    humidity.textContent =
        current.relative_humidity_2m + "%";

    windSpeed.textContent =
        Math.round(current.wind_speed_10m) + " km/h";

}




function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const daily = data.daily;

    daily.time.forEach((date, index) => {

        const info = getWeatherInfo(
            daily.weather_code[index]
        );

        const day = new Date(date + "T12:00:00")
            .toLocaleDateString("en-US", {
                weekday: "short"
            });

        const card = document.createElement("article");

        card.className = "forecast-card";

        const dayElement = document.createElement("p");
        dayElement.className = "forecast-day";
        dayElement.textContent = day;

        const iconElement = document.createElement("div");
        iconElement.className = "forecast-icon";
        iconElement.textContent = info.icon;

        const conditionElement = document.createElement("p");
        conditionElement.className = "forecast-condition";
        conditionElement.textContent = info.label;

        const tempElement = document.createElement("p");
        tempElement.className = "forecast-temp";

        const maxTemp = document.createElement("strong");
        maxTemp.textContent =
            Math.round(daily.temperature_2m_max[index]) + "°";

        const minTemp = document.createElement("span");
        minTemp.textContent =
            Math.round(daily.temperature_2m_min[index]) + "°";

        tempElement.appendChild(maxTemp);
        tempElement.appendChild(minTemp);

        card.appendChild(dayElement);
        card.appendChild(iconElement);
        card.appendChild(conditionElement);
        card.appendChild(tempElement);

        forecastContainer.appendChild(card);

    });

}




function showStatus(message, type = "") {

    statusMessage.textContent = message;
    statusMessage.className = "status " + type;

}




async function searchWeather(city) {

    const name = city.trim();

  
    if (!name) {

        showStatus(
            "Please enter a city name to search.",
            "error"
        );

        cityInput.focus();
        return;
    }

   
    if (!/^[\p{L}\p{M}\s.'’-]+$/u.test(name)) {

        showStatus(
            "Please enter a valid city name.",
            "error"
        );

        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    weatherResults.hidden = true;

    showStatus("Fetching weather information...", "");

    try {

       
        const cityData = await findCity(name);

       
        const weatherData = await getWeather(
            cityData.lat,
            cityData.lon
        );

       
        displayCurrentWeather(cityData, weatherData);

        displayForecast(weatherData);

        weatherResults.hidden = false;

        showStatus(
            "Weather updated successfully!",
            "success"
        );

        
        localStorage.setItem(
            "lastCity",
            cityData.name
        );

    } catch (error) {

        weatherResults.hidden = true;

        showStatus(
            error.message || "Something went wrong. Please try again.",
            "error"
        );

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }

}




searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    searchWeather(cityInput.value);

});



function debounce(callback, delay) {

    let timer;

    return function(...args) {

        clearTimeout(timer);

        timer = setTimeout(() => {
            callback(...args);
        }, delay);

    };

}

const validateInput = debounce(function() {

    const value = cityInput.value.trim();

    if (value.length > 0 &&
        !/^[\p{L}\p{M}\s.'’-]+$/u.test(value)) {

        showStatus(
            "Please enter a valid city name.",
            "error"
        );

    } else {

        showStatus("");

    }

}, 400);

cityInput.addEventListener("input", validateInput);



const lastCity = localStorage.getItem("lastCity");

if (lastCity) {

    cityInput.value = lastCity;

    searchWeather(lastCity);

}
