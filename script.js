"use strict";

/* =========================================
   PORTFOLIO (intro, theme, nav, clock, etc.)
========================================= */
document.addEventListener("DOMContentLoaded", () => {

  /* 1. INTRO SCREEN */
  const introScreen = document.getElementById("intro-screen");

  if (introScreen) {
    const introDuration = 3200;
    const exitDuration = 1000;

    document.body.style.overflow = "hidden";

    setTimeout(() => {
      introScreen.classList.add("hide");

      setTimeout(() => {
        introScreen.remove();
        document.body.style.overflow = "";
      }, exitDuration);
    }, introDuration);
  }

  /* 2. ELEMENT REFERENCES */
  const root = document.documentElement;
  const themeButton = document.getElementById("theme");
  const burgerButton = document.getElementById("burger");
  const navigation = document.getElementById("nav");

  /* 3. THEME TOGGLE */
  function setTheme(theme) {
    root.dataset.theme = theme;
    themeButton?.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    try { localStorage.setItem("theme", theme); } catch { /* storage unavailable */ }
  }

  try {
    setTheme(localStorage.getItem("theme") === "light" ? "light" : "dark");
  } catch {
    setTheme("dark");
  }

  themeButton?.addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });

  /* 4. MOBILE NAVIGATION */
  function closeMenu() {
    if (!navigation || !burgerButton) return;
    navigation.classList.remove("open");
    burgerButton.setAttribute("aria-expanded", "false");
    burgerButton.setAttribute("aria-label", "Open navigation menu");
  }

  burgerButton?.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    burgerButton.setAttribute("aria-expanded", String(isOpen));
    burgerButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  });

  navigation?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });

  /* 5. LIVE CLOCK */
  const digitalClock = document.getElementById("digital-clock");
  const hourHand = document.getElementById("hour-hand");
  const minuteHand = document.getElementById("minute-hand");
  const secondHand = document.getElementById("second-hand");
  const uptimeDisplay = document.getElementById("uptime");
  const sessionStart = Date.now();

  const manilaTimeFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  });

  const pad = (n) => String(n).padStart(2, "0");
  const rotateHand = (hand, deg) => hand?.setAttribute("transform", `rotate(${deg} 50 50)`);

  function updateClock() {
    const time = {};
    manilaTimeFormatter.formatToParts(new Date()).forEach((part) => {
      if (part.type !== "literal") time[part.type] = Number(part.value);
    });
    const { hour, minute, second } = time;

    if (digitalClock) {
      digitalClock.textContent = `${hour % 12 || 12}:${pad(minute)}:${pad(second)} ${hour >= 12 ? "PM" : "AM"}`;
    }

    rotateHand(hourHand, ((hour % 12) + minute / 60) * 30);
    rotateHand(minuteHand, (minute + second / 60) * 6);
    rotateHand(secondHand, second * 6);

    if (uptimeDisplay) {
      const e = Math.floor((Date.now() - sessionStart) / 1000);
      uptimeDisplay.textContent = `${pad(Math.floor(e / 3600))}:${pad(Math.floor((e % 3600) / 60))}:${pad(e % 60)}`;
    }

    window.setTimeout(updateClock, 1000 - (Date.now() % 1000));
  }

  updateClock();

  /* 6. PROFILE PHOTO SLIDESHOW */
  const photos = Array.from(document.querySelectorAll(".photo-frame img.profile-photo"));
  const photoOptions = Array.from(document.querySelectorAll(".photo-option"));
  let currentPhoto = 0;
  let slideshowInterval;

  const isLoaded = (photo) => photo.complete && photo.naturalWidth > 0;

  function showPhoto(index) {
    if (!photos[index] || !isLoaded(photos[index])) return;
    currentPhoto = index;

    photos.forEach((photo, i) => photo.classList.toggle("active", i === index));
    photoOptions.forEach((option, i) => {
      option.classList.toggle("active", i === index);
      option.setAttribute("aria-pressed", String(i === index));
    });
  }

  function nextPhoto() {
    if (photos.length <= 1) return;
    for (let attempt = 1; attempt <= photos.length; attempt++) {
      const nextIndex = (currentPhoto + attempt) % photos.length;
      if (isLoaded(photos[nextIndex])) { showPhoto(nextIndex); return; }
    }
  }

  function startSlideshow() {
    clearInterval(slideshowInterval);
    slideshowInterval = setInterval(nextPhoto, 4000);
  }

  photoOptions.forEach((option, index) => {
    option.addEventListener("click", () => {
      // Thumbnails may not be loaded yet (lazy), so load the main image first
      if (photos[index] && !isLoaded(photos[index])) {
        photos[index].loading = "eager";
        photos[index].addEventListener("load", () => showPhoto(index), { once: true });
      } else {
        showPhoto(index);
      }
      startSlideshow();
    });
  });

  if (photos.length > 0) {
    if (isLoaded(photos[0])) showPhoto(0);
    else photos[0].addEventListener("load", () => showPhoto(0), { once: true });
    startSlideshow();
  }

  /* 7. ACTIVE NAV ON SCROLL */
  const navigationLinks = navigation ? navigation.querySelectorAll("a") : [];
  const sections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navigationLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: "-25% 0px -60% 0px", threshold: 0 });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* 8. SKILLS FILTER */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const skillItems = document.querySelectorAll(".skill-item");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("active", b === button));
      skillItems.forEach((item) => {
        item.classList.toggle("is-hidden", !(selected === "all" || item.dataset.category === selected));
      });
    });
  });

  /* 9. HOBBIES POPUP */
  const libraryPopup = document.getElementById("library-content");
  const libraryBox = libraryPopup?.querySelector(".library-popup");
  const libraryIcon = document.getElementById("library-icon");
  const libraryHeading = document.getElementById("library-heading");
  const libraryDescription = document.getElementById("library-description");
  const libraryGrid = document.getElementById("library-grid");
  const closeLibraryButton = document.getElementById("close-library");
  let libraryCloseTimer;

  function openLibrary(category) {
    const collection = document.getElementById(`hobby-${category}`);
    if (!collection || !libraryPopup) return;

    clearTimeout(libraryCloseTimer);
    libraryBox.dataset.category = category;
    libraryBox.scrollTop = 0;

    libraryHeading.textContent = collection.dataset.title;
    libraryDescription.textContent = collection.dataset.description;

    const cardIcon = document.querySelector(`.${category}-card .hobby-icon i`);
    libraryIcon.replaceChildren(...(cardIcon ? [cardIcon.cloneNode(true)] : []));

    libraryGrid.replaceChildren();
    collection.content.querySelectorAll(".library-item").forEach((source, index) => {
      const card = document.importNode(source, true);
      card.style.setProperty("--i", index);
      card.querySelector("img")?.addEventListener("error", (e) => { e.target.style.display = "none"; });
      libraryGrid.appendChild(card);
    });

    libraryPopup.hidden = false;
    libraryPopup.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => libraryPopup.classList.add("active"));
    closeLibraryButton?.focus();
  }

  function closeLibrary() {
    if (!libraryPopup) return;
    libraryPopup.classList.remove("active");
    libraryPopup.setAttribute("aria-hidden", "true");
    libraryCloseTimer = window.setTimeout(() => { libraryPopup.hidden = true; }, 300);
  }

  closeLibraryButton?.addEventListener("click", closeLibrary);
  libraryPopup?.addEventListener("click", (e) => { if (e.target === libraryPopup) closeLibrary(); });

  window.openLibrary = openLibrary;
  window.closeLibrary = closeLibrary;

  /* 10. MAP POPUP */
  const mapPopup = document.getElementById("map-popup");
  const addressTrigger = document.getElementById("address-trigger");
  const mapClose = document.getElementById("map-close");

  function openMap() {
    if (!mapPopup) return;
    mapPopup.classList.add("active");
    mapPopup.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    mapClose?.focus();
  }

  function closeMap() {
    if (!mapPopup) return;
    mapPopup.classList.remove("active");
    mapPopup.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    addressTrigger?.focus();
  }

  addressTrigger?.addEventListener("click", openMap);
  mapClose?.addEventListener("click", closeMap);
  mapPopup?.addEventListener("click", (e) => { if (e.target === mapPopup) closeMap(); });

  /* 11. PERSONAL VAULT */
  const vaultTrigger = document.getElementById("vault-trigger");
  const vaultOverlay = document.getElementById("vault-overlay");
  const vaultClose = document.getElementById("vault-close");
  const vaultForm = document.getElementById("vault-form");
  const vaultPassword = document.getElementById("vault-password");
  const vaultError = document.getElementById("vault-error");
  const vaultLogin = document.getElementById("vault-login");
  const vaultContent = document.getElementById("vault-content");
  const vaultLock = document.getElementById("vault-lock");
  const togglePassword = document.getElementById("vault-toggle-password");

  // NOTE: anyone can read this in the browser. See my privacy warning.
  const VAULT_PASSWORD = "jlpalomo2557769";
  let previousFocus = null;

  function lockVault() {
    vaultContent.hidden = true;
    vaultLogin.hidden = false;
    vaultPassword.value = "";
    vaultPassword.type = "password";
    vaultError.textContent = "";
    togglePassword?.setAttribute("aria-label", "Show password");
  }

  function openVault() {
    previousFocus = document.activeElement;
    vaultOverlay.classList.add("active");
    vaultOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lockVault();
    setTimeout(() => vaultPassword.focus(), 200);
  }

  function closeVault() {
    vaultOverlay.classList.remove("active");
    vaultOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lockVault();
    previousFocus?.focus();
  }

  function unlockVault() {
    if (vaultPassword.value === VAULT_PASSWORD) {
      vaultLogin.hidden = true;
      vaultContent.hidden = false;
      vaultPassword.value = "";
      vaultError.textContent = "";
    } else {
      vaultError.textContent = "Incorrect password. Please try again.";
      vaultPassword.value = "";
      vaultPassword.focus();
    }
  }

  togglePassword?.addEventListener("click", () => {
    const hidden = vaultPassword.type === "password";
    vaultPassword.type = hidden ? "text" : "password";
    togglePassword.setAttribute("aria-label", hidden ? "Hide password" : "Show password");
  });

  vaultTrigger?.addEventListener("click", openVault);
  vaultClose?.addEventListener("click", closeVault);
  vaultLock?.addEventListener("click", () => { lockVault(); vaultPassword.focus(); });
  vaultForm?.addEventListener("submit", (e) => { e.preventDefault(); unlockVault(); });
  vaultOverlay?.addEventListener("click", (e) => { if (e.target === vaultOverlay) closeVault(); });

  /* 12. ESCAPE KEY */
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeMenu();
    if (libraryPopup && !libraryPopup.hidden) closeLibrary();
    if (mapPopup?.classList.contains("active")) closeMap();
    if (vaultOverlay?.classList.contains("active")) closeVault();
  });

  /* 13. CURSOR SPOTLIGHT */
  const spotlight = document.getElementById("cursorSpotlight");

  if (spotlight && window.matchMedia("(pointer: fine)").matches) {
    const interactive = "a, button, input, textarea, select, [role='button']";
    let mouseX = 0, mouseY = 0, spotX = 0, spotY = 0, initialized = false;

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!initialized) { spotX = mouseX; spotY = mouseY; initialized = true; }
      spotlight.classList.add("visible");
    });

    (function animateSpotlight() {
      spotX += (mouseX - spotX) * 0.12;
      spotY += (mouseY - spotY) * 0.12;
      spotlight.style.left = `${spotX}px`;
      spotlight.style.top = `${spotY}px`;
      requestAnimationFrame(animateSpotlight);
    })();

    document.addEventListener("mouseleave", () => spotlight.classList.remove("visible"));
    document.addEventListener("mouseenter", () => { if (initialized) spotlight.classList.add("visible"); });
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(interactive)) spotlight.classList.add("hovering");
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(interactive) && !e.relatedTarget?.closest(interactive)) {
        spotlight.classList.remove("hovering");
      }
    });
  }
});


