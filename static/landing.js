(() => {
  const list = document.querySelector("ol"),
    items = document.querySelectorAll("aside,li"),
    clamp = (x) => Math.min(1, Math.max(0, x)),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const one = (q) => document.querySelector(q),
    slider = one("input"),
    wave = one(".wave");
  for (let i = 0; i < 100; i++) {
    const bar = document.createElement("i");
    bar.style.height =
      6 + 90 * Math.abs(Math.sin(i * 0.12) * Math.cos(i * 1.72)) + "%";
    wave.append(bar);
  }
  slider.oninput = () =>
    one(".view").style.setProperty("--cut", slider.value + "%");
  function effects(y) {
    one(".orb").style.transform = "rotate(" + y * 0.25 + "deg)";
    let shift = reduce.matches
      ? 0
      : -24 -
        (reduce.matches
          ? 0
          : clamp(
              (innerHeight - one(".rail").getBoundingClientRect().top) /
                (innerHeight + one(".rail").offsetHeight),
            ) * Math.max(520, innerWidth * 0.33));
    one(".rail").style.setProperty("--shift", shift + "px");
    let t = reduce.matches
      ? 1
      : clamp(
          (innerHeight * 0.9 - wave.getBoundingClientRect().top) /
            (innerHeight * 0.64),
        );
    wave.style.setProperty("--head", 100 * t + "%");
    Array.from(wave.children).forEach((el, i) => {
      el.style.opacity = i <= 100 * t ? 1 : 0.25;
      el.style.transform =
        "scaleY(" + (1 + 0.45 * Math.exp(-Math.abs(i - t * 100) / 5)) + ")";
    });
  }
  function draw() {
    let y = reduce.matches ? 0 : scrollY;
    effects(y);
    document.body.style.setProperty("--y", Math.min(y * 0.17, 130) + "px");
    for (let id of ["holes", "frames"])
      document.getElementById(id).style.strokeDashoffset = -y * 0.32;
    let r = list.getBoundingClientRect();
    list.style.setProperty(
      "--p",
      reduce.matches ? 1 : clamp((innerHeight * 0.86 - r.top) / r.height),
    );
    for (let el of items) {
      let t = reduce.matches
        ? 1
        : clamp(
            (innerHeight -
              el.offsetTop +
              scrollY -
              (el.offsetParent === list ? r.top + scrollY : 0)) /
              (innerHeight * 0.21),
          );
      el.style.opacity = 0.15 + 0.85 * t;
      el.style.translate = "0 " + (1 - t) * 32 + "px";
    }
  }
  let pending = false;
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        draw();
      });
    }
  }
  reduce.addEventListener("change", schedule);
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", draw);
  document.fonts.ready.then(draw);
  addEventListener("load", draw);
  draw();
})();
