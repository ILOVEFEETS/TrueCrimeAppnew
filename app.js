const state = {
  selectedCategory: 'Alle',
  searchTerm: '',
  favorites: new Set(
    JSON.parse(localStorage.getItem('tc-favorites') || '[]').map((value) => String(value))
  ),
  readCases: new Set(
    JSON.parse(localStorage.getItem('tc-read-cases') || '[]').map((value) => String(value))
  ),
  currentView: 'home',
  bookIndex: 0
};

let editorCaseId = '';
let homeFilterState = {
  category: 'Alle',
  sort: 'newest',
  onlyRead: false
};

const settingsDefaults = {
  appTitle: 'True Crime Archive',
  heroTitle: 'Die vollständige True-Crime-Archive in chronologischer Übersicht.',
  heroButton: 'Zur Timeline',
  searchPlaceholder: 'Fall suchen…',
  navHomeLabel: 'Home',
  navCategoriesLabel: 'Kategorien',
  navTimelineLabel: 'Timeline',
  navFavoritesLabel: 'Favoriten',
  navSearchLabel: 'Suche',
  navBookLabel: 'Buch',
  latestTitle: 'Neueste Fälle',
  categoriesTitle: 'Kategorien',
  timelineTitle: 'Timeline',
  favoritesTitle: 'Favoriten',
  searchTitle: 'Suchergebnisse',
  bookTitle: 'Buch',
  aboutText: `True Crime Archive ist ein archiviertes Nachschlagewerk zu bekannten und weniger bekannten Kriminalfällen.
Die Inhalte dienen der Dokumentation und Informationsvermittlung.
Ich Liebe dich meine Emmi Maus und ich habe das nur für dich gemacht und das war nicht einfach hahaha.`
};

const baseCases = expandedCases || cases;
const storedCustomCases = JSON.parse(localStorage.getItem('tc-custom-cases') || '[]');
const allCases = [...baseCases, ...storedCustomCases];

function getStoryPreview(item) {
  const paragraphs = item.story.split('\n\n').filter(Boolean);
  const previewText = paragraphs.slice(0, 4).join(' ').replace(/\s+/g, ' ').trim();
  return previewText || item.summary;
}

function saveFavorites() {
  localStorage.setItem('tc-favorites', JSON.stringify([...state.favorites]));
}

function saveReadCases() {
  localStorage.setItem('tc-read-cases', JSON.stringify([...state.readCases]));
}

function getPreferredTheme() {
  return localStorage.getItem('tc-theme') || 'dark';
}

function savePreferredTheme(theme) {
  localStorage.setItem('tc-theme', theme);
}

function applyTheme(theme = getPreferredTheme()) {
  const isLight = theme === 'light';
  document.documentElement.classList.toggle('light', isLight);
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.textContent = isLight ? 'Dunkelmodus' : 'Hellmodus';
  }
}

function syncFavoriteButtons() {
  document.querySelectorAll('.favorite-btn').forEach((btn) => {
    const id = String(btn.dataset.id);
    const isFavorite = state.favorites.has(id);
    btn.classList.toggle('active', isFavorite);
    btn.setAttribute('aria-pressed', String(isFavorite));
  });
}

function syncReadButtons() {
  document.querySelectorAll('.read-btn').forEach((btn) => {
    const id = String(btn.dataset.id);
    const isRead = state.readCases.has(id);
    btn.classList.toggle('active', isRead);
    btn.setAttribute('aria-pressed', String(isRead));
  });
}

function toggleFavorite(id) {
  const normalizedId = String(id);
  if (state.favorites.has(normalizedId)) {
    state.favorites.delete(normalizedId);
  } else {
    state.favorites.add(normalizedId);
  }
  saveFavorites();
  render();
}

function toggleRead(id) {
  const normalizedId = String(id);
  if (state.readCases.has(normalizedId)) {
    state.readCases.delete(normalizedId);
  } else {
    state.readCases.add(normalizedId);
  }
  saveReadCases();
  render();
}

function getFilteredCases() {
  const query = state.searchTerm.trim().toLowerCase();
  return allCases.filter((item) => {
    const matchesCategory = state.selectedCategory === 'Alle' || item.category === state.selectedCategory;
    const searchableText = `${item.title} ${item.summary} ${item.location} ${item.person} ${item.category}`.toLowerCase();
    const matchesSearch = !query || searchableText.includes(query);
    return matchesCategory && matchesSearch;
  });
}

function getSearchSuggestions() {
  const query = state.searchTerm.trim().toLowerCase();
  const baseItems = allCases.filter((item) => {
    const searchableText = `${item.title} ${item.summary} ${item.location} ${item.person} ${item.category}`.toLowerCase();
    return !query || searchableText.includes(query);
  });

  if (query) {
    return baseItems.slice(0, 8);
  }

  return allCases
    .filter((item) => item.title.toLowerCase().includes('jeffrey') || item.category === 'Serienmörder' || item.category === 'Entführungen')
    .slice(0, 8);
}

function getTagSuggestions() {
  const categories = [...new Set(allCases.map((item) => item.category).filter(Boolean))];
  const locations = [...new Set(allCases.map((item) => item.location).filter(Boolean))];
  const years = [...new Set(allCases.map((item) => String(item.year)).filter(Boolean))];
  return [
    ...categories.slice(0, 6),
    ...locations.slice(0, 6),
    ...years.slice(0, 6)
  ];
}

function getCaseImage(item) {
  return item.image || item.photo || item.personImage || '';
}

function getSimilarCases(item) {
  const sameCategory = allCases.filter((entry) => entry.category === item.category && String(entry.id) !== String(item.id));
  const sameLocation = allCases.filter((entry) => entry.location === item.location && String(entry.id) !== String(item.id));
  const combined = [...new Map([...sameCategory, ...sameLocation].map((entry) => [String(entry.id), entry])).values()];

  const scored = combined
    .map((entry) => ({
      entry,
      score:
        (entry.category === item.category ? 6 : 0) +
        (entry.location === item.location ? 5 : 0) +
        (Math.abs(Number(entry.year) - Number(item.year)) <= 3 ? 2 : 0)
    }))
    .sort((a, b) => b.score - a.score || Number(a.entry.year) - Number(b.entry.year));

  return scored.slice(0, 10).map((itemWithScore) => itemWithScore.entry);
}

