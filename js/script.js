// Find our date picker inputs on the page
const startInput = document.getElementById('startDate');
const endInput = document.getElementById('endDate');
const getImagesButton = document.getElementById('getImagesButton');
const gallery = document.getElementById('gallery');
const imageModal = document.getElementById('imageModal');
const closeModalButton = document.getElementById('closeModalButton');
const spaceFacts = [
  'A day on Venus is longer than its year.',
  'Neutron stars can spin around 600 times per second.',
  'The footprints left by Apollo astronauts may remain on the Moon for millions of years.',
  'There are more stars in the universe than grains of sand on Earth.',
  'Saturn would float in water because it is less dense than water.'
];

// Call the setupDateInputs function from dateRange.js
// This sets up the date pickers to:
// - Default to a range of 9 days (from 9 days ago to today)
// - Restrict dates to NASA's image archive (starting from 1995)
setupDateInputs(startInput, endInput);

// Pick a new fact each time the page loads.
document.getElementById('spaceFact').textContent =
  spaceFacts[Math.floor(Math.random() * spaceFacts.length)];

// Load APOD entries when the user requests a date range.
getImagesButton.addEventListener('click', getSpaceImages);

async function getSpaceImages() {
  const startDate = startInput.value;
  const endDate = endInput.value;

  if (!startDate || !endDate || startDate > endDate) {
    gallery.innerHTML = `
      <div class="placeholder" role="alert">
        <p>Please choose a valid date range.</p>
      </div>
    `;
    return;
  }

  gallery.innerHTML = `
    <div class="placeholder" role="status">
      <p>🔄 Loading space photos…</p>
    </div>
  `;
  getImagesButton.disabled = true;

  try {
    const entries = await getApodEntries(startDate, endDate);
    showGallery(entries);
  } catch (error) {
    console.error('Unable to load NASA space images:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    gallery.innerHTML = `
      <div class="placeholder" role="alert">
        <p>NASA's APOD feed couldn't load the space photos. Please try again later.</p>
        <p class="error-details">${escapeHTML(errorMessage)}</p>
      </div>
    `;
  } finally {
    getImagesButton.disabled = false;
  }
}

async function getApodEntries(startDate, endDate) {
  const entries = [];
  let page = 1;
  let pageEntries = [];

  do {
    const apiUrl = new URL('https://science.nasa.gov/wp-json/wp/v2/apod-basic');
    apiUrl.search = new URLSearchParams({
      date_from: toLegacyDate(startDate),
      date_to: toLegacyDate(endDate),
      per_page: '25',
      page: String(page)
    });

    const response = await fetch(apiUrl);
    if (!response.ok) {
      const errorDetails = await response.text();
      throw new Error(`NASA APOD feed returned HTTP ${response.status}. ${errorDetails}`);
    }

    pageEntries = await response.json();
    entries.push(...pageEntries);
    page += 1;
  } while (pageEntries.length === 25);

  return entries;
}

function toLegacyDate(date) {
  return date.slice(2).replaceAll('-', '');
}

function showGallery(entries) {
  if (!entries.length) {
    gallery.innerHTML = `
      <div class="placeholder">
        <p>No space photos were found for those dates.</p>
      </div>
    `;
    return;
  }

  gallery.innerHTML = entries.map((entry, index) => {
    if (entry.media_type === 'image') {
      const imageUrl = entry.hdurl;
      if (!imageUrl) {
        return `
          <article class="gallery-item video-item">
            <h2 class="item-title">${escapeHTML(entry.title)}</h2>
            <p class="item-date">${escapeHTML(entry.date)}</p>
            <a href="${escapeHTML(entry.permalink)}" target="_blank" rel="noopener noreferrer">
              View this APOD entry
            </a>
          </article>
        `;
      }

      return `
        <button class="gallery-item" type="button" data-entry-index="${index}">
          <img src="${escapeHTML(imageUrl)}" alt="${escapeHTML(entry.title)}" />
          <span class="item-title">${escapeHTML(entry.title)}</span>
          <span class="item-date">${escapeHTML(entry.date)}</span>
        </button>
      `;
    }

    return `
      <article class="gallery-item video-item">
        <div class="video-placeholder" aria-hidden="true">▶</div>
        <h2 class="item-title">${escapeHTML(entry.title)}</h2>
        <p class="item-date">${escapeHTML(entry.date)}</p>
        <a href="${escapeHTML(entry.permalink)}" target="_blank" rel="noopener noreferrer">
          View this video or media on NASA's APOD page
        </a>
      </article>
    `;
  }).join('');

  gallery.querySelectorAll('.gallery-item[data-entry-index]').forEach((item) => {
    item.addEventListener('click', () => {
      const entry = entries[Number(item.dataset.entryIndex)];
      openImageDetails(entry);
    });
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const charactersToEscape = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return charactersToEscape[character];
  });
}

function openImageDetails(entry) {
  document.getElementById('modalImage').src = entry.hdurl;
  document.getElementById('modalImage').alt = entry.title;
  document.getElementById('modalTitle').textContent = entry.title;
  document.getElementById('modalDate').textContent = entry.date;
  const explanation = new DOMParser().parseFromString(entry.explanation, 'text/html').body.textContent;
  document.getElementById('modalExplanation').textContent = explanation;
  imageModal.showModal();
}

closeModalButton.addEventListener('click', () => imageModal.close());

imageModal.addEventListener('click', (event) => {
  if (event.target === imageModal) {
    imageModal.close();
  }
});
