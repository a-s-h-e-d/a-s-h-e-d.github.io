(() => {
  "use strict";

  document.documentElement.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ───────────── dancing bears ───────────── */
  // Four-beat loop. Every frame is the same size so the bears don't jitter.
  const FRAMES = [
    [
      "   .-.___.-.   ",
      "\\ (  o   o  )  ",
      " \\ \\  (Y)  /   ",
      "  \\/`-----'\\__ ",
      "  |  (   )  |  ",
      "(_)\\_______/   ",
      "        (_)    ",
    ],
    [
      "   .-.___.-.   ",
      "  (  o   o  )  ",
      "   \\  (Y)  /   ",
      " __/`-----'\\__ ",
      "  |  (   )  |  ",
      "   \\_______/   ",
      "    (_) (_)    ",
    ],
    [
      "   .-.___.-.   ",
      "  (  o   o  ) /",
      "   \\  (Y)  / / ",
      " __/`-----'\\/  ",
      "  |  (   )  |  ",
      "   \\_______/(_)",
      "    (_)        ",
    ],
    [
      "   .-.___.-.   ",
      "\\ (  o   o  ) /",
      " \\ \\  (Y)  / / ",
      "  \\/`-----'\\/  ",
      "  |  (   )  |  ",
      "   \\_______/   ",
      "    (_) (_)    ",
    ],
  ].map((f) => f.join("\n"));

  const BOUNCE = [0, -6, 0, -11]; // px, per frame
  const COLORS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)", "var(--c6)"];

  const makeBear = (i) => {
    const pre = document.createElement("pre");
    pre.className = "bear";
    pre.setAttribute("aria-hidden", "true");
    pre.style.setProperty("--c", COLORS[i % COLORS.length]);
    pre.dataset.phase = String(i % 2 === 0 ? 0 : 2); // alternate legs down the line
    pre.textContent = FRAMES[Number(pre.dataset.phase)];
    return pre;
  };

  const track = document.getElementById("track");
  const dancers = [];
  if (track) {
    // two identical halves so the parade loops seamlessly (translateX -50%)
    const perHalf = reduceMotion ? 6 : 12;
    const halves = reduceMotion ? 1 : 2;
    for (let h = 0; h < halves; h++) {
      for (let i = 0; i < perHalf; i++) {
        const b = makeBear(i);
        track.appendChild(b);
        dancers.push(b);
      }
    }
  }

  let beat = 0;
  const step = () => {
    beat = (beat + 1) % FRAMES.length;
    for (const b of dancers) {
      const f = (beat + Number(b.dataset.phase)) % FRAMES.length;
      b.textContent = FRAMES[f];
      b.style.transform = `translateY(${BOUNCE[f]}px)`;
    }
    for (const b of strays) {
      const f = (beat + 1) % FRAMES.length;
      b.textContent = FRAMES[f];
    }
  };
  const strays = new Set();
  if (!reduceMotion) setInterval(step, 230);

  /* ───────────── easter egg: type "bear" ───────────── */
  let buffer = "";
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    buffer = (buffer + e.key.toLowerCase()).slice(-4);
    if (buffer !== "bear") return;
    buffer = "";
    const b = makeBear(Math.floor(Math.random() * COLORS.length));
    b.classList.add("stray-bear");
    document.body.appendChild(b);
    strays.add(b);
    b.addEventListener("animationend", () => { strays.delete(b); b.remove(); });
    if (reduceMotion) setTimeout(() => { strays.delete(b); b.remove(); }, 2500);
  });

  /* ───────────── hero terminal typing ───────────── */
  const typed = document.getElementById("typed");
  if (typed && !reduceMotion) {
    // Rebuild the static markup line by line: commands get typed, output appears at once.
    const lines = typed.innerHTML.split("\n");
    typed.innerHTML = "";
    let li = 0;
    const nextLine = () => {
      if (li >= lines.length) return;
      const html = lines[li++];
      const isCmd = html.startsWith('<span class="p">$</span>');
      const row = document.createElement("span");
      typed.appendChild(row);
      if (li < lines.length) typed.appendChild(document.createTextNode("\n"));
      if (!isCmd) {
        row.innerHTML = html;
        setTimeout(nextLine, 160);
        return;
      }
      const prefix = '<span class="p">$</span> ';
      const rest = html.slice(prefix.length);
      const cursorAt = rest.indexOf("<span class=\"cursor\">");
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

  /* ───────────── misc ───────────── */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  console.log(
    "%c" + FRAMES[0] + "\n\n  hey, you opened the console. type \"bear\" on the page.",
    "font-family: monospace; color: #69db7c; font-weight: bold;"
  );
})();