function downloadCaseData(item) {
  const payload = {
    id: item.id,
    title: item.title,
    category: item.category,
    year: item.year,
    location: item.location,
    person: item.person,
    summary: item.summary,
    story: item.story
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fall-${item.id}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

async function shareCase(item) {
  const shareText = `${item.title} (${item.location}, ${item.year})\n${item.summary}`;
  const shareUrl = `${window.location.origin}${window.location.pathname}?case=${encodeURIComponent(String(item.id))}`;

  try {
    if (navigator.share) {
      await navigator.share({
        title: item.title,
        text: shareText,
        url: shareUrl
      });
      return;
    }
  } catch (error) {
    // User cancelled share dialog; ignore.
  }

  try {
    await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
    alert('Link wurde in die Zwischenablage kopiert.');
  } catch (error) {
    window.prompt('Link kopieren:', `${shareText}\n\n${shareUrl}`);
  }
}

function getFavoriteCases() {
  return allCases.filter((item) => state.favorites.has(String(item.id)));
}

function getAppSettings() {
  return JSON.parse(localStorage.getItem('tc-settings') || '{}');
}

function saveAppSettings(settings) {
  localStorage.setItem('tc-settings', JSON.stringify(settings));
}

function applyAppSettings() {
  const settings = { ...settingsDefaults, ...getAppSettings() };
  document.title = settings.appTitle || settingsDefaults.appTitle;
  document.getElementById('archiveCount').textContent = `Archiv · ${allCases.length} Fälle`;
  document.querySelector('.brand h1').textContent = settings.appTitle || settingsDefaults.appTitle;
  document.querySelector('#homeView h2').textContent = settings.heroTitle || settingsDefaults.heroTitle;
  document.querySelector('#homeView .ghost-btn').textContent = settings.heroButton || settingsDefaults.heroButton;
  document.getElementById('searchInput').placeholder = settings.searchPlaceholder || settingsDefaults.searchPlaceholder;

  document.querySelectorAll('[data-view]').forEach((btn) => {
    const labelMap = {
      home: settings.navHomeLabel || settingsDefaults.navHomeLabel,
      categories: settings.navCategoriesLabel || settingsDefaults.navCategoriesLabel,
      timeline: settings.navTimelineLabel || settingsDefaults.navTimelineLabel,
      favorites: settings.navFavoritesLabel || settingsDefaults.navFavoritesLabel,
      search: settings.navSearchLabel || settingsDefaults.navSearchLabel,
      book: settings.navBookLabel || settingsDefaults.navBookLabel
    };
    if (labelMap[btn.dataset.view]) {
      btn.textContent = labelMap[btn.dataset.view];
    }
  });

  const sectionTitles = {
    latest: settings.latestTitle || settingsDefaults.latestTitle,
    categories: settings.categoriesTitle || settingsDefaults.categoriesTitle,
    timeline: settings.timelineTitle || settingsDefaults.timelineTitle,
    favorites: settings.favoritesTitle || settingsDefaults.favoritesTitle,
    search: settings.searchTitle || settingsDefaults.searchTitle,
    book: settings.bookTitle || settingsDefaults.bookTitle
  };

  const latestHeading = document.querySelector('#homeView .section-header h3');
  if (latestHeading) latestHeading.textContent = sectionTitles.latest;

  const categoryHeading = document.getElementById('categoryTitle');
  if (categoryHeading) categoryHeading.textContent = sectionTitles.categories;

  const timelineHeading = document.querySelector('#timelineView .section-header h3');
  if (timelineHeading) timelineHeading.textContent = sectionTitles.timeline;

  const favoritesHeading = document.querySelector('#favoritesView .section-header h3');
  if (favoritesHeading) favoritesHeading.textContent = sectionTitles.favorites;

  const searchHeading = document.querySelector('#searchView .section-header h3');
  if (searchHeading) searchHeading.textContent = sectionTitles.search;

  const bookHeading = document.querySelector('#bookView .section-header h3');
  if (bookHeading) bookHeading.textContent = sectionTitles.book;

  const aboutCard = document.getElementById('aboutCard');
  if (aboutCard) {
    aboutCard.innerHTML = `
      <h3>Impressum</h3>
      ${settings.aboutText.split('\n').map((line) => `<p>${line}</p>`).join('')}
    `;
  }
}

function resetModalScroll() {
  const modal = document.getElementById('caseModal');
  const modalContent = modal?.querySelector('.modal__content');
  const modalBody = document.getElementById('modalBody');

  if (modalContent) {
    modalContent.scrollTop = 0;
    modalContent.scrollTo({ top: 0, behavior: 'instant' });
  }

  if (modalBody) {
    modalBody.scrollTop = 0;
  }
}

function openCase(id) {
  const item = allCases.find((entry) => entry.id === id);
  if (!item) return;

  resetModalScroll();

  const paragraphs = item.story.split('\n\n').filter(Boolean);
  const coords = getLocationCoordinates(item.location);
  const mapsQuery = isValidCoordinates(coords)
    ? `${coords[0]},${coords[1]}`
    : encodeURIComponent(item.location || '');
  const mapsUrl = isValidCoordinates(coords)
    ? `https://www.google.com/maps?q=${coords[0]},${coords[1]}`
    : `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const imageSrc = getCaseImage(item);
  const relatedCases = getSimilarCases(item);
  const hasRelatedCases = relatedCases.length > 0;

  const imageHtml = imageSrc
    ? `
      <div class="case-modal__image-wrap">
        <img class="case-modal__image" src="${imageSrc}" alt="${item.person || item.title}" />
      </div>
    `
    : '';

  document.getElementById('modalBody').innerHTML = `
    <div class="modal__inner">
      <span class="modal__eyebrow">${item.category}</span>
      <h3>${item.title}</h3>
      <p class="modal__meta"><strong>Jahr:</strong> ${item.year} · <strong>Ort:</strong> ${item.location} · <strong>Person:</strong> ${item.person}</p>
      <p class="modal__summary">${item.summary}</p>
      ${paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join('')}
      <button class="case-book-link" type="button" data-open-book="${item.id}">Fall im Buch anzeigen</button>
      <a class="case-location" href="${mapsUrl}" target="_blank" rel="noopener noreferrer" aria-label="Standort in Google Maps öffnen">
        <div class="case-location__header">
          <span>Standort</span>
          <strong>${item.location}</strong>
        </div>
        <div class="case-location__map" id="caseLocationMap"></div>
      </a>
      ${imageHtml}
      ${hasRelatedCases ? `
        <div class="case-related">
          <button class="case-related__toggle" type="button" aria-expanded="false">Ähnliche Fälle anzeigen</button>
          <div class="case-related__list" hidden>
            ${relatedCases.map((relatedItem) => `
              <button type="button" class="case-related__item" data-related-id="${relatedItem.id}">
                <span>${relatedItem.title}</span>
                <small>${relatedItem.year} · ${relatedItem.location}</small>
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}
      <div class="case-actions">
        <button class="case-actions__btn" type="button" data-share-case="${item.id}">Teilen</button>
        <button class="case-actions__btn" type="button" data-export-case="${item.id}">Download / Export</button>
      </div>
    </div>
  `;

  const modalInner = document.querySelector('#modalBody .modal__inner');
  const relatedToggle = modalInner?.querySelector('.case-related__toggle');
  const relatedList = modalInner?.querySelector('.case-related__list');
  const shareBtn = modalInner?.querySelector('[data-share-case]');
  const exportBtn = modalInner?.querySelector('[data-export-case]');
  const bookBtn = modalInner?.querySelector('[data-open-book]');

  if (relatedToggle && relatedList) {
    relatedToggle.addEventListener('click', () => {
      const shouldShow = relatedList.hidden;
      relatedList.hidden = !shouldShow;
      relatedToggle.textContent = shouldShow ? 'Ähnliche Fälle verbergen' : 'Ähnliche Fälle anzeigen';
      relatedToggle.setAttribute('aria-expanded', String(shouldShow));
      if (shouldShow) {
        requestAnimationFrame(() => {
          relatedToggle.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      shareCase(item);
    });
  }

  if (bookBtn) {
    bookBtn.addEventListener('click', () => {
      const bookCaseIndex = allCases.findIndex((entry) => String(entry.id) === String(item.id));
      if (bookCaseIndex >= 0) {
        state.bookIndex = bookCaseIndex;
      }
      document.getElementById('caseModal')?.classList.remove('open');
      setView('book');
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      downloadCaseData(item);
    });
  }

  modalInner?.querySelectorAll('[data-related-id]').forEach((button) => {
    button.addEventListener('click', () => {
      const relatedId = Number(button.getAttribute('data-related-id'));
      if (!Number.isNaN(relatedId)) {
        openCase(relatedId);
      }
    });
  });

  requestAnimationFrame(() => {
    resetModalScroll();
  });

  document.getElementById('caseModal').classList.add('open');

  requestAnimationFrame(() => {
    resetModalScroll();
  });

  setTimeout(() => {
    resetModalScroll();
  }, 0);

  setTimeout(() => {
    const mapEl = document.getElementById('caseLocationMap');
    if (!mapEl || !window.L || !isValidCoordinates(coords)) return;

    if (mapEl._leaflet_map) {
      mapEl._leaflet_map.remove();
    }

    const map = L.map(mapEl, {
      zoomControl: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      dragging: false,
      touchZoom: false,
      boxZoom: false,
      keyboard: false,
      attributionControl: false
    }).setView(coords, 4);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: ''
    }).addTo(map);

    L.circleMarker(coords, {
      radius: 7,
      color: '#ff5d73',
      fillColor: '#ff5d73',
      fillOpacity: 0.9,
      weight: 2
    }).addTo(map);

    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, 80);
}

function closeModal() {
  const modal = document.getElementById('caseModal');
  const modalContent = modal?.querySelector('.modal__content');

  if (modalContent) {
    modalContent.scrollTop = 0;
  }

  modal.classList.remove('open');

  setTimeout(() => {
    resetModalScroll();
  }, 0);
}

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function isValidCoordinates(value) {
  return Array.isArray(value) && value.length === 2 && Number.isFinite(value[0]) && Number.isFinite(value[1]) && value[0] >= -90 && value[0] <= 90 && value[1] >= -180 && value[1] <= 180;
}

function getLocationGroups() {
  return allCases.reduce((acc, item) => {
    const location = item.location || 'Unbekannt';
    if (!acc[location]) {
      acc[location] = [];
    }
    acc[location].push(item);
    return acc;
  }, {});
}

function getLocationCoordinates(location) {
  const normalized = String(location || '').trim().toLowerCase();
  const overrides = {
    hamburg: [53.5511, 9.9937],
    berlin: [52.52, 13.405],
    munich: [48.1351, 11.582],
    'köln': [50.9375, 6.9603],
    frankfurt: [50.1109, 8.6821],
    'düsseldorf': [51.2277, 6.7735],
    stuttgart: [48.7758, 9.1829],
    leipzig: [51.3397, 12.3731],
    bremen: [53.0793, 8.8017],
    hannover: [52.3759, 9.732],
    'düren': [50.804, 6.483],
    london: [51.5072, -0.1276],
    paris: [48.8566, 2.3522],
    rom: [41.9028, 12.4964],
    madrid: [40.4168, -3.7038],
    amsterdam: [52.3676, 4.9041],
    brussels: [50.8503, 4.3517],
    vienna: [48.2082, 16.3738],
    zurich: [47.3769, 8.5417],
    stockholm: [59.3293, 18.0686],
    oslo: [59.9139, 10.7522],
    copenhagen: [55.6761, 12.5683],
    'new york': [40.7128, -74.006],
    'los angeles': [34.0522, -118.2437],
    chicago: [41.8781, -87.6298],
    miami: [25.7617, -80.1918],
    'san francisco': [37.7749, -122.4194],
    washington: [38.9072, -77.0369],
    boston: [42.3601, -71.0589],
    seattle: [47.6062, -122.3321],
    atlanta: [33.749, -84.388],
    houston: [29.7604, -95.3698],
    phoenix: [33.4484, -112.074],
    'san diego': [32.7157, -117.1611],
    dallas: [32.7767, -96.797],
    texas: [31.9686, -99.9018],
    california: [36.7783, -119.4179],
    florida: [27.9944, -81.7603],
    colorado: [39.5501, -105.7821],
    toronto: [43.6532, -79.3832],
    montreal: [45.5017, -73.5673],
    'mexico city': [19.4326, -99.1332],
    'sao paulo': [-23.5505, -46.6333],
    'buenos aires': [-34.6037, -58.3816],
    sydney: [-33.8688, 151.2093],
    melbourne: [-37.8136, 144.9631],
    tokyo: [35.6762, 139.6503],
    osaka: [34.6937, 135.5023],
    seoul: [37.5665, 126.978],
    beijing: [39.9042, 116.4074],
    singapore: [1.3521, 103.8198],
    mumbai: [19.076, 72.8777],
    delhi: [28.7041, 77.1025],
    dubai: [25.2048, 55.2708],
    'cape town': [-33.9249, 18.4241],
    johannesburg: [-26.2041, 28.0473],
    nairobi: [-1.2864, 36.8172],
    cairo: [30.0444, 31.2357],
    riyadh: [24.7136, 46.6753],
    istanbul: [41.0082, 28.9784],
    moscow: [55.7558, 37.6173],
    santiago: [-33.4489, -70.6693],
    perth: [-31.9505, 115.8605],
    shanghai: [31.2304, 121.4737],
    bangkok: [13.7563, 100.5018],
    torino: [45.0703, 7.6869],
    milan: [45.4642, 9.19],
    rome: [41.9028, 12.4964],
    geneva: [46.2044, 6.1432],
    birmingham: [52.4862, -1.8904],
    manchester: [53.4808, -2.2426],
    glasgow: [55.8642, -4.2518],
    edinburgh: [55.9533, -3.1883],
    dublin: [53.3498, -6.2603],
    lisbon: [38.7223, -9.1393],
    warsaw: [52.2297, 21.0122],
    budapest: [47.4979, 19.0402],
    prague: [50.0755, 14.4378],
    helsinki: [60.1699, 24.9384],
    'st. louis': [38.627, -90.1994],
    'new orleans': [29.9511, -90.0715],
    'salt lake city': [40.7608, -111.891],
    'san antonio': [29.4241, -98.4936],
    'st. petersburg': [27.7676, -82.6403],
    'new delhi': [28.6139, 77.209],
    'rio de janeiro': [-22.9068, -43.1729],
    'washington dc': [38.9072, -77.0369],
    denver: [39.7392, -104.9903],
    portland: [45.5152, -122.6784],
    austin: [30.2672, -97.7431],
    jacksonville: [30.3322, -81.6557],
    'san jose': [37.3382, -121.8863],
    columbus: [39.9612, -82.9988],
    'fort worth': [32.7555, -97.3308],
    indianapolis: [39.7684, -86.1581],
    charlotte: [35.2271, -80.8431],
    memphis: [35.1495, -90.0490],
    baltimore: [39.2904, -76.6122],
    albuquerque: [35.1107, -106.6100],
    tucson: [32.2226, -110.9747],
    fresno: [36.7378, -119.7871],
    mesa: [33.4152, -111.8315],
    sacramento: [38.5816, -121.4944],
    'kansas city': [39.0997, -94.5786],
    raleigh: [35.7796, -78.6382],
    omaha: [41.2565, -95.9345],
    'long beach': [33.7701, -118.1937],
    'virginia beach': [36.8529, -75.9780],
    oakland: [37.8044, -122.2711],
    minneapolis: [44.9778, -93.2650],
    tulsa: [36.1540, -95.9928],
    arlington: [32.7357, -97.1081],
    wichita: [37.6872, -97.3301],
    bakersfield: [35.3733, -119.0187],
    aurora: [39.7294, -104.8319],
    anaheim: [33.8366, -117.9143],
    'santa ana': [33.7455, -117.8677],
    riverside: [33.9806, -117.3755],
    'corpus christi': [27.8006, -97.3964],
    lexington: [38.0406, -84.5037],
    pittsburgh: [40.4406, -79.9959],
    anchorage: [61.2181, -149.9003],
    stockton: [37.9577, -121.2908],
    cincinnati: [39.1031, -84.5120],
    irvine: [33.6846, -117.8265],
    newark: [40.7357, -74.1724],
    durham: [35.9940, -78.8986],
    boise: [43.6150, -116.2023],
    nashville: [36.1627, -86.7816],
    'fall river': [41.7015, -71.1550],
    whitechapel: [51.5194, -0.0610],
    'new jersey': [40.0583, -74.4057],
    ontario: [34.0392, -117.4860],
    perugia: [43.1107, 12.3908],
    algarve: [37.1028, -8.3008],
    'st. louis': [38.6270, -90.1994],
    wien: [48.2082, 16.3738],
    winnipeg: [49.8951, -97.1384],
    'new york': [40.7128, -74.0060],
    'los angeles': [34.0522, -118.2437],
    'boulder': [40.0150, -105.2705]
  };

  if (overrides[normalized]) {
    return overrides[normalized];
  }

  const fallback = hashString(location);
  const lat = ((fallback % 180) - 90) + (fallback % 7) / 10;
  const lng = ((Math.floor(fallback / 180) % 360) - 180) + (fallback % 9) / 10;
  return [Number(lat.toFixed(4)), Number(lng.toFixed(4))];
}

function renderCategoryTiles() {
  const container = document.getElementById('categoryTiles');
  const categoryTitle = document.getElementById('categoryTitle');
  const uniqueCategories = [...new Set(allCases.map((item) => item.category))];
  const tiles = ['Alle', ...uniqueCategories];
  container.innerHTML = '';
  tiles.forEach((category) => {
    const btn = document.createElement('button');
    btn.className = `category-tile ${state.selectedCategory === category ? 'active' : ''}`;
    const count = category === 'Alle' ? allCases.length : allCases.filter((item) => item.category === category).length;
    btn.innerHTML = `
      <span class="category-tile__title">${category}</span>
      <span class="category-tile__count">${count} Fälle</span>
    `;
    btn.addEventListener('click', () => {
      state.selectedCategory = category;
      state.currentView = 'categories';
      categoryTitle.textContent = category === 'Alle' ? 'Alle Fälle' : category;
      render();
      document.getElementById('categoriesView').scrollIntoView({ behavior: 'smooth' });
    });
    container.appendChild(btn);
  });
  if (categoryTitle) {
    categoryTitle.textContent = state.selectedCategory === 'Alle' ? 'Alle Fälle' : state.selectedCategory;
  }
}

function renderCaseCard(item) {
  const preview = getStoryPreview(item);
  const itemId = String(item.id);
  const isFavorite = state.favorites.has(itemId);
  const isRead = state.readCases.has(itemId);
  const imageSrc = getCaseImage(item);
  const card = document.createElement('article');
  card.className = 'case-card';
  card.innerHTML = `
    ${imageSrc ? `
      <div class="case-card__image">
        <img src="${imageSrc}" alt="${item.person || item.title}" />
        <span>${item.category}</span>
      </div>
    ` : `
      <div class="case-card__image case-card__image--no-photo">
        <span>${item.category}</span>
      </div>
    `}
    <div class="case-card__body">
      <h4>${item.title}</h4>
      <p class="case-card__preview" data-preview="${item.id}">${preview}</p>
      <button class="case-card__toggle" data-toggle="${item.id}">Mehr lesen</button>
      <div class="case-card__meta">
        <span>${item.year}</span>
        <div class="case-card__actions">
          <button class="read-btn ${isRead ? 'active' : ''}" data-id="${itemId}" aria-label="Als gelesen markieren" aria-pressed="${isRead}">Gelesen</button>
          <button class="favorite-btn ${isFavorite ? 'active' : ''}" data-id="${itemId}" aria-label="Favorit setzen" aria-pressed="${isFavorite}">♥</button>
        </div>
      </div>
    </div>
  `;

  const previewEl = card.querySelector('.case-card__preview');
  const toggleBtn = card.querySelector('.case-card__toggle');
  const favoriteBtn = card.querySelector('.favorite-btn');
  const readBtn = card.querySelector('.read-btn');

  const updateToggle = () => {
    const isExpanded = previewEl.dataset.expanded === 'true';
    previewEl.classList.toggle('expanded', isExpanded);
    previewEl.textContent = isExpanded ? item.story.replace(/\n\n/g, ' ') : preview;
    toggleBtn.textContent = isExpanded ? 'Weniger' : 'Mehr lesen';
  };

  toggleBtn.addEventListener('click', () => {
    previewEl.dataset.expanded = previewEl.dataset.expanded === 'true' ? 'false' : 'true';
    updateToggle();
  });

  favoriteBtn.addEventListener('click', () => {
    toggleFavorite(itemId);
  });

  readBtn.addEventListener('click', () => {
    toggleRead(itemId);
  });

  card.querySelector('.case-card__image').addEventListener('click', () => openCase(item.id));
  card.querySelector('h4').addEventListener('click', () => openCase(item.id));
  return card;
}

function renderHome() {
  const homeCategoryFilter = document.getElementById('homeCategoryFilter');
  const homeSortFilter = document.getElementById('homeSortFilter');
  const homeReadToggle = document.getElementById('homeReadToggle');

  const filtered = [...allCases]
    .filter((item) => {
      const matchesCategory = homeFilterState.category === 'Alle' || item.category === homeFilterState.category;
      const matchesRead = !homeFilterState.onlyRead || state.readCases.has(String(item.id));
      return matchesCategory && matchesRead;
    })
    .sort((a, b) => {
      if (homeFilterState.sort === 'oldest') {
        return Number(a.year) - Number(b.year) || Number(a.id) - Number(b.id);
      }
      return Number(b.year) - Number(a.year) || Number(b.id) - Number(a.id);
    })
    .slice(0, 6);

  const container = document.getElementById('latestCases');
  container.innerHTML = '';
  filtered.forEach((item) => container.appendChild(renderCaseCard(item)));

  if (homeCategoryFilter) {
    const uniqueCategories = ['Alle', ...new Set(allCases.map((item) => item.category))];
    const current = homeFilterState.category;
    homeCategoryFilter.innerHTML = uniqueCategories.map((category) => `<option value="${category}" ${current === category ? 'selected' : ''}>${category}</option>`).join('');
  }

  if (homeSortFilter) {
    homeSortFilter.value = homeFilterState.sort;
  }
  if (homeReadToggle) {
    homeReadToggle.classList.toggle('active', homeFilterState.onlyRead);
    homeReadToggle.textContent = homeFilterState.onlyRead ? 'Nur Gelesene (aktiv)' : 'Nur Gelesene';
  }
}

function renderCategories() {
  const filtered = getFilteredCases();
  const container = document.getElementById('categoryCases');
  container.innerHTML = '';
  filtered.forEach((item) => container.appendChild(renderCaseCard(item)));
}

function renderFavorites() {
  const favorites = getFavoriteCases();
  const container = document.getElementById('favoritesCases');
  container.innerHTML = '';
  if (!favorites.length) {
    container.innerHTML = '<p>Keine Favoriten gespeichert.</p>';
    return;
  }
  favorites.forEach((item) => container.appendChild(renderCaseCard(item)));
}

function renderSearch() {
  const query = state.searchTerm.trim();
  const filtered = getFilteredCases();
  const count = document.getElementById('searchCount');
  const container = document.getElementById('searchResults');
  const suggestionContainer = document.getElementById('searchSuggestions');

  count.textContent = `${filtered.length} Treffer`;
  container.innerHTML = '';
  filtered.forEach((item) => container.appendChild(renderCaseCard(item)));

  const suggestions = getSearchSuggestions();
  suggestionContainer.innerHTML = '';
  suggestions.forEach((item) => {
    const button = document.createElement('button');
    button.className = 'search-suggestion';
    button.textContent = item.title;
    button.addEventListener('click', () => {
      state.searchTerm = item.title;
      state.currentView = 'search';
      render();
    });
    suggestionContainer.appendChild(button);
  });

  const tagSuggestions = getTagSuggestions();
  const tagContainer = document.getElementById('searchTagSuggestions');
  if (tagContainer) {
    tagContainer.innerHTML = '';
    tagSuggestions.forEach((tag) => {
      const button = document.createElement('button');
      button.className = 'search-tag';
      button.textContent = tag;
      button.addEventListener('click', () => {
        state.searchTerm = tag;
        state.currentView = 'search';
        render();
      });
      tagContainer.appendChild(button);
    });
  }
}

function renderTimeline() {
  const container = document.getElementById('timelineContent');
  const grouped = allCases.reduce((acc, item) => {
    if (!acc[item.year]) acc[item.year] = [];
    acc[item.year].push(item);
    return acc;
  }, {});

  const years = Object.keys(grouped).sort((a, b) => Number(a) - Number(b));
  container.innerHTML = '';

  years.forEach((year) => {
    const section = document.createElement('div');
    section.className = 'timeline-year';
    section.innerHTML = `
      <div class="timeline-year__label">${year}</div>
      <div class="timeline-year__cards"></div>
    `;
    const cards = section.querySelector('.timeline-year__cards');
    grouped[year].forEach((item) => {
      cards.appendChild(renderCaseCard(item));
    });
    container.appendChild(section);
  });
}

function renderBook() {
  const container = document.getElementById('bookContent');
  const count = document.getElementById('bookCount');
  if (!container) return;

  if (!allCases.length) {
    container.innerHTML = '<p class="book-reader__empty">Keine Fälle vorhanden.</p>';
    if (count) {
      count.textContent = '0 Fälle';
    }
    return;
  }

  const total = allCases.length;
  const currentIndex = Math.max(0, Math.min(state.bookIndex, total - 1));
  const item = allCases[currentIndex];
  const storyParagraphs = item.story.split('\n\n').filter(Boolean);
  const bodyParagraphs = storyParagraphs.length ? storyParagraphs : [item.summary, item.story];
  const imageSrc = getCaseImage(item);
  const imageMarkup = imageSrc
    ? `<img class="book-reader__image" src="${imageSrc}" alt="${item.person || item.title}" />`
    : '';

  if (count) {
    count.textContent = `${currentIndex + 1} / ${total}`;
  }

  container.innerHTML = `
    <div class="book-reader__panel">
      <div class="book-reader__header">
        <div>
          <span class="book-reader__eyebrow">${item.category}</span>
          <h3>${item.title}</h3>
        </div>
        <span class="book-reader__counter">${currentIndex + 1} / ${total}</span>
      </div>
      <article class="book-reader__page" data-book-page>
        ${imageMarkup}
        <p class="book-reader__meta">${item.person} · ${item.location} · ${item.year}</p>
        <p class="book-reader__summary">${item.summary}</p>
        ${bodyParagraphs.map((paragraph) => `<p class="book-reader__text">${paragraph}</p>`).join('')}
      </article>
      <div class="book-reader__controls">
        <button class="ghost-btn" data-book-nav="prev">Zurück</button>
        <button class="ghost-btn" data-book-nav="next">Weiter</button>
      </div>
    </div>
  `;

  const swipeArea = container.querySelector('[data-book-page]');
  if (swipeArea) {
    let touchStartX = 0;
    let touchStartY = 0;

    swipeArea.addEventListener('touchstart', (event) => {
      const touch = event.touches[0];
      touchStartX = touch?.clientX || 0;
      touchStartY = touch?.clientY || 0;
    }, { passive: true });

    swipeArea.addEventListener('touchend', (event) => {
      const touch = event.changedTouches[0];
      const deltaX = (touch?.clientX || 0) - touchStartX;
      const deltaY = (touch?.clientY || 0) - touchStartY;

      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 60) {
        if (deltaX < 0) {
          state.bookIndex = (state.bookIndex + 1) % total;
        } else {
          state.bookIndex = (state.bookIndex - 1 + total) % total;
        }
        renderBook();
      }
    }, { passive: true });
  }

  container.querySelectorAll('[data-book-nav]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.bookNav === 'next') {
        state.bookIndex = (state.bookIndex + 1) % total;
      } else {
        state.bookIndex = (state.bookIndex - 1 + total) % total;
      }
      renderBook();
    });
  });
}

function setView(view) {
  state.currentView = view;
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  document.querySelectorAll('.view-section').forEach((section) => {
    section.classList.toggle('active', section.id === `${view}View`);
  });

  if (view === 'search') {
    renderSearch();
  }
  if (view === 'book') {
    renderBook();
  }
}

function render() {
  renderCategoryTiles();
  renderHome();
  renderCategories();
  renderFavorites();
  renderSearch();
  renderTimeline();
  renderBook();
  syncFavoriteButtons();
  syncReadButtons();
  updateEditorSelect();
  applyAppSettings();
  setView(state.currentView);
}

function updateEditorSelect() {
  const select = document.getElementById('editorCaseSelect');
  if (!select) return;

  const customCases = JSON.parse(localStorage.getItem('tc-custom-cases') || '[]');
  const customIds = new Set(customCases.filter((item) => item && item.id).map((item) => String(item.id)));
  const allEditable = Array.isArray(allCases)
    ? allCases.filter((item) => item && item.id !== undefined && item.id !== null)
    : [];
  const currentValue = String(editorCaseId || '');

  select.replaceChildren();

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Fall auswählen…';
  select.appendChild(placeholder);

  allEditable.forEach((item) => {
    const option = document.createElement('option');
    const optionValue = String(item.id);
    const isCustom = customIds.has(optionValue);
    option.value = optionValue;
    option.textContent = isCustom ? `${item.title} (Eigener Fall)` : item.title;
    if (optionValue === currentValue) {
      option.selected = true;
    }
    select.appendChild(option);
  });

  if (!currentValue || !allEditable.some((item) => String(item.id) === currentValue)) {
    select.value = '';
  }
}

function resetEditorForm() {
  document.getElementById('editorForm').reset();
  editorCaseId = '';
}

function getEditableCases() {
  return JSON.parse(localStorage.getItem('tc-custom-cases') || '[]');
}

function persistEditableCases(cases) {
  localStorage.setItem('tc-custom-cases', JSON.stringify(cases));
}

function loadCaseIntoEditor(caseId) {
  const normalizedId = String(caseId || '');
  const found = allCases.find((item) => String(item.id) === normalizedId);
  if (!found) return;

  editorCaseId = String(found.id);
  const form = document.getElementById('editorForm');
  if (!form) return;

  form.title.value = found.title || '';
  form.category.value = found.category || '';
  form.year.value = found.year || '';
  form.location.value = found.location || '';
  form.person.value = found.person || '';
  form.summary.value = found.summary || '';
  form.story.value = found.story || '';
  form.image.value = found.image || '';
  form.mapQuery.value = found.mapQuery || '';
  form.tags.value = Array.isArray(found.tags) ? found.tags.join(', ') : '';

  updateEditorSelect();
  const select = document.getElementById('editorCaseSelect');
  if (select) {
    select.value = normalizedId;
  }
}

function init() {
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  applyTheme();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Service worker registration failed; the app still works without it.
      });
    });
  }

  window.addEventListener('scroll', () => {
    if (scrollTopBtn) {
      const isScrollable = document.documentElement.scrollHeight > window.innerHeight + 80;
      const shouldShow = isScrollable && window.scrollY > 320;
      scrollTopBtn.classList.toggle('visible', shouldShow);
    }
  });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      if (view === 'about') {
        setView('about');
      } else {
        setView(view);
      }
    });
  });

  const editorForm = document.getElementById('editorForm');
  const editorCaseSelect = document.getElementById('editorCaseSelect');
  const editorAppTitle = document.getElementById('editorAppTitle');
  const editorHeroTitle = document.getElementById('editorHeroTitle');
  const editorHeroButton = document.getElementById('editorHeroButton');
  const editorSearchPlaceholder = document.getElementById('editorSearchPlaceholder');
  const editorNavHomeLabel = document.getElementById('editorNavHomeLabel');
  const editorNavCategoriesLabel = document.getElementById('editorNavCategoriesLabel');
  const editorNavTimelineLabel = document.getElementById('editorNavTimelineLabel');
  const editorNavFavoritesLabel = document.getElementById('editorNavFavoritesLabel');
  const editorNavSearchLabel = document.getElementById('editorNavSearchLabel');
  const editorNavBookLabel = document.getElementById('editorNavBookLabel');
  const editorLatestTitle = document.getElementById('editorLatestTitle');
  const editorCategoriesTitle = document.getElementById('editorCategoriesTitle');
  const editorTimelineTitle = document.getElementById('editorTimelineTitle');
  const editorFavoritesTitle = document.getElementById('editorFavoritesTitle');
  const editorSearchTitle = document.getElementById('editorSearchTitle');
  const editorBookTitle = document.getElementById('editorBookTitle');
  const editorAboutText = document.getElementById('editorAboutText');

  const settings = { ...settingsDefaults, ...getAppSettings() };
  editorAppTitle.value = settings.appTitle || '';
  editorHeroTitle.value = settings.heroTitle || '';
  editorHeroButton.value = settings.heroButton || '';
  editorSearchPlaceholder.value = settings.searchPlaceholder || '';
  editorNavHomeLabel.value = settings.navHomeLabel || '';
  editorNavCategoriesLabel.value = settings.navCategoriesLabel || '';
  editorNavTimelineLabel.value = settings.navTimelineLabel || '';
  editorNavFavoritesLabel.value = settings.navFavoritesLabel || '';
  editorNavSearchLabel.value = settings.navSearchLabel || '';
  editorNavBookLabel.value = settings.navBookLabel || '';
  editorLatestTitle.value = settings.latestTitle || '';
  editorCategoriesTitle.value = settings.categoriesTitle || '';
  editorTimelineTitle.value = settings.timelineTitle || '';
  editorFavoritesTitle.value = settings.favoritesTitle || '';
  editorSearchTitle.value = settings.searchTitle || '';
  editorBookTitle.value = settings.bookTitle || '';
  editorAboutText.value = settings.aboutText || '';

  document.getElementById('searchInput').addEventListener('input', (e) => {
    state.searchTerm = e.target.value;
    state.currentView = 'search';
    render();
  });

  document.getElementById('moreBtn').addEventListener('click', () => {
    document.getElementById('menuPanel').classList.toggle('open');
  });

  document.getElementById('themeToggle').addEventListener('click', () => {
    const nextTheme = document.documentElement.classList.contains('light') ? 'dark' : 'light';
    savePreferredTheme(nextTheme);
    applyTheme(nextTheme);
  });

  document.getElementById('homeCategoryFilter').addEventListener('change', (e) => {
    homeFilterState.category = e.target.value;
    render();
  });

  document.getElementById('homeSortFilter').addEventListener('change', (e) => {
    homeFilterState.sort = e.target.value;
    render();
  });

  document.getElementById('homeReadToggle').addEventListener('click', () => {
    homeFilterState.onlyRead = !homeFilterState.onlyRead;
    render();
  });

  document.getElementById('homeResetFilters').addEventListener('click', () => {
    homeFilterState = { category: 'Alle', sort: 'newest', onlyRead: false };
    render();
  });

  document.getElementById('editorBtn').addEventListener('click', () => {
    document.getElementById('codeModal').classList.add('open');
  });

  const unlockEditor = () => {
    const enteredCode = document.getElementById('editorCodeInput').value.trim();
    if (enteredCode === '22022026') {
      document.getElementById('codeModal').classList.remove('open');
      document.getElementById('editorModal').classList.add('open');
      document.getElementById('editorCodeInput').value = '';
    } else {
      alert('Falscher Code');
    }
  };

  document.getElementById('unlockEditorBtn').addEventListener('click', unlockEditor);
  document.getElementById('editorCodeInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      unlockEditor();
    }
  });
  document.querySelectorAll('[data-editor-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.editorTab;
      document.querySelectorAll('[data-editor-tab]').forEach((item) => item.classList.toggle('active', item === tab));
      document.querySelectorAll('[data-editor-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.editorPanel !== target;
      });
    });
  });

  document.getElementById('editorAddCategoryBtnInline').addEventListener('click', () => {
    document.querySelector('[data-editor-tab="settings"]').click();
    document.querySelector('[data-editor-panel="category"]').hidden = false;
  });
  editorCaseSelect.addEventListener('change', (e) => {
    const value = e.target.value;
    if (value) {
      loadCaseIntoEditor(value);
    }
  });

  document.getElementById('editorLoadBtn').addEventListener('click', () => {
    const selectedId = editorCaseSelect.value;
    if (selectedId) {
      loadCaseIntoEditor(selectedId);
    }
  });

  document.getElementById('editorSaveSettingsBtn').addEventListener('click', () => {
    const nextSettings = {
      appTitle: editorAppTitle.value.trim() || settingsDefaults.appTitle,
      heroTitle: editorHeroTitle.value.trim() || settingsDefaults.heroTitle,
      heroButton: editorHeroButton.value.trim() || settingsDefaults.heroButton,
      searchPlaceholder: editorSearchPlaceholder.value.trim() || settingsDefaults.searchPlaceholder,
      navHomeLabel: editorNavHomeLabel.value.trim() || settingsDefaults.navHomeLabel,
      navCategoriesLabel: editorNavCategoriesLabel.value.trim() || settingsDefaults.navCategoriesLabel,
      navTimelineLabel: editorNavTimelineLabel.value.trim() || settingsDefaults.navTimelineLabel,
      navFavoritesLabel: editorNavFavoritesLabel.value.trim() || settingsDefaults.navFavoritesLabel,
      navSearchLabel: editorNavSearchLabel.value.trim() || settingsDefaults.navSearchLabel,
      navBookLabel: editorNavBookLabel.value.trim() || settingsDefaults.navBookLabel,
      latestTitle: editorLatestTitle.value.trim() || settingsDefaults.latestTitle,
      categoriesTitle: editorCategoriesTitle.value.trim() || settingsDefaults.categoriesTitle,
      timelineTitle: editorTimelineTitle.value.trim() || settingsDefaults.timelineTitle,
      favoritesTitle: editorFavoritesTitle.value.trim() || settingsDefaults.favoritesTitle,
      searchTitle: editorSearchTitle.value.trim() || settingsDefaults.searchTitle,
      bookTitle: editorBookTitle.value.trim() || settingsDefaults.bookTitle,
      aboutText: editorAboutText.value.trim() || settingsDefaults.aboutText
    };
    saveAppSettings(nextSettings);
    applyAppSettings();
    alert('Einstellungen gespeichert.');
  });

  document.getElementById('editorResetSettingsBtn').addEventListener('click', () => {
    if (!confirm('Einstellungen wirklich zurücksetzen?')) return;
    localStorage.removeItem('tc-settings');
    const reset = { ...settingsDefaults };
    editorAppTitle.value = reset.appTitle;
    editorHeroTitle.value = reset.heroTitle;
    editorHeroButton.value = reset.heroButton;
    editorSearchPlaceholder.value = reset.searchPlaceholder;
    editorNavHomeLabel.value = reset.navHomeLabel;
    editorNavCategoriesLabel.value = reset.navCategoriesLabel;
    editorNavTimelineLabel.value = reset.navTimelineLabel;
    editorNavFavoritesLabel.value = reset.navFavoritesLabel;
    editorNavSearchLabel.value = reset.navSearchLabel;
    editorNavBookLabel.value = reset.navBookLabel;
    editorLatestTitle.value = reset.latestTitle;
    editorCategoriesTitle.value = reset.categoriesTitle;
    editorTimelineTitle.value = reset.timelineTitle;
    editorFavoritesTitle.value = reset.favoritesTitle;
    editorSearchTitle.value = reset.searchTitle;
    editorBookTitle.value = reset.bookTitle;
    editorAboutText.value = reset.aboutText;
    applyAppSettings();
  });

  document.getElementById('editorAddCategoryBtn').addEventListener('click', () => {
    const category = document.getElementById('editorCategoryInput').value.trim();
    if (!category) return;
    if (!categories.includes(category)) {
      categories.push(category);
      localStorage.setItem('tc-categories', JSON.stringify(categories));
      document.getElementById('editorCategoryInput').value = '';
      render();
    }
  });

  document.getElementById('editorDuplicateBtn').addEventListener('click', () => {
    const selectedId = editorCaseSelect.value;
    if (!selectedId) {
      alert('Bitte wähle zuerst einen Fall aus.');
      return;
    }
    const source = allCases.find((item) => String(item.id) === String(selectedId));
    if (!source) return;
    const duplicate = {
      ...source,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: `${source.title} (Kopie)`
    };
    const customCases = getEditableCases();
    customCases.unshift(duplicate);
    persistEditableCases(customCases);
    allCases.unshift(duplicate);
    editorCaseId = String(duplicate.id);
    updateEditorSelect();
    loadCaseIntoEditor(String(duplicate.id));
    render();
  });

  document.getElementById('editorDeleteBtn').addEventListener('click', () => {
    const selectedId = editorCaseSelect.value;
    if (!selectedId) {
      alert('Bitte wähle zuerst einen Fall aus.');
      return;
    }
    if (!confirm('Diesen Fall wirklich löschen?')) return;
    const customCases = getEditableCases().filter((item) => String(item.id) !== String(selectedId));
    persistEditableCases(customCases);
    const idToDelete = String(selectedId);
    const index = allCases.findIndex((item) => String(item.id) === idToDelete);
    if (index !== -1) {
      allCases.splice(index, 1);
    }
    resetEditorForm();
    render();
  });

  document.getElementById('editorExportBtn').addEventListener('click', () => {
    const data = JSON.stringify(getEditableCases(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'true-crime-custom-cases.json';
    anchor.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('editorImportBtn').addEventListener('click', () => {
    document.getElementById('editorImportInput').click();
  });

  document.getElementById('editorImportInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!Array.isArray(imported)) {
          throw new Error('Ungültiges Format');
        }
        const merged = [...getEditableCases(), ...imported.filter((item) => item && item.title && item.story)];
        persistEditableCases(merged);
        imported.forEach((item) => {
          if (item && item.title && item.story) {
            allCases.unshift({
              ...item,
              id: item.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
            });
          }
        });
        e.target.value = '';
        render();
      } catch (error) {
        alert('Import fehlgeschlagen: ' + error.message);
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('editorResetBtn').addEventListener('click', () => {
    if (!confirm('Alle eigenen Fälle wirklich löschen?')) return;
    const customCases = getEditableCases();
    const customIds = new Set(customCases.map((item) => String(item.id)));
    localStorage.removeItem('tc-custom-cases');
    for (let i = allCases.length - 1; i >= 0; i -= 1) {
      if (customIds.has(String(allCases[i].id))) {
        allCases.splice(i, 1);
      }
    }
    resetEditorForm();
    render();
  });

  editorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const title = formData.get('title')?.trim();
    const category = formData.get('category')?.trim();
    const year = Number(formData.get('year'));
    const location = formData.get('location')?.trim();
    const person = formData.get('person')?.trim();
    const summary = formData.get('summary')?.trim();
    const story = formData.get('story')?.trim();
    const image = formData.get('image')?.trim();
    const mapQuery = formData.get('mapQuery')?.trim();
    const tags = formData.get('tags')?.trim();

    if (!title || !category || !year || !location || !person || !summary || !story) {
      alert('Bitte alle Felder ausfüllen.');
      return;
    }

    const updatedCase = {
      id: editorCaseId || `custom-${Date.now()}`,
      title,
      category,
      year,
      location,
      person,
      summary,
      story,
      image: image || undefined,
      mapQuery: mapQuery || undefined,
      tags: tags ? tags.split(',').map((tag) => tag.trim()).filter(Boolean) : []
    };

    const customCases = getEditableCases();
    const existingIndex = customCases.findIndex((item) => String(item.id) === String(updatedCase.id));
    if (existingIndex !== -1) {
      customCases[existingIndex] = updatedCase;
    } else {
      customCases.unshift(updatedCase);
    }
    persistEditableCases(customCases);

    const allIndex = allCases.findIndex((item) => String(item.id) === String(updatedCase.id));
    if (allIndex !== -1) {
      allCases[allIndex] = updatedCase;
    } else {
      allCases.unshift(updatedCase);
    }

    editorCaseId = String(updatedCase.id);
    e.target.reset();
    updateEditorSelect();
    state.selectedCategory = 'Alle';
    state.currentView = 'home';
    document.getElementById('editorModal').classList.remove('open');
    render();
  });

  document.getElementById('closeCodeModal').addEventListener('click', () => {
    document.getElementById('codeModal').classList.remove('open');
  });

  document.getElementById('closeEditorModal').addEventListener('click', () => {
    document.getElementById('editorModal').classList.remove('open');
  });

  document.getElementById('closeModal').addEventListener('click', closeModal);
  document.getElementById('caseModal').addEventListener('click', (e) => {
    if (e.target.id === 'caseModal') closeModal();
  });

  document.getElementById('codeModal').addEventListener('click', (e) => {
    if (e.target.id === 'codeModal') {
      document.getElementById('codeModal').classList.remove('open');
    }
  });

  document.getElementById('editorModal').addEventListener('click', (e) => {
    if (e.target.id === 'editorModal') {
      document.getElementById('editorModal').classList.remove('open');
    }
  });

  render();
}

init();
