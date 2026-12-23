/** Keep dialogs inside their owning screen so route changes remove them. */
export function panel(parent: HTMLElement, title: string, content: HTMLElement) {
  const dialog = document.createElement('dialog');
  dialog.className = 'voyage-dialog game-popup';
  dialog.setAttribute('aria-label', title);
  const close = document.createElement('button');
  close.className = 'voyage-button';
  close.textContent = 'Close';
  close.onclick = () => dialog.close();
  dialog.append(content, close);
  parent.append(dialog);
  return dialog;
}

export function panelButton(title: string, dialog: HTMLDialogElement) {
  const button = document.createElement('button');
  button.className = 'voyage-button';
  button.textContent = title;
  button.setAttribute('aria-haspopup', 'dialog');
  button.onclick = () => dialog.showModal();
  return button;
}

export const display = {
  reduced: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  contrast: false,
  labels: true,
};

export function displayOptions(root: HTMLElement) {
  const key = 'reef-display-v1';
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}');
    for (const name of Object.keys(display) as (keyof typeof display)[]) {
      if (typeof saved?.[name] === 'boolean') display[name] = saved[name];
    }
  } catch { /* Preferences remain available for this session. */ }
  const apply = () => {
    document.body.classList.toggle('high-contrast', display.contrast);
    document.body.classList.toggle('hide-map-labels', !display.labels);
  };
  apply();
  for (const [name, title] of [['reduced','Reduce battle motion'],['contrast','High contrast menus'],['labels','Show map labels']] as const) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = display[name];
    input.onchange = () => {
      display[name] = input.checked;
      apply();
      try { localStorage.setItem(key, JSON.stringify(display)); } catch { /* session only */ }
    };
    label.append(input, title);
    root.append(label);
  }
}
