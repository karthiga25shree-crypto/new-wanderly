// WANDERLY WEBSITE JAVASCRIPT

const $ = (selector, root = document) =>
root.querySelector(selector);

const $$ = (selector, root = document) =>
[...root.querySelectorAll(selector)];

$$(".year").forEach(el => {
el.textContent = new Date().getFullYear();
});


// MOBILE NAVIGATION

const menuToggle = $(".menu-toggle");
const mainNav = $(".main-nav");

if (menuToggle && mainNav) {
menuToggle.addEventListener("click", () => {
mainNav.classList.toggle("open");
});
}


// DARK MODE

const themeKey = "wanderly-theme";

if (localStorage.getItem(themeKey) === "dark") {
document.body.classList.add("dark");
}

$$(".theme-toggle").forEach(btn => {

const paint = () => {
btn.textContent =
document.body.classList.contains("dark") ? "☀" : "☾";
};

paint();

btn.addEventListener("click", () => {

document.body.classList.toggle("dark");

localStorage.setItem(
themeKey,
document.body.classList.contains("dark") ? "dark" : "light"
);

paint();

});

});


// LOGIN AND SIGNUP DEMO

const modal = $("#authModal");

$$(".login-open").forEach(btn => {
btn.addEventListener("click", () => {
modal?.classList.add("open");
});
});

$$(".modal-close").forEach(btn => {
btn.addEventListener("click", () => {
modal?.classList.remove("open");
});
});

if (modal) {
modal.addEventListener("click", e => {
if (e.target === modal) {
modal.classList.remove("open");
}
});
}

const authForm = $("#authForm");

if (authForm) {

authForm.addEventListener("submit", e => {

e.preventDefault();

const user = {
name: $("#authName").value.trim(),
email: $("#authEmail").value.trim()
};

localStorage.setItem(
"wanderly-demo-user",
JSON.stringify(user)
);

alert(`Welcome, ${user.name}! You are signed in on this browser.`);

modal.classList.remove("open");

});

}


// WISHLIST

const wishlistKey = "wanderly-wishlist";

const getWishlist = () =>
JSON.parse(localStorage.getItem(wishlistKey) || "[]");

const setWishlist = list =>
localStorage.setItem(wishlistKey, JSON.stringify(list));


function refreshWishlist() {

const saved = getWishlist();

const count = $("#wishlistCount");

if (count) {
count.textContent = saved.length;
}

$$(".destination-card").forEach(card => {

const name = card.dataset.name;

let button = $(".wish-btn", card);

if (!button) {

button = document.createElement("button");

button.className = "wish-btn";

button.type = "button";

button.setAttribute("aria-label", `Save ${name}`);

card.appendChild(button);

}

const active = saved.includes(name);

button.textContent = active ? "♥" : "♡";

button.classList.toggle("saved", active);

button.onclick = () => {

const next = getWishlist();

setWishlist(
next.includes(name)
? next.filter(x => x !== name)
: [...next, name]
);

refreshWishlist();

filterDestinations();

};

});

}


// SEARCH AND FILTERS

function filterDestinations() {

const grid = $("#destinationGrid");

if (!grid) return;

const term = ($("#destinationSearch")?.value || "")
.toLowerCase().trim();

const active =
$(".filter-btn.active")?.dataset.filter || "all";

let visible = 0;

$$(".destination-card", grid).forEach(card => {

const matchesText =
`${card.dataset.name} ${card.dataset.country}`
.toLowerCase().includes(term);

const matchesFilter =
active === "all" ||
(
active === "saved"
? getWishlist().includes(card.dataset.name)
: card.dataset.category === active
);

card.hidden = !(matchesText && matchesFilter);

if (!card.hidden) visible++;

});

const empty = $("#emptyDestinations");

if (empty) {
empty.hidden = visible > 0;
}

}


if ($("#destinationGrid")) {

refreshWishlist();

$("#destinationSearch")?.addEventListener(
"input",
filterDestinations
);

$$(".filter-btn").forEach(btn => {

btn.addEventListener("click", () => {

$$(".filter-btn").forEach(b =>
b.classList.remove("active")
);

btn.classList.add("active");

filterDestinations();

});

});

}


