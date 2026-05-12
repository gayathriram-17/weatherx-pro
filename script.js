const apiKey = "edef4c6ea7f23030964718954b0bc04d";

const cityInput = document.getElementById("city");
const loading = document.getElementById("loading");
const weatherCard = document.getElementById("weatherCard");
const forecastContainer = document.getElementById("forecast");

let chart;

// ======================
// WINDOW LOAD
// ======================

window.onload = () => {

    const savedCity = localStorage.getItem("city");

    if(savedCity) {
        cityInput.value = savedCity;
        getWeather();
    }

    if(localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark");
    }
};

// ======================
// ENTER KEY SEARCH
// ======================

cityInput.addEventListener("keypress", (e) => {

    if(e.key === "Enter") {
        getWeather();
    }
});

// ======================
// GET WEATHER
// ======================

async function getWeather() {

    const city = cityInput.value.trim();

    if(city === "") {
        alert("Please enter city name");
        return;
    }

    localStorage.setItem("city", city);

    loading.classList.remove("hidden");
    weatherCard.classList.add("hidden");

    try {

        const weatherURL =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

        const response = await fetch(weatherURL);

        const data = await response.json();

        if(data.cod != 200) {

            alert("City not found");

            loading.classList.add("hidden");

            return;
        }

        showWeather(data);

        getForecast(city);

        getAQI(data.coord.lat, data.coord.lon);

        changeBackground(data.weather[0].main);

        weatherCard.classList.remove("hidden");
    }

    catch(error) {

        alert("Something went wrong");
    }

    loading.classList.add("hidden");
}

// ======================
// SHOW WEATHER
// ======================

function showWeather(data) {

    document.getElementById("cityName").innerText =
    `${data.name}, ${data.sys.country}`;

    document.getElementById("date").innerText =
    new Date().toLocaleString();

    document.getElementById("temp").innerText =
    `${Math.round(data.main.temp)}°C`;

    document.getElementById("description").innerText =
    capitalize(data.weather[0].description);

    document.getElementById("humidity").innerText =
    `${data.main.humidity}%`;

    document.getElementById("wind").innerText =
    `${data.wind.speed} m/s`;

    document.getElementById("feels").innerText =
    `${Math.round(data.main.feels_like)}°C`;

    document.getElementById("pressure").innerText =
    `${data.main.pressure} hPa`;

    const sunrise =
    new Date(data.sys.sunrise * 1000).toLocaleTimeString();

    const sunset =
    new Date(data.sys.sunset * 1000).toLocaleTimeString();

    document.getElementById("sunrise").innerText = sunrise;

    document.getElementById("sunset").innerText = sunset;

    const iconCode = data.weather[0].icon;

    document.getElementById("icon").src =
    `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
}

// ======================
// FORECAST
// ======================

async function getForecast(city) {

    try {

        const url =
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

        const response = await fetch(url);

        const data = await response.json();

        forecastContainer.innerHTML = "";

        let temps = [];

        let labels = [];

        for(let i = 0; i < data.list.length; i += 8) {

            const item = data.list[i];

            const date = item.dt_txt.split(" ")[0];

            const temp = Math.round(item.main.temp);

            const icon = item.weather[0].icon;

            forecastContainer.innerHTML += `
                <div class="forecast-card">
                    <h3>${date}</h3>

                    <img src="https://openweathermap.org/img/wn/${icon}@2x.png">

                    <p>${temp}°C</p>

                    <small>
                        ${capitalize(item.weather[0].description)}
                    </small>
                </div>
            `;

            temps.push(temp);

            labels.push(date);
        }

        drawChart(labels, temps);
    }

    catch(error) {

        console.log(error);
    }
}

// ======================
// CHART
// ======================

function drawChart(labels, temps) {

    const ctx = document.getElementById("tempChart");

    if(chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {

        type: 'line',

        data: {

            labels: labels,

            datasets: [{

                label: 'Temperature °C',

                data: temps,

                borderWidth: 3,

                tension: 0.4,

                fill: true
            }]
        },

        options: {

            responsive: true,

            plugins: {

                legend: {

                    labels: {

                        color: 'white'
                    }
                }
            },

            scales: {

                x: {

                    ticks: {

                        color: 'white'
                    }
                },

                y: {

                    ticks: {

                        color: 'white'
                    }
                }
            }
        }
    });
}

// ======================
// AQI
// ======================

async function getAQI(lat, lon) {

    try {

        const url =
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

        const response = await fetch(url);

        const data = await response.json();

        const aqi = data.list[0].main.aqi;

        let airQuality = "";

        switch(aqi) {

            case 1:
                airQuality = "Good 🟢";
                break;

            case 2:
                airQuality = "Fair 🟡";
                break;

            case 3:
                airQuality = "Moderate 🟠";
                break;

            case 4:
                airQuality = "Poor 🔴";
                break;

            case 5:
                airQuality = "Very Poor ⚫";
                break;

            default:
                airQuality = "Unavailable";
        }

        document.getElementById("aqi").innerText = airQuality;
    }

    catch(error) {

        console.log(error);
    }
}

// ======================
// GEOLOCATION
// ======================

function getLocation() {

    if(!navigator.geolocation) {

        alert("Geolocation not supported");

        return;
    }

    navigator.geolocation.getCurrentPosition(async(position) => {

        try {

            const lat = position.coords.latitude;

            const lon = position.coords.longitude;

            const url =
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

            const response = await fetch(url);

            const data = await response.json();

            cityInput.value = data.name;

            showWeather(data);

            getForecast(data.name);

            getAQI(lat, lon);

            changeBackground(data.weather[0].main);

            weatherCard.classList.remove("hidden");
        }

        catch(error) {

            alert("Unable to fetch location weather");
        }
    });
}

// ======================
// BACKGROUND CHANGE
// ======================

function changeBackground(weather) {

    switch(weather) {

        case "Clear":

            document.body.style.background =
            "linear-gradient(135deg, #f6d365, #fda085)";
            break;

        case "Clouds":

            document.body.style.background =
            "linear-gradient(135deg, #757f9a, #d7dde8)";
            break;

        case "Rain":

            document.body.style.background =
            "linear-gradient(135deg, #4b79a1, #283e51)";
            break;

        case "Thunderstorm":

            document.body.style.background =
            "linear-gradient(135deg, #232526, #414345)";
            break;

        case "Snow":

            document.body.style.background =
            "linear-gradient(135deg, #e6dada, #274046)";
            break;

        default:

            document.body.style.background =
            "linear-gradient(135deg, #1e3c72, #2a5298)";
    }
}

// ======================
// DARK MODE
// ======================

const themeToggle =
document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")) {

        localStorage.setItem("theme", "dark");

        themeToggle.innerText = "☀️";
    }

    else {

        localStorage.setItem("theme", "light");

        themeToggle.innerText = "🌙";
    }
});

// ======================
// CAPITALIZE TEXT
// ======================

function capitalize(text) {

    return text
        .split(" ")
        .map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(" ");
}

// ======================
// SERVICE WORKER
// ======================

if('serviceWorker' in navigator) {

    window.addEventListener('load', () => {

        navigator.serviceWorker
        .register('service-worker.js')

        .then(() => {

            console.log("Service Worker Registered");
        })

        .catch((error) => {

            console.log(error);
        });
    });
}
// ======================
// SERVICE WORKER REGISTER
// ======================

if("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker

        .register("./service-worker.js")

        .then(() => {

            console.log("Service Worker Registered");
        })

        .catch((error) => {

            console.log(error);
        });
    });
}