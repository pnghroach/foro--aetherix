const starfield = document.querySelector('.starfield');
const starCount = 120;
const storageKey = 'aetherixForumData';

const defaultThreads = [
  {
    id: '01',
    category: 'Misiones',
    title: 'Optimización de las suites de gravedad cero',
    description: 'Discute ideas para mejorar comodidad y sonido en las cápsulas de lujo.',
    author: 'Nova_Architect',
    createdAt: 'Hace 2h',
    posts: [
      { author: 'Nova_Architect', text: 'En la última misión noté que el ruido del sistema de refrigeración se siente demasiado cerca de las cabinas.', time: 'Hace 2h' },
      { author: 'Astra_Command', text: 'Podemos usar paneles acústicos holográficos y un sistema de ventilación direccionable.', time: 'Hace 1h' }
    ]
  },
  {
    id: '02',
    category: 'Hotel',
    title: 'Evento de lanzamiento: Noche Nebular',
    description: 'Detalles del cronograma, invitados VIP y transmisión en vivo.',
    author: 'Luna_Mod',
    createdAt: 'Hace 1d',
    posts: [
      { author: 'Luna_Mod', text: 'La noche nebular necesita una ruta de invitados, un holograma central y una lista de interacción.', time: 'Hace 1d' },
      { author: 'PixelVoyager', text: 'Recomiendo añadir un chat en vivo para visualizar ideas del público en tiempo real.', time: 'Hace 20h' }
    ]
  },
  {
    id: '03',
    category: 'Comunidad',
    title: 'Guía de roles para la tripulación',
    description: 'Organiza puestos, responsabilidades y permisos dentro del hotel espacial.',
    author: 'StellarGuide',
    createdAt: 'Hace 5h',
    posts: [
      { author: 'StellarGuide', text: 'Debemos definir claramente quién maneja la recepción, la seguridad y la logística de misiones.', time: 'Hace 5h' },
      { author: 'OrbitForge', text: 'Sugiero crear insignias de rol para facilitar la identificación en misiones cruzadas.', time: 'Hace 3h' }
    ]
  },
  {
    id: '04',
    category: 'Arte',
    title: 'Iluminación neon para lounges temáticos',
    description: 'Comparte inspiraciones y renders de ambientes luminosos.',
    author: 'CelesteDraft',
    createdAt: 'Hace 4h',
    posts: [
      { author: 'CelesteDraft', text: 'Estoy pensando en un esquema dual entre magenta y cian con destellos orbitales.', time: 'Hace 4h' }
    ]
  },
  {
    id: '05',
    category: 'Soporte',
    title: 'Bug: Pantalla de reservación no responde',
    description: 'Al reservar una suite, el botón de confirmación se bloquea en la animación.',
    author: 'OrbitForge',
    createdAt: 'Hace 30m',
    posts: [
      { author: 'OrbitForge', text: 'El problema ocurre cuando el usuario selecciona habitación de gravedad cero y pulsa confirmar.', time: 'Hace 30m' }
    ]
  }
];

const defaultFeatured = {
  Misiones: { threadId: '01', note: 'Tema destacado del staff' },
  Hotel: { threadId: '02', note: 'Evento premium' },
  Comunidad: { threadId: '03', note: 'Guía oficial' },
  Arte: { threadId: '04', note: 'Referente creativo' },
  Soporte: { threadId: '05', note: 'Reporte urgente' }
};

const data = {
  threads: [],
  featured: {}
};

function loadData() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    data.threads = defaultThreads;
    data.featured = defaultFeatured;
    return;
  }

  const parsed = JSON.parse(saved);
  if (Array.isArray(parsed)) {
    data.threads = parsed;
    data.featured = defaultFeatured;
  } else {
    data.threads = parsed.threads || defaultThreads;
    data.featured = parsed.featured || defaultFeatured;
  }
}

function saveData() {
  localStorage.setItem(storageKey, JSON.stringify({
    threads: data.threads,
    featured: data.featured
  }));
}

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function getThreadById(id) {
  return data.threads.find(thread => thread.id === id);
}

function getFeaturedThreads(category) {
  if (!category || category === 'all') {
    return Object.entries(data.featured)
      .map(([categoryKey, featuredData]) => {
        const thread = getThreadById(featuredData.threadId);
        return thread ? { ...thread, category: categoryKey, note: featuredData.note } : null;
      })
      .filter(Boolean);
  }

  const featuredData = data.featured[category];
  const threads = [];
  if (featuredData) {
    const thread = getThreadById(featuredData.threadId);
    if (thread) threads.push({ ...thread, category, note: featuredData.note });
  }

  if (!threads.length) {
    threads.push(...data.threads.filter(thread => thread.category === category).slice(0, 2));
  }

  return threads;
}

