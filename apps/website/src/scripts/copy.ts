/** "Copy" buttons: `data-copy` copies the code in the nearest `data-copy-box`. */
document.addEventListener('click', async (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-copy]');
  const code = button?.closest('[data-copy-box]')?.querySelector('code')?.textContent;
  if (!button || !code) return;
  let said = 'Copied';
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    said = 'Not allowed';
  }
  button.textContent = said;
  setTimeout(() => (button.textContent = 'Copy'), 1600);
});

// A module, so its names stay its own.
export {};
