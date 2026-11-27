const input = document.querySelector('#archive-query');
const summary = document.querySelector('#search-summary');
const results = document.querySelector('#search-results');
const initialQuery = new URLSearchParams(window.location.search).get('q') ?? '';

input.value = initialQuery;
input.form.addEventListener('submit', (event) => event.preventDefault());

function createResult(post) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = post.permalink;
  link.textContent = post.title;
  item.append(link);

  if (!post.date.startsWith('2099/')) {
    const date = document.createElement('time');
    date.dateTime = post.date.replaceAll('/', '-');
    date.textContent = date.dateTime;
    item.append(date);
  }

  if (post.text) {
    const excerpt = document.createElement('p');
    excerpt.className = 'search-excerpt';
    excerpt.textContent = post.text.length > 135 ? `${post.text.slice(0, 135)}…` : post.text;
    item.append(excerpt);
  }

  return item;
}

async function loadSearch() {
  try {
    const response = await fetch('/content.json');
    if (!response.ok) throw new Error('Search index unavailable');
    const { posts } = await response.json();
    const entries = posts.map((post) => ({
      post,
      keywords: [post.title, post.text, ...post.tags.flatMap((tag) => [tag.name, tag.slug])]
        .join(' ').toLowerCase(),
    }));

    function render() {
      const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      const matches = terms.length
        ? entries.filter(({ keywords }) => terms.every((term) => keywords.includes(term)))
        : [];
      results.replaceChildren(...matches.map(({ post }) => createResult(post)));
      summary.textContent = !terms.length ? 'Search by title, tag, or text.'
        : !matches.length ? 'No matching posts.'
        : `${matches.length} ${matches.length === 1 ? 'post' : 'posts'} found.`;
    }

    input.addEventListener('input', render);
    render();
  } catch {
    summary.textContent = 'Search is unavailable. You can still browse the archives.';
  }
}

loadSearch();
