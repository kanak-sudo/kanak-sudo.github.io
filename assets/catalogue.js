// All titles and credits are visible with JavaScript disabled. Only lines
// that need more room or have a personal note get a disclosure button.
(() => {
  const rows = Array.from(document.querySelectorAll('.catalogue li'), li => {
    const record = li.querySelector('.record');
    const note = li.querySelector('.note');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'expand';
    if (note) button.setAttribute('aria-controls', note.id);
    const setOpen = open => {
      button.setAttribute('aria-expanded', String(open));
      if (note) note.hidden = !open;
    };
    setOpen(false);
    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
    return { li, record, note, button, setOpen };
  });

  function updateRows() {
    const main = document.querySelector('main');
    main.classList.add('measuring');
    // Test wrapping directly. Pixel-rounded scroll widths can hide a partial
    // pixel of overflow and leave a single word on the next line.
    const needed = rows.map(({ record, note }) =>
      note || record.getBoundingClientRect().height > parseFloat(getComputedStyle(record).lineHeight) + 1
    );
    main.classList.remove('measuring');
    rows.forEach(({ li, record, button, setOpen }, i) => {
      if (needed[i] && !button.isConnected) {
        li.prepend(button);
        button.append(record);
      } else if (!needed[i] && button.isConnected) {
        setOpen(false);
        button.replaceWith(record);
      }
    });
  }

  // Measure full lines independently of the space reserved for the chevron.
  document.fonts.ready.then(updateRows);
  let width = 0;
  const observer = new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return;
    width = entry.contentRect.width;
    updateRows();
  });
  observer.observe(document.querySelector('main'));
})();
