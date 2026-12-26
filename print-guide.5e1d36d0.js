{
  const button = document.getElementById('print-guide');
  button.hidden = false;
  button.addEventListener('click', () => window.print());
}
