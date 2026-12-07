const searchField = document.querySelector('.search-field');
const searchInput = searchField.querySelector('input');
const suggestionList = searchField.querySelector('.search-suggestions');
let searchTimer;

function suggestionItem(item) {
  const link = createLink(`product.html?id=${encodeURIComponent(item.id)}`, item.name);
  const price = document.createElement('span');
  price.textContent = item.priceText;
  link.append(price);
  const listItem = document.createElement('li');
  listItem.append(link);
  return listItem;
}

async function showSuggestions() {
  const query = searchInput.value.trim();
  const items = query ? await api(`/search?q=${encodeURIComponent(query)}`).catch(() => []) : [];
  if (query !== searchInput.value.trim()) return;
  suggestionList.replaceChildren(...items.map(suggestionItem));
  suggestionList.hidden = items.length === 0;
}

function hideSuggestions() {
  suggestionList.hidden = true;
}

searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(showSuggestions, 200);
});

searchField.addEventListener('keydown', event => {
  const links = [...suggestionList.querySelectorAll('a')];
  const index = links.indexOf(document.activeElement);
  if (event.key === 'Escape') {
    hideSuggestions();
    searchInput.focus();
  } else if (event.key === 'ArrowDown' && links.length && !suggestionList.hidden) {
    event.preventDefault();
    links[Math.min(index + 1, links.length - 1)].focus();
  } else if (event.key === 'ArrowUp' && index >= 0) {
    event.preventDefault();
    (links[index - 1] ?? searchInput).focus();
  }
});

searchField.addEventListener('focusout', event => {
  if (!searchField.contains(event.relatedTarget)) hideSuggestions();
});

suggestionList.addEventListener('mousedown', event => event.preventDefault());
searchInput.form.addEventListener('submit', hideSuggestions);
searchInput.form.addEventListener('reset', hideSuggestions);
