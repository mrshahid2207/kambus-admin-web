"use strict";
{
    const API_BASE = "https://kambus-backend.onrender.com";
    const $ = id => document.getElementById(id);
    const depot = $("depot"), username = $("username"), password = $("password"), remember = $("rememberMe"), button = $("btnSubmit"), error = $("loginError");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");

    // The sky over the depot follows the clock.
    const hour = new Date().getHours();
    depot.dataset.time = hour < 5 || hour >= 19 ? "night" : hour < 9 ? "morning" : hour < 16 ? "day" : "evening";
    $("hello").textContent = hour < 12 ? "Good morning." : hour < 16 ? "Good afternoon." : "Good evening.";

    if (localStorage.getItem("kambus_remember") === "true") {
        remember.checked = true;
        username.value = localStorage.getItem("kambus_saved_identifier") || "";
    }

    // A name switches the headlights on, a password the lights inside.
    function lights() {
        depot.classList.toggle("lights", username.value.trim() !== "");
        depot.classList.toggle("ready", password.value !== "");
    }
    lights();
    setTimeout(lights, 600);  // a password manager may fill the fields a moment later

    function hideError() {
        error.hidden = true;
        depot.classList.remove("wrong");
        for (const field of [username, password]) field.removeAttribute("aria-invalid");
    }
    function showError(message, field) {
        error.textContent = message;
        error.hidden = false;
        void depot.offsetWidth;  // lets the hazard lights blink again
        depot.classList.add("wrong");
        if (field) { field.setAttribute("aria-invalid", "true"); field.focus(); }
    }
    for (const field of [username, password]) for (const kind of ["input", "change"]) field.addEventListener(kind, () => { hideError(); lights(); });

    $("peek").addEventListener("click", () => {
        const show = password.type === "password";
        password.type = show ? "text" : "password";
        $("peek").setAttribute("aria-pressed", String(show));
        $("peek").setAttribute("aria-label", show ? "Hide password" : "Show password");
    });

    $("loginForm").addEventListener("submit", async event => {
        event.preventDefault();
        hideError();
        const identifier = username.value.trim();
        if (!identifier) return showError("Please enter your admin ID, phone or email.", username);
        if (!password.value) return showError("Please enter your password.", password);

        button.disabled = true;
        button.textContent = "Signing in\u2026";
        depot.classList.add("wait");
        // The server may be asleep and needs up to a minute to wake.
        const slow = setTimeout(() => { button.textContent = "Still signing in, please wait\u2026"; }, 6000);
        try {
            const response = await fetch(`${API_BASE}/auth/login/ops`, {
                method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ identifier, password: password.value }),
            });
            const data = await response.json().catch(() => ({}));
            const known = message => Object.assign(new Error(message), { known: true });
            if (!response.ok) {
                const reason = typeof data.detail === "string" ? data.detail : "";
                throw known(response.status >= 500 ? "The server has a problem. Please try again in a few moments."
                    : reason || (response.status === 429 ? "Too many attempts. Please try again later." : "Please check your sign-in details and try again."));
            }
            // Trips need the phone's GPS, so the website has no driver page.
            if (data.role === "driver") throw known("Drivers sign in with the KAMBUS Ops app on their phone.");
            if (!data.access_token) throw known("The server's answer was incomplete. Please try again.");

            localStorage.setItem("kambus_token", data.access_token);
            localStorage.setItem("kambus_role", data.role);
            localStorage.setItem("kambus_user_id", data.user_id);
            if (data.ops) localStorage.setItem("kambus_ops_dashboard", JSON.stringify(data.ops));
            localStorage.setItem("kambus_remember", String(remember.checked));
            if (remember.checked) {
                localStorage.setItem("kambus_saved_identifier", identifier);
                localStorage.setItem("kambus_saved_role", data.role);
            } else {
                localStorage.removeItem("kambus_saved_identifier");
                localStorage.removeItem("kambus_saved_role");
            }
            button.textContent = "Off we go";
            depot.classList.add("lights", "ready", "go");
            setTimeout(() => { location.href = "admin.html"; }, calm.matches ? 0 : 800);
        } catch (problem) {
            showError(problem.known ? problem.message : navigator.onLine === false ? "You are offline. Please check your internet connection."
                : "The server did not answer. Please try again in a minute.");
            button.disabled = false;
            button.textContent = "Sign in";
        } finally {
            clearTimeout(slow);
            depot.classList.remove("wait");
        }
    });
    // Coming back with the browser's Back button: the bus stands at the depot again.
    addEventListener("pageshow", event => { if (event.persisted) location.reload(); });
}
