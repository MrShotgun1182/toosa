// Native scrolling keeps touch, keyboard, anchor links and history available.
const panels = [...document.querySelectorAll('main > section, footer')];
const names = ['آغاز', 'خدمات', 'مراحل کار', 'راهکارها', 'پرسش‌ها', 'ارتباط'];
document.querySelectorAll('a[href="#top"]').forEach(link => link.href = '#intro');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const bar = document.createElement('div');
bar.className = 'timeline';
bar.setAttribute('role', 'navigation');
bar.setAttribute('aria-label', 'صحنه‌ها');
const stops = panels.map((panel, index) => {
  const stop = document.createElement('div');
  stop.className = 'stop';
  const key = panel.id || (index ? 'contact' : 'intro');
  panel.classList.add('panel', 'panel-' + key);
  panel.removeAttribute('id');
  stop.id = key;
  panel.before(stop);
  stop.append(panel);
  const link = document.createElement('a');
  link.href = '#' + stop.id;
  link.setAttribute('aria-label', names[index]);
  link.title = names[index];
  bar.append(link);
  return stop;
});
const caption = document.createElement('span');
caption.setAttribute('aria-live', 'polite');
bar.prepend(caption);
const next = document.createElement('a');
bar.append(next);
document.body.append(bar);
document.documentElement.classList.add('cinema');
let current = -1;
let draw;
function update() {
  const progress = Math.max(0, scrollY / stops[0].offsetHeight);
  const active = Math.min(stops.length - 1, Math.round(progress));
  if (active !== current) {
    current = active;
    panels.forEach((panel, i) => {
      panel.inert = i !== active;
      const link = bar.children[i+1];
      if (i === active) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    caption.textContent = (active+1).toLocaleString('fa') + ' / ' + panels.length.toLocaleString('fa') + '  ·  ' + names[active];
    next.href = '#' + stops[(active+1) % stops.length].id;
    next.textContent = active === stops.length-1 ? 'آغاز ↑' : 'بعدی ↓';
  }
  draw?.(panels[active].querySelector('.prop'), progress);
}
addEventListener('scroll', update, {passive:true});
addEventListener('resize', update);
const target = document.getElementById(location.hash.slice(1));
if (target) target.scrollIntoView();
update();
// Paint the lightweight artwork before loading the renderer.
function loadStage() {
  if (reduced.matches || navigator.connection?.saveData) return;
  const canvas = document.createElement('canvas');
  if (!canvas.getContext('webgl2', {alpha:true, antialias:true})) return;
  import('./props.js').then(module => {
    draw = module.createStage(canvas);
    update();
  }).catch(error => console.warn('3D unavailable', error));
}
requestAnimationFrame(() => requestAnimationFrame(loadStage));
