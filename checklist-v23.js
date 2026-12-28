(() => {
  const checklist = document.getElementById('checklist');
  const controls = checklist.querySelector('.lgp-checklist-actions');
  const inputs = checklist.querySelectorAll('input[type="checkbox"]');

  controls.querySelector('[data-checklist-reset]').addEventListener('click', () => {
    inputs.forEach(input => { input.checked = false; });
    checklist.dispatchEvent(new Event('change'));
  });
  controls.querySelector('[data-checklist-print]').addEventListener('click', () => {
    document.body.dataset.printChecklist = '';
    window.print();
  });
  window.addEventListener('afterprint', () => { delete document.body.dataset.printChecklist; });
  controls.hidden = false;
})();
