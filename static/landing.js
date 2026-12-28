const one = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  clamp = (x) => Math.max(0, Math.min(1, x));
const blocks = all(".block"),
  items = all(".editStrip li"),
  bars = all(".wave i"),
  slider = one(".slider"),
  calm = matchMedia("(prefers-reduced-motion:reduce)"),
  run = one(".run");
let manual = false,
  queued = false;
function cut(n) {
  one(".compare").style.setProperty("--cut", n + "%");
  slider.value = n;
}
slider.oninput = () => {
  manual = true;
  cut(slider.value);
};
const header = one("header");
const menuToggle = one(".menuToggle");
function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
}
menuToggle.addEventListener("click", () => {
  menuToggle.setAttribute("aria-expanded", menuToggle.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("click", (event) => {
  if (!menuToggle.contains(event.target)) closeMenu();
});
header.addEventListener("focusout", (event) => {
  if (!header.contains(event.relatedTarget)) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuToggle.focus();
  }
});
matchMedia("(max-width: 960px)").addEventListener("change", closeMenu);

function render() {
  header.classList.toggle("compact", scrollY > 40);
  queued = false;
  const h = innerHeight;
  one(".progress").style.transform =
    "scaleX(" +
    clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - h)) +
    ")";
  run.style.setProperty(
    "--t",
    calm.matches
      ? 0
      : clamp(
          -run.getBoundingClientRect().top /
            Math.max(1, run.offsetHeight - one(".stage").offsetHeight),
        ),
  );
  for (const block of blocks) {
    const r = block.getBoundingClientRect();
    const t = calm.matches ? 0.5 : clamp((h - r.top) / (h + r.height));
    block.style.setProperty("--t", t);
    if (block.id === "lab" && !manual)
      cut(Math.round(100 * clamp((t - 0.18) / 0.64)));
    if (block.classList.contains("voice") && r.top < h && r.bottom > 0)
      bars.forEach((b, i) =>
        b.style.setProperty(
          "--amp",
          0.2 + 0.8 * Math.abs(Math.sin(i * 0.27 + t * 12)),
        ),
      );
  }
  items.forEach((item, i) => {
    const shift =
      item.closest(".editStrip") && innerWidth > 720 ? (i % 4) * 0.06 : 0;
    item.style.setProperty(
      "--reveal",
      calm.matches
        ? 1
        : clamp((0.96 - item.getBoundingClientRect().top / h - shift) / 0.45),
    );
  });
}
function queue() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(render);
  }
}
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
addEventListener("load", queue);
calm.addEventListener("change", queue);
render();
const photos = all(".print,.compare,.endlogo,header img");
for (const photo of photos) {
  photo.classList.add("tiltable");
  const reset = () => photo.classList.remove("tracking");
  photo.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" || calm.matches) return;
      const rect = photo.getBoundingClientRect();
      const x = clamp((event.clientX - rect.left) / rect.width),
        y = clamp((event.clientY - rect.top) / rect.height);
      const horizontal = x * 2 - 1,
        vertical = 1 - y * 2;
      const angle = Math.min(9, Math.hypot(horizontal, vertical) * 8);
      photo.style.setProperty(
        "--tilt",
        angle ? [vertical, horizontal, 0, angle + "deg"].join(" ") : "0deg",
      );
      photo.style.setProperty("--light-x", x * 100 + "%");
      photo.style.setProperty("--light-y", y * 100 + "%");
      photo.classList.add("tracking");
    },
    { passive: true },
  );
  photo.addEventListener("pointerleave", reset);
  photo.addEventListener("pointercancel", reset);
  window.addEventListener("blur", reset);
  calm.addEventListener("change", reset);
}
for (const button of all(".choice")) {
  button.onclick = () => {
    for (const choice of all(".choice")) {
      const selected = choice === button;
      choice.setAttribute("aria-pressed", selected);
      document.getElementById(choice.getAttribute("aria-controls")).hidden =
        !selected;
    }
  };
}
for (const button of all(".faqToggle")) {
  button.onclick = () => {
    const opening = button.getAttribute("aria-expanded") === "false";
    const answer = document.getElementById(
      button.getAttribute("aria-controls"),
    );
    button.setAttribute("aria-expanded", opening);
    answer.inert = !opening;
    answer.classList.toggle("open", opening);
  };
}