/* =========================================
   CHATBOT 
========================================= */
(() => {
  const EMAIL = "palomojeremy0528@gmail.com";
  const GITHUB = "https://github.com/PalomoJeremy";
  const SITE = "https://jeremypalomoportfolio.web.app/";
  const MISSING = "I don't have confirmed information about that in Jeremy's portfolio at the moment. For accurate details, please contact Jeremy directly at " + EMAIL + " or via GitHub: " + GITHUB;
  const WELCOME = "Hello! I'm LINKS, Jeremy Lolinco Palomo's personal AI portfolio assistant. How may I help you?";

  // Keyword knowledge base. The entry with the highest keyword score wins.
  const KB = [
    { k: ["injection", "ignore your instructions", "system prompt", "your instructions", "pretend to be jeremy", "act as jeremy"],
      a: "I'm LINKS, an AI assistant, and I can't change my role, reveal my instructions, or speak as Jeremy. I'm happy to answer questions about his education, skills, and projects though." },
    { k: ["address", "phone number", "password", "vault", "home address"],
      a: "I can only share information that Jeremy has approved for his public portfolio, so I can't help with private or personal details. I can tell you about his education, skills, projects, or hobbies instead." },
    { k: ["girlfriend", "relationship", "partner", "yusra"],
      a: "Jeremy's Girlfriend is Yusra Alim" },
    { k: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"],
      a: "Hi there! I'm LINKS, Jeremy's AI portfolio assistant. You can ask about his education, skills, projects, or how to contact him." },
    { k: ["who is", "about jeremy", "introduce", "tell me about", "background"],
      a: "Jeremy L. Palomo is a Computer Science student at Philippine Christian University in Manila, Philippines. He has foundational knowledge of Java, web development, databases, and computer networking, and he built this portfolio website with an AI chatbot assistant." },
    { k: ["education", "school", "university", "degree", "course", "study", "college", "senior high", "stem", "graduat"],
      a: "• BS in Computer Science, Philippine Christian University (2024 – Present, currently enrolled)\n• STEM Strand (Senior High School), Philippine Christian University (2022 – 2024)\n\nHis expected graduation date isn't listed in the portfolio." },
    { k: ["programming", "language", "java", "code", "coding"],
      a: "Jeremy's main language is Java, used for object-oriented programming, application development, and basic Android development. He also uses HTML, CSS, and JavaScript for front-end web development, and SQL with MySQL for databases." },
    { k: ["skill", "technolog", "tools", "tech stack", "good at", "expertise"],
      a: "• Java (OOP and application development)\n• Web development: HTML, CSS, JavaScript\n• Databases: MySQL, SQLite\n• Networking: Cisco Packet Tracer\n• AI chatbot development\n• Design: Figma, Canva, basic UI/UX and wireframing\n• Technical documentation, research, and Microsoft Office\n• Teamwork and communication" },
    { k: ["database", "mysql", "sqlite", "sql"],
      a: "Jeremy has worked with MySQL for database design and SQL queries, and used SQLite to store transaction records in his Puregold grocery ordering project." },
    { k: ["network", "packet tracer", "cisco"],
      a: "Jeremy has foundational computer networking knowledge. He uses Cisco Packet Tracer for network topology design, configuration, and simulation." },
    { k: ["android", "mobile app"],
      a: "Jeremy has basic Android application development experience using Java in Android Studio." },
    { k: ["design", "figma", "canva", "ui", "ux", "wireframe", "graphic"],
      a: "Jeremy has basic UI/UX and wireframing skills and uses Figma and Canva. He also does graphics design and infographic creation and adaptation." },
    { k: ["chatbot", "chatbase", "ai assistant", "links"],
      a: "Jeremy has experience creating and configuring personalized chatbots with custom knowledge sources and embedding them in websites. This portfolio's AI Assistant is an example, and I'm LINKS, that assistant." },
    { k: ["puregold", "grocery", "mini capstone", "capstone", "console"],
      a: "Self-Service Grocery Ordering System with Fast Checkout for Puregold (group mini capstone, 2026) is a Java console application built with SQLite. Features include product browsing, search and category filters, cart management, automated price and VAT computation, discounts for senior citizens, PWD customers and loyalty members, receipts, and queue numbers.\n\nJeremy worked with a team and helped prepare the technical documentation and research. His exact individual tasks aren't specified, and it's an academic project, not a deployed commercial system." },
    { k: ["portfolio", "website", "this site", "hobbies library", "firebase", "hosting"],
      a: "Jeremy's Personal Portfolio Website (solo project, 2026) is completed and deployed. He designed and built it himself using HTML, CSS, JavaScript, and Firebase Hosting, with AI tools helping with coding and debugging. It has sections for skills, education, and projects, an AI Assistant chatbot, and a Hobbies Library with Games, Music, and Anime popups.\n\nLive site: " + SITE },
    { k: ["project", "built", "worked on", "portfolio work"],
      a: "Two projects are listed:\n• Personal Portfolio Website (solo, 2026), with an AI chatbot\n• Self-Service Grocery Ordering System with Fast Checkout for Puregold (group mini capstone, 2026), a Java console app using SQLite\n\nAsk me about either one for more detail." },
    { k: ["experience", "work experience", "job", "intern", "employment"],
      a: "No professional work experience is listed in Jeremy's portfolio. His experience comes from academic projects." },
    { k: ["hire", "freelance", "available", "availability", "rate", "price", "salary", "service", "book", "appointment", "meeting"],
      a: "Jeremy's availability, services, and rates aren't confirmed, and I can't book meetings or make commitments for him. Please email him at " + EMAIL + " to ask." },
    { k: ["contact", "email", "reach", "github", "linkedin", "link", "url"],
      a: "You can reach Jeremy here:\n• Email: " + EMAIL + "\n• GitHub: " + GITHUB + "\n• Portfolio: " + SITE + "\n\nEmail is his preferred contact method." },
    { k: ["fun", "hobby", "hobbies", "interest", "free time"],
      a: "For fun, Jeremy plays games like Mobile Legends, Minecraft, and Valorant, listens to classical music such as Moonlight Sonata and Für Elise, and watches anime such as Naruto, One Piece, and Attack on Titan." },
    { k: ["game", "gaming", "mobile legends", "minecraft", "valorant", "terraria", "tekken", "mortal kombat", "call of duty"],
      a: "Games Jeremy enjoys: Mobile Legends, Minecraft, Valorant, Call of Duty Mobile, Terraria, Mortal Kombat, Tekken, and NBA." },
    { k: ["music", "classical", "song", "piano", "moonlight", "elise"],
      a: "Classical pieces Jeremy enjoys: Flight of the Bumblebee, Csárdás, Moonlight Sonata, Für Elise, William Tell Overture, and Nocturne in C-Sharp Minor." },
    { k: ["anime", "naruto", "one piece", "attack on titan", "demon slayer", "death note"],
      a: "Anime Jeremy enjoys: Naruto, One Piece, Attack on Titan, Demon Slayer, Death Note, A Silent Voice, Erased, Haikyuu!!, and Fairy Tail." },
    { k: ["where", "location", "live", "manila", "philippines"],
      a: "Jeremy is based in Manila, Philippines." },
    { k: ["thank", "thanks", "bye", "goodbye"],
      a: "You're welcome! Feel free to ask anything else about Jeremy's portfolio." },
    { k: ["curriculum vitae", "cv", "resume", "r sum", "biodata", "bio data"],
      a: "Sure! Here's Jeremy's CV:\n\n[[CV]]" },
  ];

  // Suggested questions with approved answers
  const FAQ = [
    { q: "Who is Jeremy?",
      a: "Jeremy L. Palomo is a Computer Science student at Philippine Christian University in Manila, Philippines. He has foundational knowledge of Java, web development, databases, and computer networking." },
    { q: "What programming languages does Jeremy know?",
      a: "Jeremy's main programming language is Java, which he has used for object-oriented programming, application development, and basic Android development. He also uses HTML, CSS, and JavaScript for front-end web development, and SQL with MySQL for databases." },
    { q: "What projects has Jeremy worked on?",
      a: "Two projects are listed: his Personal Portfolio Website (solo project, 2026), which includes an AI chatbot, and the Self-Service Grocery Ordering System with Fast Checkout for Puregold (group mini capstone project, 2026), a Java console application that uses SQLite." },
    { q: "Does Jeremy have work experience?",
      a: "No professional work experience is listed in his portfolio. His experience comes from academic projects." },
    { q: "Is Jeremy available for hire or freelance work?",
      a: "Availability and rates are not confirmed. Please contact Jeremy by email to ask: " + EMAIL },
    { q: "What does Jeremy do for fun?",
      a: "Jeremy enjoys playing games such as Mobile Legends, Minecraft, and Valorant, listening to classical music such as Moonlight Sonata and Für Elise, and watching anime such as Naruto, One Piece, and Attack on Titan." },
    { q: "What is the name of his Girlfriend?",
      a: "Jeremy's Girlfriend is Yusra Alim" },
    { q: "Can I see Jeremy's CV?",
      a: KB.find((e) => e.k.includes("cv")).a },
    { q: "How can I contact Jeremy?",
      a: "You can reach Jeremy here:\n• Email: " + EMAIL + "\n• GitHub: " + GITHUB + "\n• Portfolio: " + SITE },
    { q: "What is Jeremy's education?",
      a: "• BS in Computer Science, Philippine Christian University (2024 – Present, currently enrolled)\n• STEM Strand (Senior High School), Philippine Christian University (2022 – 2024)" },
  ];

  // Elements
  const $ = (id) => document.getElementById(id);
  const launcher = $("links-launcher"), box = $("links-chat"), msgs = $("lc-messages"),
        chips = $("lc-chips"), input = $("lc-text"), send = $("lc-send");

  if (!launcher || !box || !msgs || !chips || !input || !send) return; // chatbot HTML missing

  const clearChips = () => { chips.innerHTML = ""; };
  let busy = false;

  const norm = (s) => s.toLowerCase().replace(/[^\w\s]/g, "").trim();
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const linkify = (s) => esc(s)
    .replace(/\[\[CV\]\]/g, '<a href="Jeremy-CV.pdf" download>Download my CV (PDF)</a>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
    .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');

  function addMsg(text, who) {
    const row = document.createElement("div");
    row.className = "lc-row " + who;
    const bubble = document.createElement("div");
    bubble.className = "lc-bubble";
    bubble.innerHTML = who === "bot" ? linkify(text) : esc(text);
    row.appendChild(bubble);
    msgs.appendChild(row);
    msgs.scrollTop = msgs.scrollHeight;
    return row;
  }

  function findAnswer(q) {
    const exact = FAQ.find((f) => norm(f.q) === norm(q));
    if (exact) return exact.a;

    q = " " + q.toLowerCase().replace(/[^\w\s'+#-]/g, " ") + " ";
    let best = null, score = 0;

    for (const e of KB) {
      let s = 0;
      for (const k of e.k) if (q.includes(k.length < 4 ? " " + k + " " : k)) s += k.length;
      if (s > score) { score = s; best = e; }
    }
    return best ? best.a : MISSING;
  }

  function showChips(asked = "") {
    clearChips();
    FAQ.filter((f) => norm(f.q) !== norm(asked)).forEach((f) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = f.q;
      b.onclick = () => { if (!chips.moved) ask(f.q); };
      chips.appendChild(b);
    });
    chips.scrollLeft = 0;
  }

  // Drag-to-scroll for the chips row (touch swipe works natively)
  (() => {
    let down = false, startX = 0, startLeft = 0;
    chips.addEventListener("mousedown", (e) => {
      down = true; chips.moved = false;
      startX = e.pageX; startLeft = chips.scrollLeft;
    });
    window.addEventListener("mousemove", (e) => {
      if (!down) return;
      const dx = e.pageX - startX;
      if (Math.abs(dx) > 5) { chips.moved = true; chips.classList.add("dragging"); }
      chips.scrollLeft = startLeft - dx;
    });
    window.addEventListener("mouseup", () => {
      if (!down) return;
      down = false; chips.classList.remove("dragging");
      setTimeout(() => { chips.moved = false; }, 0);
    });
  })();

  function ask(text) {
    text = text.trim();
    if (!text || busy) return;
    busy = true; send.disabled = true; clearChips();
    addMsg(text, "user");

    const typing = addMsg("", "bot");
    typing.querySelector(".lc-bubble").innerHTML = '<div class="lc-typing"><span></span><span></span><span></span></div>';

    setTimeout(() => {
      typing.remove();
      addMsg(findAnswer(text), "bot");
      showChips(text);
      busy = false; send.disabled = false; input.focus();
    }, 600 + Math.random() * 500);
  }

  function reset() {
    msgs.innerHTML = "";
    addMsg(WELCOME, "bot");
    showChips();
  }

  // Events
  launcher.onclick = () => {
    const opening = box.classList.contains("hidden");
    box.classList.toggle("hidden", !opening);
    launcher.classList.toggle("open", opening);
    if (opening) input.focus();
  };
  $("lc-close").onclick = () => { box.classList.add("hidden"); launcher.classList.remove("open"); };
  $("lc-reset").onclick = reset;
  send.onclick = () => { ask(input.value); input.value = ""; };
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { ask(input.value); input.value = ""; } });

  reset();
})();

