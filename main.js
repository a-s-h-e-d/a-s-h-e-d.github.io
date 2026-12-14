(() => {
  "use strict";

  document.documentElement.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ───────────── hero terminal typing ───────────── */
  const typed = document.getElementById("typed");
  if (typed && !reduceMotion) {
    // Rebuild the static markup line by line: commands get typed, output appears at once.
    const lines = typed.innerHTML.split("\n");
    const prefix = '<span class="p">$</span> ';
    typed.innerHTML = "";
    let li = 0;
    const nextLine = () => {
      if (li >= lines.length) return;
      const html = lines[li++];
      const row = document.createElement("span");
      typed.appendChild(row);
      if (li < lines.length) typed.appendChild(document.createTextNode("\n"));
      if (!html.startsWith(prefix)) {
        row.innerHTML = html;
        setTimeout(nextLine, 160);
        return;
      }
      const rest = html.slice(prefix.length);
      const cursorAt = rest.indexOf('<span class="cursor">');
      const text = cursorAt >= 0 ? rest.slice(0, cursorAt) : rest;
      let n = 0;
      const tick = () => {
        row.innerHTML = prefix + text.slice(0, n) + '<span class="cursor"></span>';
        if (n++ < text.length) {
          setTimeout(tick, 38 + Math.random() * 60);
        } else {
          if (cursorAt < 0) row.innerHTML = prefix + text;
          setTimeout(nextLine, 380);
        }
      };
      tick();
    };
    setTimeout(nextLine, 450);
  }

  /* ───────────── click GUI: flip a module now and then ───────────── */
  const modules = [...document.querySelectorAll(".gui-panel span:not(.gui-set)")];
  if (modules.length && !reduceMotion) {
    setInterval(() => {
      const m = modules[Math.floor(Math.random() * modules.length)];
      m.classList.toggle("on");
    }, 1400);
  }

  /* ───────────── card spotlight ───────────── */
  for (const card of document.querySelectorAll(".card")) {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  }

  /* ───────────── reveal on scroll ───────────── */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* ───────────── footer year ───────────── */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
