(() => {
  const one = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)],
    clamp = (x) => Math.max(0, Math.min(1, x));
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  const header = one("header");
  const menuToggle = one(".menuToggle");
  function closeMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
  }
  menuToggle.addEventListener("click", () => {
    menuToggle.setAttribute(
      "aria-expanded",
      menuToggle.getAttribute("aria-expanded") !== "true",
    );
  });
  document.addEventListener("click", (event) => {
    if (!menuToggle.contains(event.target)) closeMenu();
  });
  header.addEventListener("focusout", (event) => {
    if (!header.contains(event.relatedTarget)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      menuToggle.getAttribute("aria-expanded") === "true"
    ) {
      closeMenu();
      menuToggle.focus();
    }
  });
  matchMedia("(max-width: 960px)").addEventListener("change", closeMenu);

  function updateHeader() {
    const h = innerHeight;
    header.classList.toggle("compact", scrollY > 40);
    one(".progress").style.transform =
      "scaleX(" +
      clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - h)) +
      ")";
  }
  addEventListener("scroll", updateHeader, { passive: true });
  addEventListener("resize", updateHeader);
  addEventListener("load", updateHeader);
  updateHeader();

  const photos = all(".print,.compare,.endlogo,header img,article figure");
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
})();
