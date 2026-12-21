// The complete list and jump links also work without JavaScript.
const search = document.querySelector('.search');
const input = search.querySelector('input');
const statusLine = document.querySelector('[role="status"]');
const jumpLinks = document.querySelector('.topics');
const normalize = text => text.toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/\s+/g, ' ').trim();
const groups = Array.from(document.querySelectorAll('main section'), section => ({
  section,
  items: Array.from(section.querySelectorAll('li'), row => ({ row, text: normalize(row.textContent) }))
}));

function filter() {
  const query = normalize(input.value);
  let total = 0;
  for (const { section, items } of groups) {
    let matches = 0;
    for (const { row, text } of items) {
      row.hidden = !text.includes(query);
      if (!row.hidden) matches++;
    }
    section.hidden = !!query && matches === 0;
    total += matches;
  }
  jumpLinks.hidden = !!query;
  statusLine.hidden = !query;
  statusLine.textContent = total ? total + (total === 1 ? ' result' : ' results') : 'No matches. Try another title or name.';
}

search.hidden = false;
input.addEventListener('input', filter);
window.addEventListener('pageshow', filter);
filter();
