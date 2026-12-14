const topButton = document.querySelector('.to-top');
function updateTopButton() {
  topButton.hidden = window.scrollY < 360;
}

window.addEventListener('scroll', updateTopButton, { passive: true });
topButton.addEventListener('click', () => window.scrollTo({ top: 0 }));
updateTopButton();