// TRIP PLANNER

const tripForm = $("#tripForm");

if (tripForm) {

const savedTrip = JSON.parse(
localStorage.getItem("wanderly-trip") || "null"
);

if (savedTrip) {

$("#tripDestination").value = savedTrip.destination;
$("#tripDate").value = savedTrip.date || "";
$("#tripDays").value = savedTrip.days;
$("#tripStyle").value = savedTrip.style;

renderItinerary(savedTrip);

}

tripForm.addEventListener("submit", e => {

e.preventDefault();

const trip = {

destination: $("#tripDestination").value.trim(),

date: $("#tripDate").value,

days: Math.max(
1,
Math.min(60, Number($("#tripDays").value) || 1)
),

style: $("#tripStyle").value

};

localStorage.setItem(
"wanderly-trip",
JSON.stringify(trip)
);

$("#tripStatus").textContent =
"Your trip details have been saved in this browser.";

renderItinerary(trip);

});

}


function renderItinerary(trip) {

const box = $("#itinerary");

if (!box) return;

const activities = [
"Arrive, settle in and explore nearby.",
"Discover a local highlight and enjoy regional food.",
"Take a scenic day trip or try a new activity.",
"Keep time for hidden gems and relaxed exploring.",
"Enjoy a final walk and prepare for your journey home."
];

box.innerHTML =
`<h3>${escapeHTML(trip.days)}-day idea for ${escapeHTML(trip.destination)}</h3>` +

Array.from({length: trip.days}, (_, i) => `

<div class="itinerary-day">

<strong>Day ${i + 1}</strong> ·

${activities[i % activities.length]}

</div>

`).join("");

}


// BUDGET CALCULATOR

const costInputs = $$(".cost-input");

function calculateBudget() {

const total = costInputs.reduce(
(sum, input) =>
sum + Math.max(0, Number(input.value) || 0),
0
);

const out = $("#budgetTotal");

if (out) {

out.textContent = total.toLocaleString("en-IN", {
style: "currency",
currency: "INR",
maximumFractionDigits: 0
});

}

}

costInputs.forEach(input => {
input.addEventListener("input", calculateBudget);
});

if (costInputs.length) {

const saved = JSON.parse(
localStorage.getItem("wanderly-budget") || "null"
);

if (saved) {

costInputs.forEach(input => {

if (saved[input.id] !== undefined) {
input.value = saved[input.id];
}

});

}

calculateBudget();

}

$("#saveBudget")?.addEventListener("click", () => {

const data = Object.fromEntries(
costInputs.map(input => [input.id, input.value])
);

localStorage.setItem(
"wanderly-budget",
JSON.stringify(data)
);

alert("Budget saved in this browser.");

});


// PACKING CHECKLIST

const packingKey = "wanderly-packing";

let packing = JSON.parse(
localStorage.getItem(packingKey) || "[]"
);


function renderPacking() {

const list = $("#packingList");

if (!list) return;

list.innerHTML = "";

packing.forEach((item, index) => {

const li = document.createElement("li");

li.className = item.done ? "done" : "";

const check = document.createElement("input");

check.type = "checkbox";

check.checked = item.done;

check.addEventListener("change", () => {

packing[index].done = check.checked;

savePacking();

});

const label = document.createElement("span");

label.textContent = item.text;

const remove = document.createElement("button");

remove.textContent = "Remove";

remove.type = "button";

remove.addEventListener("click", () => {

packing.splice(index, 1);

savePacking();

});

li.append(check, label, remove);

list.appendChild(li);

});

const done = packing.filter(x => x.done).length;

$("#packingCount").textContent =
`${done} of ${packing.length} items packed`;

$("#packingProgress").style.width =
packing.length
? `${done / packing.length * 100}%`
: "0%";

}


function savePacking() {

localStorage.setItem(
packingKey,
JSON.stringify(packing)
);

renderPacking();

}


$("#packingForm")?.addEventListener("submit", e => {

e.preventDefault();

const text = $("#packingItem").value.trim();

if (text) {

packing.push({
text: text,
done: false
});

$("#packingItem").value = "";

savePacking();

}

});