function renderFeaturedList() {
  const featuredListElement = document.getElementById('featured-list');
  if (!featuredListElement) return;

  const pageCategory = document.body.dataset.category || 'all';
  const featuredItems = getFeaturedThreads(pageCategory);

  featuredListElement.innerHTML = featuredItems.map(thread => `
    <a href="thread.html?id=${thread.id}" class="featured-card">
      <div class="featured-tag">Destacado</div>
      <h4>${thread.title}</h4>
      <p>${thread.description}</p>
      <small>${thread.category} · ${thread.posts.length} respuestas</small>
      ${thread.note ? `<small>${thread.note}</small>` : ''}
    </a>
  `).join('');

  if (!featuredItems.length) {
    featuredListElement.innerHTML = '<p class="no-results">No hay temas destacados aún.</p>';
  }
}

function setActiveNavLink() {
  const path = window.location.pathname.split('/').pop();
  document.querySelectorAll('nav a').forEach(link => {
    const href = link.getAttribute('href');
    const isActive = href === path || (href === 'forum.html' && path === '');
    link.classList.toggle('active', isActive);
  });
}

function renderAdminList() {
  const adminFeaturedList = document.getElementById('admin-featured-list');
  if (!adminFeaturedList) return;

  adminFeaturedList.innerHTML = Object.keys(data.featured).map(category => {
    const featured = data.featured[category];
    const thread = featured ? getThreadById(featured.threadId) : null;
    return `
      <a class="admin-featured-link" href="${thread ? `thread.html?id=${thread.id}` : '#'}">
        <div><strong>${category}</strong> ${thread ? `- ${thread.title}` : '- Sin destacado'}</div>
        ${featured && featured.note ? `<small>${featured.note}</small>` : ''}
      </a>
    `;
  }).join('');
}

function initAdminPage() {
  const adminForm = document.getElementById('featured-admin-form');
  if (!adminForm) return;

  const categorySelect = adminForm.querySelector('[name="category"]');
  const threadSelect = adminForm.querySelector('[name="threadId"]');
  const noteInput = adminForm.querySelector('[name="note"]');
  if (!categorySelect || !threadSelect || !noteInput) return;

  const categories = [...new Set(data.threads.map(thread => thread.category))].sort();
  categorySelect.innerHTML = categories.map(category => `<option value="${category}">${category}</option>`).join('');

  function updateThreadOptions() {
    const category = categorySelect.value;
    const threads = data.threads.filter(thread => thread.category === category);
    threadSelect.innerHTML = threads.map(thread => `<option value="${thread.id}">${thread.title}</option>`).join('');
    const featured = data.featured[category];
    if (featured && threads.some(thread => thread.id === featured.threadId)) {
      threadSelect.value = featured.threadId;
    }
    noteInput.value = featured ? featured.note : '';
  }

  categorySelect.addEventListener('change', updateThreadOptions);
  updateThreadOptions();

  adminForm.addEventListener('submit', event => {
    event.preventDefault();
    const category = categorySelect.value;
    const threadId = threadSelect.value;
    const note = noteInput.value.trim();
    if (!threadId) return;
    data.featured[category] = { threadId, note };
    saveData();
    renderAdminList();
    renderFeaturedList();
  });

  const clearButton = document.getElementById('clear-featured');
  if (clearButton) {
    clearButton.addEventListener('click', () => {
      const category = categorySelect.value;
      delete data.featured[category];
      saveData();
      updateThreadOptions();
      renderAdminList();
      renderFeaturedList();
    });
  }

  renderAdminList();
}

