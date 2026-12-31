/**
 * Small, dependency-free list filtering used by the speakers, events and
 * resources pages.
 *
 * Markup contract:
 *   [data-filter]                     wrapper
 *   [data-filter-control="<key>"]     <select> or <input type="search">; key "q" = free text
 *   [data-filter-item]                an item; data-<key>="a,b" lists its values, data-q its search text
 *   [data-filter-group]               optional section hidden when it has no visible items
 *   [data-filter-count]               live "Showing X of Y" text
 *   [data-filter-empty]               shown when nothing matches
 *   [data-filter-reset]               clears all controls
 *
 * The current selection is mirrored into the URL so filtered views can be shared.
 */
type Control = HTMLSelectElement | HTMLInputElement;

function initFilter(root: HTMLElement) {
  const controls = [...root.querySelectorAll<Control>('[data-filter-control]')];
  const items = [...root.querySelectorAll<HTMLElement>('[data-filter-item]')];
  const groups = [...root.querySelectorAll<HTMLElement>('[data-filter-group]')];
  const count = root.querySelector<HTMLElement>('[data-filter-count]');
  const empty = root.querySelector<HTMLElement>('[data-filter-empty]');
  const noun = root.dataset.filterNoun ?? 'items';

  const keyOf = (c: Control) => c.dataset.filterControl ?? '';

  function apply(updateUrl: boolean) {
    const active = controls
      .map((c) => [keyOf(c), c.value.trim().toLowerCase()] as const)
      .filter(([, value]) => value !== '');

    let visible = 0;
    for (const item of items) {
      const match = active.every(([key, value]) => {
        if (key === 'q') return (item.dataset.q ?? '').includes(value);
        return (item.dataset[key] ?? '').split(',').includes(value);
      });
      item.hidden = !match;
      if (match) visible++;
    }

    for (const group of groups) {
      group.hidden = !group.querySelector('[data-filter-item]:not([hidden])');
    }

    if (count) count.textContent = `Showing ${visible} of ${items.length} ${noun}`;
    if (empty) empty.hidden = visible !== 0;

    if (updateUrl) {
      const params = new URLSearchParams();
      for (const [key, value] of active) params.set(key, value);
      const query = params.toString();
      history.replaceState(null, '', query ? `?${query}` : location.pathname);
    }
  }

  // Restore selection from the URL.
  const params = new URLSearchParams(location.search);
  for (const control of controls) {
    const value = params.get(keyOf(control));
    if (value === null) continue;
    if (control instanceof HTMLSelectElement) {
      if ([...control.options].some((o) => o.value === value)) control.value = value;
    } else {
      control.value = value;
    }
  }

  for (const control of controls) {
    control.addEventListener(control instanceof HTMLSelectElement ? 'change' : 'input', () =>
      apply(true),
    );
  }

  root.querySelectorAll<HTMLButtonElement>('[data-filter-reset]').forEach((button) =>
    button.addEventListener('click', () => {
      for (const control of controls) control.value = '';
      apply(true);
      controls[0]?.focus();
    }),
  );

  apply(false);
}

document.querySelectorAll<HTMLElement>('[data-filter]').forEach(initFilter);
