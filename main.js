console.log("Country Explorer");
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const loader = document.querySelector(".loader");
const error = document.querySelector(".error");
const countryDetails = document.querySelector(".countryDetails");
let map;

searchBtn.addEventListener("click", async () => {
    const countryy = searchInput.value.trim();

    if (!countryy) return;

    await fetchCountry(countryy);
});

async function fetchCountry(name) {
    loader.classList.remove("hidden");
    error.classList.add("hiddenn");

    countryDetails.innerHTML = "";

    try {
        const response = await fetch(
            `https://restcountries.com/v3.1/name/${name}?fullText=true`
        );
        const data = await response.json();

        const country = data[0];

        if (!country) {
            throw new Error(`Invalid Country Name`);
        }
        const languages = country.languages
            ? Object.values(country.languages).join(",")
            : "N/A";
         countryDetails.innerHTML = `
         <div class="countryinformation">
            <img class="flag" src="${country.flags.svg}"alt="flag"/>
             <h2 class="countryname">${country.name.common}</h2>
             <p><strong>Capital:</strong> ${country.capital}</p>
             <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
            <p><strong>Languages:</strong> ${languages}</p>
             <div class="time-zone">
               <h2>local times </h2>
               <ul id="timezonelist"></ul>
             </div>
          
            
         </div>
         
         `;
         updateTimezones(country.timezones);
         drawMap(country.latlng, country.name.common);
        }
         catch(err){
              error.classList.remove("hiddenn");
        error.textContent =
            err.message || "Failed to load the country information";
        console.error(err);
    } finally {
        loader.classList.add("hidden");
    }
}

function updateTimezones(timezones) {
    const timezoneList = document.getElementById("timezonelist");
    timezoneList.innerHTML = "";

    timezones.forEach((tz) => {
        const li = document.createElement("li");
        const localTime = getTimeUsingIntl(tz);

        li.textContent = `${tz} - ${localTime}`;
        timezoneList.appendChild(li);
    });
}
function getTimeUsingIntl(tz) {
    try {
        const options = {
            timeZone: convertToIANA(tz),
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        };
        return Intl.DateTimeFormat("en-US", options).format(new Date());
    } catch (err) {
        console.warn(`Timezone ${tz} not supported, falling back.`);
        return "Unsupported timezone";
    }
}
function convertToIANA(utcString) {
    // Basic support for known UTC formats
    if (utcString === "UTC") return "Etc/UTC";

    const match = utcString.match(/^UTC([+-]\d{2}):(\d{2})$/);
    if (match) {
        const [, hour, min] = match;
        // Convert UTC offset to Etc/GMT format (note: reverse sign for IANA)
        const offset = parseInt(hour, 10);
        const sign = offset < 0 ? "+" : "-";
        return `Etc/GMT${sign}${Math.abs(offset)}`; // IANA flips signs
    }

    return "Etc/UTC"; // fallback
}


function drawMap(latlang, name) {
    const [lat, lng] = latlang;

    if (!map) {
        map = L.map("map").setView([lat, lng], 5);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(
            map
        );
    } else {
        map.setView([lat, lng], 5);
    }

    L.marker([lat, lng]).addTo(map).bindPopup(name).openPopup();
}
         
    