function initStarfield() {
  if (!starfield) return;
  for (let i = 0; i < starCount; i++) {
    const star = document.createElement('div');
    const size = Math.random() * 2 + 1;
    const position = { x: Math.random() * 100, y: Math.random() * 100 };
    const delay = Math.random() * 10;

    star.className = 'star';
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${position.x}%`;
    star.style.top = `${position.y}%`;
    star.style.animationDelay = `-${delay}s`;
    starfield.appendChild(star);
  }
}

function renderThreadList() {
  const threadListElement = document.getElementById('thread-list');
  if (!threadListElement) return;

  const pageCategory = document.body.dataset.category;
  const activeButton = document.querySelector('.filter-btn.active');
  const categoryFilter = pageCategory || (activeButton ? activeButton.dataset.category : 'all');
  const threads = data.threads.filter(thread => categoryFilter === 'all' || thread.category === categoryFilter);

  threadListElement.innerHTML = threads.map(thread => `
    <a href="thread.html?id=${thread.id}" class="thread-link">
      <h4>${thread.title}</h4>
      <p>${thread.description}</p>
      <span>${thread.posts.length} respuestas · ${thread.createdAt}</span>
    </a>
  `).join('');

  if (!threads.length) {
    threadListElement.innerHTML = '<p class="no-results">No hay hilos en esta categoría. Crea uno nuevo.</p>';
  }
}

function initForumPage() {
  const pageCategory = document.body.dataset.category;
  const filterButtons = document.querySelectorAll('.filter-btn');
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      renderThreadList();
    });
  });

  if (pageCategory) {
    const categoryTitle = document.querySelector('.hero-copy h2');
    if (categoryTitle) categoryTitle.textContent = `Temas en ${pageCategory}`;
    const categoryIntro = document.querySelector('.intro');
    if (categoryIntro) categoryIntro.textContent = `Categoría: ${pageCategory}`;
  }

  renderFeaturedList();
  renderThreadList();
}

function initThreadPage() {
  const threadDetail = document.getElementById('thread-detail');
  const postsContainer = document.getElementById('posts-container');
  const commentForm = document.getElementById('comment-form');
  const commentText = document.getElementById('comment-text');
  const categoryLabel = document.getElementById('thread-category');
  const titleLabel = document.getElementById('thread-title-card');
  const metaLabel = document.getElementById('thread-meta-card');
  const heroTitle = document.getElementById('hero-thread-title');
  const heroMeta = document.getElementById('hero-thread-meta');

  if (!threadDetail || !postsContainer || !commentForm || !commentText || !categoryLabel || !titleLabel || !metaLabel) return;

  const threadId = getQueryParam('id');
  const thread = getThreadById(threadId);
  if (!thread) {
    threadDetail.innerHTML = '<p class="no-results">Hilo no encontrado. Regresa al foro para seleccionar uno válido.</p>';
    return;
  }

  categoryLabel.textContent = thread.category;
  titleLabel.textContent = thread.title;
  metaLabel.textContent = `Iniciado por ${thread.author} · ${thread.createdAt}`;
  if (heroTitle) heroTitle.textContent = thread.title;
  if (heroMeta) heroMeta.textContent = `Iniciado por ${thread.author} · ${thread.createdAt}`;
  postsContainer.innerHTML = thread.posts.map(post => `
    <article class="post-card">
      <div class="post-meta"><strong>${post.author}</strong><span>${post.time}</span></div>
      <p>${post.text}</p>
    </article>
  `).join('');

  commentForm.addEventListener('submit', event => {
    event.preventDefault();
    const text = commentText.value.trim();
    if (!text) return;
    thread.posts.push({ author: 'AetherixUser', text, time: 'Ahora' });
    saveData();
    commentText.value = '';
    initThreadPage();
  });
}

function initNewThreadPage() {
  const newThreadForm = document.getElementById('new-thread-form');
  if (!newThreadForm) return;

  const selectedCategory = getQueryParam('category');
  const bugMode = getQueryParam('bug');
  if (selectedCategory) {
    newThreadForm.category.value = selectedCategory;
  }

  if (bugMode === '1') {
    newThreadForm.title.value = 'Bug report: ';
    newThreadForm.category.value = 'Soporte';
  }

  newThreadForm.addEventListener('submit', event => {
    event.preventDefault();
    const formData = new FormData(newThreadForm);
    const title = formData.get('title').trim();
    const category = formData.get('category');
    const message = formData.get('message').trim();
    if (!title || !message) return;

    const threadId = String(Date.now());
    const newThread = {
      id: threadId,
      category,
      title,
      description: message,
      author: 'AetherixUser',
      createdAt: 'Ahora',
      posts: [{ author: 'AetherixUser', text: message, time: 'Ahora' }]
    };

    data.threads.unshift(newThread);
    saveData();
    window.location.href = `thread.html?id=${threadId}`;
  });
}

function initIndexPage() {
  // Index page does not require additional logic beyond starfield.
}

window.addEventListener('mousemove', event => {
  const x = (event.clientX / window.innerWidth - 0.5) * 18;
  const y = (event.clientY / window.innerHeight - 0.5) * 18;
  document.body.style.transform = `translate3d(${x}px, ${y}px, 0)`;
});

(function initialize() {
  loadData();
  initStarfield();
  if (document.getElementById('thread-list')) initForumPage();
  if (document.getElementById('thread-detail')) initThreadPage();
  if (document.getElementById('new-thread-form') && document.body.dataset.page !== 'admin') initNewThreadPage();
  if (document.getElementById('featured-admin-form')) initAdminPage();
  if (!document.getElementById('thread-list') && !document.getElementById('thread-detail') && !document.getElementById('new-thread-form') && !document.getElementById('featured-admin-form')) initIndexPage();
})();

const style = document.createElement('style');
style.textContent = `
.star {
  position: absolute;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 50%;
  opacity: 0.9;
  filter: blur(0.5px);
  animation: shimmer 4s infinite ease-in-out;
}

@keyframes shimmer {
  0%, 100% { opacity: 0.8; transform: scale(1); }
  50% { opacity: 0.15; transform: scale(1.4); }
}
`;
document.head.appendChild(style);
