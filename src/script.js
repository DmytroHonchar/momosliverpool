document.addEventListener("DOMContentLoaded", function () {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const menuPhotos = document.querySelectorAll(".menu-photo, [data-reveal]");
    const revealPhoto = (photo) => {
        const img = photo.querySelector("img");
        const ready = img && img.decode ? img.decode().catch(() => {}) : Promise.resolve();
        // Start only after the image is decoded, on a fresh frame, so the
        // fade never competes with image decoding on phones.
        ready.then(() => requestAnimationFrame(() => {
            photo.classList.add("is-in-view");
            const settle = (event) => {
                if (event.target !== photo || event.propertyName !== "translate") return;
                photo.classList.add("is-settled");
                photo.removeEventListener("transitionend", settle);
            };
            photo.addEventListener("transitionend", settle);
        }));
    };

    if (!reduceMotion && menuPhotos.length && "IntersectionObserver" in window) {
        const photoObserver = new IntersectionObserver((entries) => {
            entries.forEach(({ target, isIntersecting }) => {
                if (!isIntersecting) return;
                photoObserver.unobserve(target);
                revealPhoto(target);
            });
        }, { threshold: 0.15 });
        menuPhotos.forEach((photo) => photoObserver.observe(photo));
    } else {
        menuPhotos.forEach((photo) => photo.classList.add("is-in-view", "is-settled"));
    }

    // Navigation Overlay Functionality
    const menuIcon = document.querySelector(".menu-icon");
    const closeButton = document.querySelector(".close-btn");
    const overlay = document.querySelector(".nav-overlay");
    const body = document.querySelector("body");
    const modalNav = overlay?.getAttribute("aria-modal") === "true";
    const pageRegions = modalNav
        ? body.querySelectorAll(":scope > .skip, :scope > header, :scope > main, :scope > footer")
        : [];

    function setModalNavOpen(open) {
        if (!modalNav) return;
        overlay.inert = !open;
        pageRegions.forEach((region) => { region.inert = open; });
    }

    function isOpen() {
        return overlay.classList.contains("active");
    }

    function openNav() {
        overlay.classList.remove("inactive");
        overlay.classList.add("active");
        body.classList.add("no-scroll");
        menuIcon.setAttribute("aria-expanded", "true");
        setModalNavOpen(true);
        closeButton.focus();
    }

    function closeNav() {
        overlay.classList.remove("active");
        body.classList.remove("no-scroll");
        menuIcon.setAttribute("aria-expanded", "false");
        if (reduceMotion) {
            overlay.classList.remove("inactive");
        } else {
            overlay.classList.add("inactive");
        }
        setModalNavOpen(false);
        menuIcon.focus();
    }

    if (menuIcon && closeButton && overlay) {
        menuIcon.addEventListener("click", () => (isOpen() ? closeNav() : openNav()));
        closeButton.addEventListener("click", closeNav);

        // Close with the Escape key
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && isOpen()) closeNav();
        });

        // Hide the overlay fully after it slides out, so its links cannot take focus
        overlay.addEventListener("animationend", () => {
            if (overlay.classList.contains("inactive")) overlay.classList.remove("inactive");
        });

        if (modalNav) {
            const links = overlay.querySelectorAll("nav a[href]");
            const lastLink = links[links.length - 1];
            overlay.addEventListener("keydown", (event) => {
                if (event.key !== "Tab") return;
                if (event.shiftKey && event.target === closeButton) {
                    event.preventDefault();
                    lastLink.focus();
                } else if (!event.shiftKey && event.target === lastLink) {
                    event.preventDefault();
                    closeButton.focus();
                }
            });
        }
    }

    // Today's hours and open status in Liverpool time (homepage and contact).
    const todayHours = document.querySelector("[data-today-hours]");
    const statusEl = document.querySelector("[data-open-status]");
    if (todayHours && statusEl) {
        // Opening hours in minutes after midnight, Sunday = 0
        const opens = 13 * 60;
        const closes = [21 * 60, 21 * 60 + 30, 22 * 60, 22 * 60, 22 * 60, 22 * 60, 22 * 60];
        const parts = new Intl.DateTimeFormat("en-GB", {
            weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/London",
        }).formatToParts(new Date());
        const part = (type) => parts.find((p) => p.type === type).value;
        const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(part("weekday"));
        const now = Number(part("hour")) * 60 + Number(part("minute"));
        const fmt = (mins) => {
            const h = Math.floor(mins / 60) % 12 || 12;
            const m = mins % 60;
            return `${h}${m ? ":" + String(m).padStart(2, "0") : ""} ${mins >= 720 ? "pm" : "am"}`;
        };

        if (day !== -1) {
            document.querySelectorAll("[data-days]").forEach((row) => {
                row.classList.toggle("is-today", row.dataset.days.split(",").includes(String(day)));
            });
            todayHours.textContent = `Today ${fmt(opens).replace(" pm", "")}–${fmt(closes[day])}`;
            statusEl.hidden = false;
            if (now >= opens && now < closes[day]) {
                statusEl.textContent = "Open now";
                statusEl.classList.add("is-open");
            } else if (now < opens) {
                statusEl.textContent = "Closed now";
            } else {
                statusEl.textContent = `Closed now · opens ${fmt(opens)} tomorrow`;
            }
        }
    }

    // Homepage dish picker: the chosen dish inverts and its photo, name and price swap in
    const tabs = Array.from(document.querySelectorAll(".picker-list [role='tab']"));
    if (tabs.length) {
        const img = document.querySelector("[data-dish-img]");
        const stamp = document.querySelector(".picker-stage .price-stamp");
        const mobilePicker = window.matchMedia("(max-width: 600px)");
        const fields = {
            deva: document.querySelector("[data-dish-deva]"),
            short: document.querySelector("[data-dish-short]"),
            price: document.querySelector("[data-dish-price]"),
            line: document.querySelector("[data-dish-line]"),
        };

        const select = (tab, moveFocus) => {
            tabs.forEach((t) => {
                const on = t === tab;
                t.setAttribute("aria-selected", String(on));
                t.tabIndex = on ? 0 : -1;
            });
            if (moveFocus) tab.focus();

            img.src = tab.dataset.img;
            img.alt = tab.dataset.alt;
            // A longer price (£7.50) gets a larger stamp so it stays inside the circle
            stamp?.classList.toggle("is-long", (tab.dataset.price || "").length > 3);
            Object.keys(fields).forEach((key) => {
                if (fields[key]) fields[key].textContent = tab.dataset[key];
            });

            if (!reduceMotion && !mobilePicker.matches && img.animate) {
                img.animate(
                    [{ transform: "translateY(-14px) rotate(-2deg) scale(1.04)", opacity: 0.2 }, { transform: "none", opacity: 1 }],
                    { duration: 450, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
                );
            }

        };

        tabs.forEach((tab, i) => {
            tab.addEventListener("click", () => select(tab, false));
            tab.addEventListener("keydown", (event) => {
                const keys = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
                if (!(event.key in keys)) return;
                event.preventDefault();
                const next = tabs[(keys[event.key] + tabs.length) % tabs.length];
                select(next, true);
            });
        });

        // Warm the cache so swaps are instant
        window.addEventListener("load", () => {
            tabs.forEach((t) => { const pre = new Image(); pre.src = t.dataset.img; });
        });
    }

    // Scroll Effect for Hero Background
    const heroBackground = document.querySelector(".hero-background");
    window.addEventListener("scroll", function () {
        const scrollPosition = window.scrollY;

        if (heroBackground && !reduceMotion) {
            const maxParallax = 80; // Vertical parallax distance
            const verticalParallax = Math.min(scrollPosition * 0.1, maxParallax);
            const scaleAmount = 1.1 - scrollPosition * 0.0001; // Subtle zoom-out
            const brightness = 1 + Math.min(scrollPosition * 0.0005, 0.1); // Slight increase in brightness
            const contrast = 1 + Math.min(scrollPosition * 0.0003, 0.05); // Slight increase in contrast
    
            requestAnimationFrame(() => {
                heroBackground.style.transform = `scale(${scaleAmount}) translateY(${verticalParallax}px)`;
                heroBackground.style.filter = `brightness(${brightness}) contrast(${contrast})`;
            });
        }
    });

    // Contact form: check fields, show sending / sent / error states
    const form = document.querySelector(".contact-form");
    if (form) {
        const status = document.getElementById("message-status");
        const button = form.querySelector('button[type="submit"]');
        const buttonText = button.textContent;
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        const setStatus = (text, state) => {
            status.textContent = text;
            status.className = `form-status${state ? " is-" + state : ""}`;
        };

        const showFieldError = (field, text) => {
            const id = `${field.id}-error`;
            let note = document.getElementById(id);
            if (text) {
                if (!note) {
                    note = document.createElement("p");
                    note.id = id;
                    note.className = "field-error";
                    field.insertAdjacentElement("afterend", note);
                }
                note.textContent = text;
                field.setAttribute("aria-invalid", "true");
                field.setAttribute("aria-describedby", id);
            } else {
                note?.remove();
                field.removeAttribute("aria-invalid");
                field.removeAttribute("aria-describedby");
            }
        };

        const checkField = (field) => {
            const value = field.value.trim();
            if (!value) {
                showFieldError(field, `Please enter your ${field.name}.`);
                return false;
            }
            if (field.type === "email" && !emailPattern.test(value)) {
                showFieldError(field, "Please enter an email address like name@example.com.");
                return false;
            }
            showFieldError(field, "");
            return true;
        };

        const fields = ["name", "email", "message"].map((name) => form.elements[name]);
        fields.forEach((field) => {
            field.addEventListener("blur", () => {
                if (field.hasAttribute("aria-invalid")) checkField(field);
            });
            field.addEventListener("input", () => {
                if (field.hasAttribute("aria-invalid")) checkField(field);
            });
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const invalid = fields.filter((field) => !checkField(field));
            if (invalid.length) {
                setStatus("", "");
                invalid[0].focus();
                return;
            }

            const formData = new FormData(form);
            button.disabled = true;
            button.textContent = "Sending…";
            setStatus("Sending your message…", "sending");

            try {
                const response = await fetch("/contact", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: formData.get("name"),
                        email: formData.get("email"),
                        message: formData.get("message"),
                        phone: formData.get("phone"),
                    }),
                });
                const isJson = (response.headers.get("content-type") || "").includes("application/json");
                const result = isJson ? await response.json() : { success: false, message: await response.text() };

                if (response.ok && result.success) {
                    setStatus("Thank you. Your message is sent, and we will reply by email.", "success");
                    form.reset();
                } else if (response.status === 429) {
                    setStatus("Too many messages from this connection. Please try again in 15 minutes, or call us.", "error");
                } else {
                    setStatus(`${result.message || "Your message did not send"}. Please try again, or call us on 07453 955 483.`.replace("..", "."), "error");
                }
            } catch (error) {
                setStatus("Your message did not send because the connection failed. Please try again, or call us on 07453 955 483.", "error");
            } finally {
                button.disabled = false;
                button.textContent = buttonText;
            }
        });
    }
});
