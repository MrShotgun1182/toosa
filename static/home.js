const menu = document.querySelector('.menu');
const dialog = document.querySelector('dialog');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (event.target !== menu) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
document.querySelectorAll('[data-start]').forEach(button => {
  button.onclick = () => dialog.showModal();
});
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.querySelector('form').onsubmit = event => {
  event.preventDefault();
  const data = new FormData(event.target);
  const brief = ['برند: ' + data.get('brand'), 'سبک و لحن: ' + data.get('style'), 'هدف و خروجی‌ها: ' + data.get('goal')];
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([brief.join('\n')], {type:'text/plain;charset=utf-8'}));
  link.download = 'toosa-brief.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  dialog.close();
};
