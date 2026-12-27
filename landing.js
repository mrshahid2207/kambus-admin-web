"use strict";
const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

// ── Top bar ──
{
    try { if (localStorage.getItem("kambus_token")) { $("login").textContent = "Open dashboard"; $("login").href = "admin.html"; } } catch (_) { /* private mode */ }
    new IntersectionObserver(([ride]) => document.querySelector(".top").classList.toggle("solid", !ride.isIntersecting), { rootMargin: "-64px 0px 0px" }).observe(document.querySelector(".pitch"));
}

// ── The ride: a road 600 high, drawn once, that slides under the bus ──
{
    const START = 420, END = 4700, ROAD = 520;
    const STOPS = [{ name: "Lake Road", x: START, people: 0 }, { name: "Old Market", x: 1980, people: 4 }, { name: "Railway Gate", x: 3300, people: 3 }, { name: "College", x: END, people: 0 }];
    const HOME = 1;  // Arhan waits here
    const at = stop => (stop.x - START) / (END - START);
    const world = $("world"), road = $("road"), scene = $("scene");

    // The same town on every visit.
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pick = list => list[Math.floor(random() * list.length)];

    const tree = (x, size, dark, light) => `<g transform="translate(${x} ${ROAD}) scale(${size})"><path d="M-5 0 -3-46h7l3 46z" fill="#4a3428"/><path d="M0-134c26 0 34 20 30 34 18 10 14 42-8 46-10 10-36 10-46 0-22-2-28-34-9-46-4-18 9-34 33-34z" fill="${dark}"/><path d="M4-130c22 2 29 18 25 31 17 9 14 38-6 42-6 5-14 7-22 7 20-16 24-52 3-80z" fill="${light}"/></g>`;
    const house = (x, w, h, wall, shade) => {
        const rows = Math.max(1, Math.floor((h - 60) / 54)), cols = Math.max(2, Math.floor(w / 46)), gap = w / cols;
        let panes = "", lights = "";
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            const pane = `<rect x="${(x + gap * c + gap / 2 - 11).toFixed(1)}" y="${ROAD - h + 20 + r * 54}" width="22" height="30" rx="2"`;
            panes += `${pane} fill="#27495a"/>`;
            if (random() > .45) lights += `${pane} fill="#ffd77a"/>`;
        }
        const top = random();
        return { solid: `<path d="M${x} ${ROAD}v-${h}h${w}v${h}z" fill="${wall}"/><path d="M${x + w * .72} ${ROAD}v-${h}h${w * .28}v${h}z" fill="${shade}"/><path d="M${x - 5} ${ROAD - h}h${w + 10}v-9H${x - 5}z" fill="${shade}"/>` +
            (top > .5 ? `<path d="M${x + 16} ${ROAD - h - 9}v-30q0-6 6-6h28q6 0 6 6v30z" fill="#26313a"/>` : `<path d="M${x + 14} ${ROAD - h - 9}v-20M${x + w - 18} ${ROAD - h - 9}v-20M${x + 14} ${ROAD - h - 24}h${w - 32}" stroke="${shade}" stroke-width="3"/><path d="M${x + 26} ${ROAD - h - 24}h20v13h-20z" fill="#ff5d4a"/><path d="M${x + 52} ${ROAD - h - 24}h15v11h-15z" fill="#fff"/>`) + panes +
            `<path d="M${x + 8} ${ROAD}v-46h${w - 16}v46z" fill="#1d3a47"/><path d="M${x + 2} ${ROAD - 46}h${w - 4}l8 18h-${w + 12}z" fill="${pick(["#ff5d4a", "#0f8a86", "#ffc62e", "#f7f2e6"])}"/>`, lights };
    };
    const student = (x, shirt, hair) => `<g transform="translate(${x} ${ROAD + 6})"><path d="M-6-28-7 0M6-28 7 0" stroke="#173541" stroke-width="8" stroke-linecap="round"/><path d="M-12-62q12-7 24 0l2 36h-28z" fill="${shirt}"/><path d="M-15-58h7v24h-9z" fill="#26313a"/><circle cy="-75" r="10.500" fill="#8b5a3c"/><path d="M-11-75q-1-14 11-14t11 14q-4-7-11-7t-11 7z${hair ? "M-11-76h6v24h-7z" : ""}" fill="#17100d"/></g>`;
    const wheel = x => `<g transform="translate(${x} -12)"><g class="spin"><use href="#wheel" x="-22" y="-22" width="44" height="44"/></g></g>`;

    const WALLS = [["#f2c9a1", "#d99f73"], ["#e8e2d2", "#c7bfa9"], ["#9fc9c4", "#6fa39f"], ["#f0a58a", "#cc7a62"], ["#c9d6de", "#9db1bd"], ["#f3dc9b", "#d5b765"]];
    let town = "", lights = "", front = "";
    for (let x = -260; x < 4300;) {
        if (random() < .24) { town += tree(x + 60, 1.1 + random() * .6, "#1f6a53", "#2f8a66"); x += 130; continue; }
        const w = 110 + random() * 110, built = house(Math.round(x), Math.round(w), Math.round(116 + random() * 84), ...pick(WALLS));
        town += built.solid; lights += built.lights; x += w + 14 + random() * 40;
    }
    // The college: a gate, a clock tower and two wings.
    const C = END + 510;
    town += `<path d="M${C - 330} ${ROAD}v-170h660v170z" fill="#f4e3c5"/><path d="M${C + 60} ${ROAD}v-170h270v170z" fill="#e3c99f"/><path d="M${C - 340} ${ROAD - 170}h680v-14h-680z" fill="#b5533c"/><path d="M${C - 70} ${ROAD}v-290h140v290z" fill="#fff1d8"/><path d="M${C + 20} ${ROAD}v-290h50v290z" fill="#e3c99f"/><path d="M${C - 86} ${ROAD - 290} ${C} ${ROAD - 356}l86 66z" fill="#b5533c"/><circle cx="${C}" cy="${ROAD - 244}" r="27" fill="#fff" stroke="#b5533c" stroke-width="6"/><path d="M${C} ${ROAD - 244}v-16M${C} ${ROAD - 244}l-13 7" stroke="#173541" stroke-width="4" stroke-linecap="round"/><path d="M${C - 30} ${ROAD}v-84q30-34 60 0v84z" fill="#173541"/>`;
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) for (const y of [150, 88]) { const pane = `<rect x="${C + side * (108 + i * 56) - 13}" y="${ROAD - y}" width="26" height="38" rx="3"`; town += `${pane} fill="#27495a"/>`; if (random() > .4) lights += `${pane} fill="#ffd77a"/>`; }
    town += tree(C - 390, 1.5, "#1f6a53", "#2f8a66") + tree(C + 400, 1.7, "#1f6a53", "#2f8a66") + tree(C + 540, 1.3, "#1f6a53", "#2f8a66");
    for (let x = C + 660; x < C + 2600;) { const w = 120 + random() * 100, built = house(Math.round(x), Math.round(w), Math.round(116 + random() * 84), ...pick(WALLS)); town += built.solid; lights += built.lights; x += w + 30; }
    for (let x = -100; x < 8000; x += 620) front += `<g transform="translate(${x} ${ROAD + 6})"><path d="M-4 0v-250h8V0z" fill="#3b4b54"/><path d="M-38-236h76v7h-76z" fill="#3b4b54"/></g><path d="M${x - 34} ${ROAD - 232}q310 46 620 0M${x + 34} ${ROAD - 232}q310 38 620 0" fill="none" stroke="#1c2d36" stroke-width="2"/>`;
    const shirts = ["#ff5d4a", "#f7f2e6", "#2f9ca0", "#ffc62e"];
    const waiting = STOPS.map((stop, i) => i === 3 ? "" : `<g transform="translate(${stop.x + 172} 0)"><path d="M0 ${ROAD + 4}v-130" stroke="#173541" stroke-width="7"/><rect x="-62" y="${ROAD - 152}" width="124" height="38" rx="7" fill="#173541"/><text y="${ROAD - 126}" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="600" font-size="24" fill="#fff">${stop.name}</text></g><g class="queue">${Array.from({ length: stop.people }, (_, k) => student(stop.x + 214 + k * 30, shirts[(k + i) % 4], k % 2 === 0)).join("")}</g>`).join("");
    const hill = (y, tall, step, colour) => { let d = `M-200 600V${y}`; for (let x = -200; x < 5200; x += step) d += `q${step / 2}-${Math.round(tall * (.5 + random()))} ${step} 0`; return `<path d="${d}V600z" fill="${colour}"/>`; };

    world.innerHTML = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset=".5"/><stop offset=".84"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#fff0c2" stop-opacity=".9"/><stop offset="1" stop-color="#ffd08a" stop-opacity="0"/></radialGradient><linearGradient id="ray"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient></defs>
        <rect width="4000" height="600" fill="url(#sky)"/><g id="stars" fill="#fff">${Array.from({ length: 70 }, () => `<circle cx="${Math.round(random() * 2200)}" cy="${Math.round(random() * 260)}" r="${(random() * 1.5 + .5).toFixed(1)}"/>`).join("")}</g>
        <g id="sun"><circle r="190" fill="url(#glow)"/><circle r="40" fill="#fff3cf"/></g>
        <g id="far">${hill(430, 130, 520, "#5f8fa6")}</g><g id="near">${hill(475, 110, 390, "#3d7a80")}</g>
        <g id="town">${town}<g id="lights">${lights}</g></g>
        <rect y="${ROAD}" width="4000" height="80" fill="#26424e"/><rect y="${ROAD}" width="4000" height="9" fill="#c9bfa8"/>
        <g id="front">${front}<path d="M-400 ${ROAD + 46}H9000" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-dasharray="44 38"/>${waiting}</g>
        <rect id="dusk" width="4000" height="600" fill="#12203c"/>
        <g id="ourBus"><path id="beam" d="M250-52 620-20V22L250-32z" fill="url(#ray)"/><g transform="translate(135 0)"><use href="#bus" x="-140" y="-118" width="284" height="126"/>${wheel(-78)}${wheel(88)}</g></g>`;

    const [skyTop, skyMid, skyLow] = world.querySelectorAll("#sky stop");
    const mix = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
    const through = (colours, t) => { const k = clamp(t, 0, 1) * (colours.length - 1), i = Math.min(Math.floor(k), colours.length - 2); return mix(colours[i], colours[i + 1], k - i); };
    const queues = world.querySelectorAll(".queue"), spinning = world.querySelectorAll(".spin");
    const bus = $("ourBus"), lit = $("lights"), dusk = $("dusk"), stars = $("stars"), sun = $("sun"), beam = $("beam");
    $("stopNames").innerHTML = STOPS.map(stop => `<li style="left:${at(stop) * 100}%">${stop.name}</li>`).join("");

    let p = 0, target = 0, width = 1000, unit = 1, driving = !calm.matches, held = false, visible = true, last = 0, touched = false, frame = 0;

    function measure() {
        const box = scene.getBoundingClientRect();
        unit = box.height / 600;
        width = box.width / unit;
        // On a phone the scene is tall and narrow: show more road by making everything smaller.
        const zoom = clamp(760 / width, 1, 1.35);
        width *= zoom; unit /= zoom;
        world.setAttribute("viewBox", `0 ${600 - 600 * zoom} ${width} ${600 * zoom}`);
        world.querySelector("rect").setAttribute("y", 600 - 600 * zoom); world.querySelector("rect").setAttribute("height", 600 * zoom);
        dusk.setAttribute("y", 600 - 600 * zoom); dusk.setAttribute("height", 600 * zoom);
        document.querySelector(".ride").style.setProperty("--pitch", `${document.querySelector(".pitch").offsetHeight}px`);
        draw();
    }

    function draw() {
        const x = START + p * (END - START), bumps = calm.matches ? 0 : Math.sin(x / 26) * 1.1;
        const camera = x - width * (width < 800 ? .06 : .13);
        const slide = (id, speed) => $(id).setAttribute("transform", `translate(${(-camera * speed).toFixed(1)} 0)`);
        slide("far", .12); slide("near", .3); slide("town", 1); slide("front", 1);
        bus.setAttribute("transform", `translate(${(x - camera).toFixed(1)} ${(ROAD + 46 + bumps).toFixed(1)})`);
        spinning.forEach(w => w.setAttribute("transform", `rotate(${(x * 2.7) % 360})`));
        skyTop.setAttribute("stop-color", through(["#14263f", "#22406b", "#1d6a94", "#1b73a3"], p * 1.15));
        skyMid.setAttribute("stop-color", through(["#33406b", "#a75d7c", "#4f9fc0", "#58b0d4"], p * 1.15));
        skyLow.setAttribute("stop-color", through(["#d97b6c", "#ffb27a", "#ffdca8", "#d9f1f4"], p * 1.15));
        sun.setAttribute("transform", `translate(${width * .7} ${430 - p * (width < 900 ? 170 : 330)})`);
        stars.setAttribute("opacity", clamp(1 - p * 3.2, 0, 1)); lit.setAttribute("opacity", clamp(1.25 - p * 2, 0, 1));
        dusk.setAttribute("opacity", clamp(.42 - p * .95, 0, .42)); beam.setAttribute("opacity", clamp(.42 - p, 0, .42));
        STOPS.forEach((stop, i) => { if (queues[i]) queues[i].style.opacity = p > at(stop) + .006 ? 0 : 1; });
        tell();
        if (!held && document.activeElement !== road || Number(road.value) !== Math.round(target * 1000)) road.value = Math.round(target * 1000);
        road.style.setProperty("--at", `${p * 100}%`);
        const hint = $("hint"), left = (x - camera + 135) * unit;
        hint.style.transform = `translate(calc(${left}px - 50%), ${scene.clientHeight - (600 - ROAD + 100) * unit - 48}px)`;
    }

    // What Arhan's phone says at this moment.
    let said = "";
    function tell() {
        const home = at(STOPS[HOME]), minutes = Math.round(p * 38), clock = 7 * 60 + 52 + minutes;
        $("clock").textContent = `${Math.floor(clock / 60)}:${String(clock % 60).padStart(2, "0")}`;
        const aboard = p > home + .006, here = !aboard && home - p < .012, left = aboard ? 38 - minutes : Math.max(1, Math.round((home - p) * 38));
        const arrived = p > .995;
        $("eta").textContent = arrived ? "Here" : here ? "Now" : left;
        $("etaUnit").textContent = arrived ? "at the college" : here ? "at Old Market" : `min to ${aboard ? "College" : "Old Market"}`;
        const note = arrived ? "On time. The trip ends here." : aboard ? (p > at(STOPS[2]) + .006 ? "Next stop: College." : "On board. Next stop: Railway Gate.") : here ? "The bus is at your stop." : left <= 5 ? `Bus Approaching. About ${left} min away.` : "Bus 7 has left Lake Road.";
        if (note !== said) { said = note; $("pocketNote").textContent = note; $("pocketNote").classList.toggle("ring", !aboard && left <= 5); }
        const done = clamp((aboard ? (p - home) / (1 - home) : p / home) * 100, 4, 96);
        $("trackDone").style.width = `${done}%`; $("trackBus").style.left = `${done}%`;
    }

    const PLAY = "M8 5l12 7-12 7z", PAUSE = "M7 5h4v14H7zM13 5h4v14h-4z", AGAIN = "M12 5V1L6 6l6 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z";
    function showButton() {
        $("playIcon").setAttribute("d", driving ? PAUSE : target >= 1 ? AGAIN : PLAY);
        $("play").setAttribute("aria-label", driving ? "Pause the bus" : target >= 1 ? "Drive again from the start" : "Let the bus drive");
    }
    function drive(on) { driving = on; showButton(); wake(); }
    function wake() { if (!frame && visible) { last = 0; frame = requestAnimationFrame(step); } }
    function step(now) {
        frame = 0;
        const gone = last ? Math.min(now - last, 60) : 16; last = now;
        if (driving && !held) {
            // It slows down where people get on.
            const near = Math.min(...STOPS.slice(1, 3).map(stop => Math.abs(p - at(stop))));
            target = clamp(target + gone / 26000 * clamp(near * 14, .22, 1), 0, 1);
            if (target >= 1) { driving = false; showButton(); }
        }
        const before = p;
        p = calm.matches ? target : p + (target - p) * (1 - Math.pow(.0016, gone / 1000));
        if (Math.abs(target - p) < .0002) p = target;
        if (p !== before) draw();
        if (visible && (driving || p !== target)) frame = requestAnimationFrame(step); else last = 0;
    }
    function steer(value) { target = clamp(value, 0, 1); driving = false; showButton(); if (!touched) { touched = true; $("hint").classList.add("off"); } wake(); }

    let from = 0, began = 0;
    scene.addEventListener("pointerdown", event => { if (event.button) return; held = true; from = event.clientX; began = target; scene.setPointerCapture(event.pointerId); });
    scene.addEventListener("pointermove", event => { if (held && Math.abs(event.clientX - from) > 4) steer(began + (event.clientX - from) / unit / 1500); });
    for (const end of ["pointerup", "pointercancel"]) scene.addEventListener(end, () => { held = false; });
    road.addEventListener("input", () => steer(road.value / 1000));
    $("play").addEventListener("click", () => { if (!driving && target >= 1) { target = p = 0; } drive(!driving); });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }).observe(scene);
    new ResizeObserver(measure).observe(scene);
    document.fonts?.ready.then(measure);
    measure(); showButton(); wake();
}

// ── Bad mornings. The words are the ones the KAMBUS server sends. ──
{
    const EVENTS = [
        { id: "traffic", label: "Traffic jam", student: ["Bus 7 is delayed", "Bus 7 has a delay of about 8 min because the road is slow."], parent: ["Bus 7 is delayed", "Bus 7 has a delay of about 8 min because the road is slow."],
            driver: "Nothing to press. KAMBUS sees the slow road from the bus itself.", office: ["Bus 7 is delayed", "Bus 7 has a delay of about 8 min because the road is slow."] },
        { id: "breakdown", label: "Bus breaks down", student: ["Bus Changed", "Your bus has been changed to Bus 12."], parent: "The map now shows the bus that took over.",
            driver: ["Message to the driver of bus 12", "Bus 7 has broken down. 14 of its students ride with you today."], office: ["Bus Breakdown: Bus 7", "Bus 7 breakdown: 38 students reassigned automatically to buses [12, 15].", 1] },
        { id: "wait", label: "Student is late", student: ["Wait Request Accepted", "The driver accepted your wait request. The bus will wait up to 2 minutes upon arrival at Old Market."], parent: "No message. The bus still comes.",
            driver: ["Bus Wait Request", "1 student at Old Market \u2014 waiting 2 min."], office: "No message. The student and the driver settle it." },
        { id: "missed", label: "Student misses it", student: ["Alternative Bus Allotted", "Bus 12 has been automatically allotted because you missed Bus 7."], parent: "The map now shows the bus that picks up the child.",
            driver: ["Message to the driver of bus 12", "New pickup allotted to Bus 12: Old Market."], office: "No message. The seat is already arranged." },
        { id: "sos", label: "SOS is pressed", student: ["SOS sent", "The transport office has been alerted.", 1], parent: ["Emergency SOS from your child", "Arhan triggered an emergency alert (Bus 7)", 1],
            driver: "No message. The office decides whom to call.", office: ["SOS Alert: Arhan", "Arhan (Bus 7) triggered an emergency SOS", 1] },
    ];
    const PHONES = [["student", "Student", "Arhan"], ["parent", "Parent", "in schools"], ["driver", "Driver", "bus 7"], ["office", "Transport office", "app and website"]];
    const show = event => {
        $("stage").dataset.event = event.id;
        for (const button of $("events").children) button.setAttribute("aria-pressed", String(button.dataset.id === event.id));
        $("phones").innerHTML = PHONES.map(([key, name, more], i) => {
            const text = event[key];
            return `<div class="phone"><h3>${name}<span>${more}</span></h3>` + (Array.isArray(text)
                ? `<div class="msg${text[2] ? " hot" : ""}" style="animation-delay:${i * 130}ms"><b>${text[0]}</b>${text[1]}</div>` : `<p class="quiet">${text}</p>`) + "</div>";
        }).join("");
    };
    $("events").innerHTML = EVENTS.map(event => `<button type="button" data-id="${event.id}">${event.label}</button>`).join("");
    $("events").addEventListener("click", click => { const event = EVENTS.find(e => e.id === click.target.closest("button")?.dataset.id); if (event) show(event); });
    show(EVENTS[1]);
}

// ── Seats are features; the ones taken go onto the boarding pass ──
const taken = new Set(["Live bus map", "Arrival alerts"]);
const SEATS = [
    ["Live bus map", 0, "Students see the bus move and how many minutes it still needs."],
    ["Arrival alerts", 0, "The phone speaks up when the bus is close to the stop."],
    ["Breakdown cover", 0, "The driver reports it, and the students move to other buses with free seats."],
    ["Missed-bus help", 0, "KAMBUS looks for another bus that still passes the stop."],
    ["SOS button", 0, "One press tells the office who needs help. In schools it tells the parents too."],
    ["Speed alerts", 0, "The office learns when a bus drives too fast."],
    ["Parent app", 0, "In schools, parents follow the bus their child is on."],
    ["Excel import", 0, "Bring in up to 1,000 students at a time from one Excel file."],
    ["Ask to wait", 1, "A late student asks for a few minutes, and the driver answers with one tap."],
    ["Stop changes", 1, "Another stop for a few days, or for good, without a paper form."],
    ["Spoken alerts", 1, "The driver hears the next stop and wait requests, and keeps both eyes on the road."],
    ["Bus fees", 1, "Take cash or a UPI QR payment, and the receipt is on the student's phone."],
    ["Messages to all", 1, "One message from the office reaches every phone, or only one bus."],
    ["Pass scanning", 2, "The driver scans the student's pass, so you know who got on."],
    ["Chat with office", 2, "Students write to the transport office inside the app."],
    ["Friends on the bus", 2, "College students see which bus their friends are on."],
];
const planThatFits = () => ["Basic", "Top", "Premium"][Math.max(0, ...SEATS.filter(([name]) => taken.has(name)).map(seat => seat[1]))];
{
    const wide = matchMedia("(min-width: 901px)");
    $("plan").innerHTML = SEATS.map(([name], i) => `<button type="button" class="seat${i > 3 && i < 8 ? " aisle" : ""}" data-seat="${i}" aria-pressed="${taken.has(name)}">${name}</button>`).join("");
    $("plan").addEventListener("click", event => {
        const button = event.target.closest(".seat");
        if (!button) return;
        const [name, , about] = SEATS[button.dataset.seat], on = !taken.has(name);
        if (on) taken.add(name); else taken.delete(name);
        button.setAttribute("aria-pressed", String(on));
        const title = document.createElement("b");
        title.textContent = `${name}. `;
        $("seatAbout").replaceChildren(title, about);
        showTaken();
        if (!wide.matches && on) $("seatAbout").scrollIntoView({ block: "nearest", behavior: calm.matches ? "auto" : "smooth" });
    });
}
function showTaken() {
    const n = taken.size;
    $("toAsk").textContent = n ? `Take ${n} ${n === 1 ? "seat" : "seats"} to the form` : "Go to the form";
    $("stubSeatsLabel").textContent = n ? "Seats taken" : "No seats taken yet";
    $("stubPlan").textContent = n ? planThatFits() : "Not chosen";
    $("stubSeats").replaceChildren(...SEATS.filter(([name]) => taken.has(name)).map(([name]) => Object.assign(document.createElement("li"), { textContent: name })));
}

// ── The boarding pass ──
{
    const API = "https://kambus-backend.onrender.com";
    const form = $("pass"), error = $("error"), buses = $("fBuses");
    const words = id => $(id).value.trim();
    const kind = () => form.elements.institution_type.value;

    function fill() {
        const school = kind() === "school", n = Number(buses.value);
        $("institutionLabel").textContent = school ? "School name" : "College name";
        $("stubInstitution").textContent = words("fInstitution") || (school ? "Your school" : "Your college");
        $("stubName").textContent = words("fName") || "Your name";
        $("busCount").textContent = $("stubBuses").textContent = n === 60 ? "60 or more" : n;
        buses.style.setProperty("--at", `${(n - 1) / 59 * 100}%`);
        const lot = $("lot");
        while (lot.children.length > n) lot.lastChild.remove();
        while (lot.children.length < n) lot.insertAdjacentHTML("beforeend", `<svg><use href="#minibus"/></svg>`);
        // Bars grow out of what was typed, like a real pass. They only decorate.
        let seed = 11, x = 0, bars = "";
        for (const c of words("fInstitution") + words("fName") + n) seed = (seed * 31 + c.charCodeAt(0)) % 99991;
        while (x < 200) { seed = (seed * 137 + 71) % 99991; const w = 1 + seed % 4; bars += `<rect x="${x}" width="${w}" height="50"/>`; x += w + 1 + (seed >> 3) % 4; }
        $("bars").setAttribute("viewBox", "0 0 200 50"); $("bars").innerHTML = bars;
    }
    function complain(text, id) {
        error.textContent = text; error.hidden = false;
        if (id) { $(id).setAttribute("aria-invalid", "true"); $(id).focus(); }
    }
    form.addEventListener("input", event => { event.target.removeAttribute("aria-invalid"); error.hidden = true; fill(); });
    form.addEventListener("submit", async event => {
        event.preventDefault();
        error.hidden = true;
        form.querySelectorAll("[aria-invalid]").forEach(field => field.removeAttribute("aria-invalid"));
        const phone = words("fPhone"), digits = phone.replace(/\D/g, "").length, students = words("fStudents");
        if (!words("fInstitution")) return complain(`Please enter the name of your ${kind()}.`, "fInstitution");
        if (!words("fName")) return complain("Please enter your name.", "fName");
        if (digits < 10 || digits > 15 || !/^\+?[0-9][0-9 -]*$/.test(phone)) return complain("Please enter a phone number with at least 10 digits.", "fPhone");
        if (words("fEmail") && !$("fEmail").checkValidity()) return complain("Please check the email address, or leave it empty.", "fEmail");
        if (!$("fStudents").checkValidity()) return complain("Please enter the number of students as a whole number, or leave it empty.", "fStudents");
        const send = $("send");
        send.disabled = true; send.textContent = "Sending\u2026";
        // The server may be asleep and needs up to a minute to wake.
        const slow = setTimeout(() => { send.textContent = "Still sending, please wait\u2026"; }, 6000), stop = new AbortController(), giveUp = setTimeout(() => stop.abort(), 90000);
        try {
            const answer = await fetch(`${API}/enquiries`, {
                method: "POST", headers: { "Content-Type": "application/json" }, signal: stop.signal,
                body: JSON.stringify({
                    institution_type: kind(), institution: words("fInstitution"), name: words("fName"), role: words("fRole") || null, phone,
                    email: words("fEmail") || null, city: words("fCity") || null, buses: Number(buses.value), students: students ? Number(students) : null,
                    features: SEATS.map(([name]) => name).filter(name => taken.has(name)), message: words("fMessage") || null, website: form.elements.website.value || null,
                }),
            });
            const data = await answer.json().catch(() => ({}));
            if (!answer.ok) throw Object.assign(new Error(typeof data.detail === "string" ? data.detail : "Your request was not saved. Please check the fields and try again."), { known: true });
            form.classList.add("sent");
            form.querySelectorAll("input,select,textarea,button").forEach(field => { field.disabled = true; });
            send.textContent = "Sent";
            $("doneText").textContent = `Thank you, ${words("fName")}. The KAMBUS team will call you on ${phone}.`;
            $("done").hidden = false;
            $("done").scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" });
            $("done").focus({ preventScroll: true });
        } catch (problem) {
            complain(problem.known ? problem.message : navigator.onLine === false ? "You are offline. Your details are still here: try again when you are connected." : "The server did not answer. Your details are still here: please try again in a minute.");
            send.disabled = false; send.textContent = "Send my request";
        } finally { clearTimeout(slow); clearTimeout(giveUp); }
    });
    showTaken(); fill();
}