if ($("#packingList")) {
renderPacking();
}


// WEATHER USING OPEN-METEO

$("#weatherForm")?.addEventListener("submit", async e => {

e.preventDefault();

const city = $("#weatherCity").value.trim();

const out = $("#weatherResult");

out.textContent = "Looking up weather...";

try {

const geo = await fetch(
`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
).then(r => r.json());

if (!geo.results?.length) {
throw new Error("City not found. Check the spelling.");
}

const place = geo.results[0];

const weather = await fetch(
`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m`
).then(r => r.json());

const c = weather.current;

out.innerHTML = `

<strong>${escapeHTML(place.name)}, ${escapeHTML(place.country || "")}</strong>

<br>

${Math.round(c.temperature_2m)}°C

· Feels like ${Math.round(c.apparent_temperature)}°C

<br>

Humidity ${c.relative_humidity_2m}%

· Wind ${Math.round(c.wind_speed_10m)} km/h

<br>

<span class="muted">Current conditions. Check a local forecast before travelling.</span>

`;

} catch (err) {

out.textContent =
err.message || "Weather service unavailable. Try again later.";

}

});


// TRAVEL MAP

$("#mapForm")?.addEventListener("submit", e => {

e.preventDefault();

const query = $("#mapPlace").value.trim();

const frame = $("#travelMap");

const link = $("#mapLink");

frame.src =
`https://www.openstreetmap.org/export/embed.html?search=${encodeURIComponent(query)}`;

link.href =
`https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`;

});


// DEMO AI TRAVEL ASSISTANT

function assistantReply(message) {

const m = message.toLowerCase();

if (m.includes("beach")) {

return "For a beach break, consider Bali for beaches and culture, or the Maldives for a quieter island escape. Tell me your budget and travel month to narrow it down. 🌴";

}

if (m.includes("mountain") || m.includes("nature")) {

return "You might love the Swiss Alps for scenic trails, lakes and mountain villages. For a lower-cost nature trip, explore hill destinations closer to home. 🏔️";

}

if (m.includes("budget") || m.includes("₹") || m.includes("under")) {

return "For a budget-friendly trip, choose a nearby destination, travel off-peak, compare buses or trains, and reserve money for unexpected costs. Try the Trip Planner budget calculator!";

}

if (m.includes("paris") || m.includes("city")) {

return "Paris is lovely for museums, architecture, cafés and neighbourhood walks. Build your days around nearby attractions to save travel time. 🥐";

}

if (m.includes("family")) {

return "For a family trip, look for easy transport, family-friendly accommodation, flexible activities and a relaxed pace.";

}

if (m.includes("solo")) {

return "For solo travel, research neighbourhoods and transport before arrival, share your itinerary with someone you trust, and choose well-reviewed accommodation.";

}

return "That sounds exciting! Tell me your preferred destination, approximate budget, number of days and whether you prefer beaches, nature, culture or city life.";

}


function addChat(text, who) {

const box = $("#chatMessages");

if (!box) return;

const bubble = document.createElement("div");

bubble.className = `chat-bubble ${who}`;

bubble.textContent = text;

box.appendChild(bubble);

box.scrollTop = box.scrollHeight;

}


$("#chatForm")?.addEventListener("submit", e => {

e.preventDefault();

const input = $("#chatInput");

const msg = input.value.trim();

if (!msg) return;

addChat(msg, "user");

input.value = "";

setTimeout(() => {
addChat(assistantReply(msg), "bot");
}, 250);

});


$$(".suggestion").forEach(btn => {

btn.addEventListener("click", () => {

const msg = btn.textContent;

addChat(msg, "user");

setTimeout(() => {
addChat(assistantReply(msg), "bot");
}, 250);

});

});


// PERSONALIZED RECOMMENDATIONS

$("#recommendForm")?.addEventListener("submit", e => {

e.preventDefault();

const interest = $("#interest").value;

const budget = $("#recBudget").value;

const options = {

beach: {

low: ["Pondicherry", "India", "A relaxed coastal break with cafés and beach walks."],

mid: ["Bali", "Indonesia", "A blend of beaches, temples and nature."],

high: ["Maldives", "Maldives", "An island stay with clear water and slow days."]

},

nature: {

low: ["Yercaud", "India", "A peaceful hill escape with viewpoints."],

mid: ["Munnar", "India", "Tea gardens, cool weather and scenic drives."],

high: ["Swiss Alps", "Switzerland", "Mountain villages, lakes and alpine trails."]

},

city: {

low: ["Chennai", "India", "Explore heritage, food and coastal neighbourhoods."],

mid: ["Jaipur", "India", "Architecture, markets and local cuisine."],

high: ["Paris", "France", "Museums, cafés and iconic city walks."]

},

culture: {

low: ["Madurai", "India", "Temple heritage and traditional food."],

mid: ["Hampi", "India", "Ancient architecture and dramatic landscapes."],

high: ["Kyoto", "Japan", "Gardens, temples and traditional streets."]

}

};

const [name, country, desc] = options[interest][budget];

$("#recommendResult").innerHTML = `

<span class="eyebrow">YOUR TRAVEL MATCH</span>

<h3>${name}, ${country}</h3>

<p>${desc}</p>

<a class="text-link" href="planner.html">Plan this trip →</a>

`;

});


// COMMUNITY POSTS

const postKey = "wanderly-posts";

const starterPosts = [

{
name: "Maya",
place: "Pondicherry",
text: "My favourite kind of day: an early seaside walk, a slow breakfast and exploring colourful streets."
},

{
name: "Arjun",
place: "Munnar",
text: "Pack a light jacket for the evenings and leave time for the tea gardens. The views are worth the early start."
}

];


function renderPosts() {

const feed = $("#communityFeed");

if (!feed) return;

const posts = JSON.parse(
localStorage.getItem(postKey) || "null"
) || starterPosts;

feed.innerHTML = "";

posts.slice().reverse().forEach(p => {

const article = document.createElement("article");

article.className = "post-card";

const meta = document.createElement("div");

meta.className = "post-meta";

meta.textContent = `${p.name} · ${p.place}`;

const title = document.createElement("h3");

title.textContent = `A note from ${p.place}`;

const body = document.createElement("p");

body.textContent = p.text;

article.append(meta, title, body);

feed.appendChild(article);

});

}


$("#postForm")?.addEventListener("submit", e => {

e.preventDefault();

const posts = JSON.parse(
localStorage.getItem(postKey) || "null"
) || starterPosts;

posts.push({

name: $("#postName").value.trim(),

place: $("#postPlace").value.trim(),

text: $("#postText").value.trim()

});

localStorage.setItem(
postKey,
JSON.stringify(posts)
);

e.target.reset();

renderPosts();

alert("Your post has been added to this browser's demo community.");

});


if ($("#communityFeed")) {
renderPosts();
}


// GALLERY LIGHTBOX

const lightbox = $("#lightbox");

$$(".gallery-grid img").forEach(img => {

img.addEventListener("click", () => {

if (lightbox) {

$("img", lightbox).src = img.src;

lightbox.classList.add("open");

}

});

});


$(".lightbox-close")?.addEventListener("click", () => {
lightbox?.classList.remove("open");
});


lightbox?.addEventListener("click", e => {

if (e.target === lightbox) {
lightbox.classList.remove("open");
}

});


// CONTACT FORM

$("#contactForm")?.addEventListener("submit", e => {

e.preventDefault();

const recipient = "replace-this@example.com";

const subject = encodeURIComponent("Hello from Wanderly website");

const body = encodeURIComponent(

`Name: ${$("#contactName").value}
Email: ${$("#contactEmail").value}

${$("#contactMessage").value}`

);

window.location.href =
`mailto:${recipient}?subject=${subject}&body=${body}`;

});


// HTML SAFETY HELPER

function escapeHTML(value) {

return String(value).replace(/[&<>"']/g, ch => ({

"&": "&amp;",
"<": "&lt;",
">": "&gt;",
'"': "&quot;",
"'": "&#39;"

}[ch]));

}
