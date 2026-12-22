/**
 * SDSF ONE - School of Data Science & Forecasting
 * Frontend Application Interactivity Script
 */

function setupFlyerDialog() {
  const links = document.querySelectorAll('[data-flyer]');
  if (!links.length || !window.HTMLDialogElement) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'flyer-dialog';
  dialog.setAttribute('aria-labelledby', 'notice-image-title');
  dialog.innerHTML = `
    <form method="dialog">
      <strong id="notice-image-title"></strong>
      <button type="button" class="flyer-zoom" aria-label="Zoom in" title="Zoom in">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6"/><path class="zoom-plus" d="M10 7v6"/>
        </svg>
      </button>
      <button aria-label="Close notice" title="Close notice" autofocus>
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
      </button>
    </form>
    <div class="flyer-viewport">
      <img width="1728" height="2304" alt="">
    </div>`;
  document.body.append(dialog);
  const viewport = dialog.querySelector('.flyer-viewport');
  const zoom = dialog.querySelector('.flyer-zoom');
  const poster = viewport.querySelector('img');
  function setZoom(enlarged, x = 0, y = 0) {
    dialog.classList.toggle('enlarged', enlarged);
    zoom.title = enlarged ? 'Zoom out' : 'Zoom in';
    zoom.setAttribute('aria-label', zoom.title);
    viewport.scrollTo(x * poster.clientWidth - viewport.clientWidth / 2,
                      y * poster.clientHeight - viewport.clientHeight / 2);
  }
  zoom.onclick = () => setZoom(!dialog.classList.contains('enlarged'));
  poster.onclick = event => setZoom(!dialog.classList.contains('enlarged'),
    event.offsetX / poster.clientWidth, event.offsetY / poster.clientHeight);
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };
  links.forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    dialog.querySelector('strong').textContent = link.dataset.flyer || 'Admissions · Jan 2027';
    poster.alt = link.dataset.flyer ? link.textContent.trim() :
      'SDSF January 2027 bi-annual admissions. Limited seats available for M.Sc., M.Tech. and MBA programmes.';
    poster.src = link.href;
    dialog.showModal();
    setZoom(false);
  }));
}

document.addEventListener('DOMContentLoaded', function () {
  setupFlyerDialog();
  initClock();
  initNoticeData();
  initCategoryFromUrl();
  initPlacementGallery();
  if (document.getElementById('ttFilterCourse')) filterTimetable();
});

function filterTimetable() {
  const course = document.getElementById('ttFilterCourse').value;
  const sem = document.getElementById('ttFilterSem').value;
  let count = 0;
  document.querySelectorAll('.tt-section').forEach(section => {
    let matches = 0;
    section.querySelectorAll('.tt-semester').forEach(block => {
      block.hidden = (course !== 'all' && block.dataset.course !== course) ||
                     (sem !== 'all' && block.dataset.sem !== sem);
      if (!block.hidden) matches++;
    });
    section.hidden = matches === 0;
    count += matches;
  });
  document.getElementById('ttEmpty').hidden = count > 0;
}

function resetTimetableFilter() {
  const courseSelect = document.getElementById('ttFilterCourse');
  const semSelect = document.getElementById('ttFilterSem');
  if (courseSelect) courseSelect.value = 'all';
  if (semSelect) semSelect.value = 'all';
  filterTimetable();
}

function initCategoryFromUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  const cat = urlParams.get('category');
  if (cat) {
    const matchBtn = document.querySelector(`.sec-nav-link[data-category="${cat}"]`);
    filterByCategory(cat, matchBtn);
  }
}

// Live Campus Clock updater (Matches SDSF Chronicle theme in Image 2)
function initClock() {
  function updateTime() {
    const now = new Date();
    
    // Time formatted as HH:MM:SS
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const clockEl = document.getElementById('masthead-live-clock');
    if (clockEl) {
      clockEl.textContent = `${hours}:${minutes}:${seconds}`;
    }

    // Day of the week
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const dayEl = document.getElementById('masthead-day');
    if (dayEl) {
      dayEl.textContent = days[now.getDay()];
    }

    // Full Date String
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateStrEl = document.getElementById('live-date-str');
    if (dateStrEl) {
      dateStrEl.textContent = now.toLocaleDateString('en-US', options);
    }
  }

  updateTime();
  setInterval(updateTime, 1000);
}

// Notice modal data lookup
let noticesCache = [];

function initNoticeData() {
  const items = document.querySelectorAll('.clean-notice-card, .notice-card-item');
  noticesCache = [];
  items.forEach(el => {
    noticesCache.push({
      element: el,
      id: el.getAttribute('data-id'),
      category: el.getAttribute('data-category'),
      title: el.querySelector('.clean-notice-title, .notice-main-title')?.textContent.trim() || '',
      desc: el.querySelector('.notice-description')?.textContent.trim() || '',
      author: el.querySelector('.notice-author')?.textContent.trim() || 'SDSF Academic Controller',
      date: el.querySelector('.notice-date')?.textContent.trim() || 'November 2026',
      badge: el.querySelector('.clean-notice-badge, .badge-pill')?.textContent.trim() || ''
    });
  });
}

// Topic & Category Filtering
function filterByCategory(category, clickedElement) {
  // Update sidebar active classes
  document.querySelectorAll('.sec-nav-link').forEach(link => link.classList.remove('active'));
  if (clickedElement) {
    clickedElement.classList.add('active');
  }

  // Also sync top chips if matching
  document.querySelectorAll('.topic-chip').forEach(chip => {
    chip.classList.toggle('active', chip.textContent.toLowerCase().includes(category) || (category === 'all' && chip.textContent.includes('All')));
  });

  applyFilters(category, document.getElementById('live-notices-search')?.value || '');
}

function filterByTopic(topic, clickedChip) {
  document.querySelectorAll('.topic-chip').forEach(c => c.classList.remove('active'));
  if (clickedChip) {
    clickedChip.classList.add('active');
  }

  // Also sync left sidebar if matching
  document.querySelectorAll('.sec-nav-link').forEach(link => {
    const cat = link.getAttribute('data-category');
    link.classList.toggle('active', cat === topic);
  });

  applyFilters(topic, document.getElementById('live-notices-search')?.value || '');
}

function handleLiveSearch(query) {
  const activeSidebar = document.querySelector('.sec-nav-link.active');
  const activeCategory = activeSidebar ? activeSidebar.getAttribute('data-category') : 'all';
  applyFilters(activeCategory, query);
}

function triggerSearch() {
  const query = document.getElementById('live-notices-search')?.value || '';
  handleLiveSearch(query);
}

function applyFilters(category, query) {
  const q = query.toLowerCase().trim();
  let visibleCount = 0;

  noticesCache.forEach(item => {
    const matchesCat = (category === 'all' || !category || item.category === category);
    const matchesQuery = (!q || item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.author.toLowerCase().includes(q));

    if (matchesCat && matchesQuery) {
      item.element.style.display = 'block';
      visibleCount++;
    } else {
      item.element.style.display = 'none';
    }
  });

  // Update counter badge on header if present
  const countBadge = document.querySelector('.total-notices-pill');
  if (countBadge) {
    countBadge.textContent = visibleCount;
  }
}

// Login Modal
function openLoginModal() {
  const modal = document.getElementById('loginModal');
  if (modal) modal.classList.add('active');
}

function closeLoginModal() {
  const modal = document.getElementById('loginModal');
  if (modal) modal.classList.remove('active');
}

function handleLoginSubmit(e) {
  e.preventDefault();
  alert('Redirecting to DAVV Takshila Single Sign-On (SSO) Authentication Portal...');
  closeLoginModal();
}

// Notice Details Modal
function toggleNoticeModal(id) {
  const notice = noticesCache.find(n => String(n.id) === String(id));
  if (!notice) return;

  const modal = document.getElementById('noticeDetailsModal');
  const title = document.getElementById('modalNoticeTitle');
  const meta = document.getElementById('modalNoticeMeta');
  const body = document.getElementById('modalNoticeBody');

  if (title) title.textContent = notice.title;
  if (meta) meta.innerHTML = `<strong>Issued By:</strong> ${notice.author} &bull; <strong>Status:</strong> Active Circular`;
  if (body) body.textContent = notice.desc || 'Official academic circular document uploaded. You can view or download the authorized notification PDF below.';

  if (modal) modal.classList.add('active');
}

function closeNoticeModal() {
  const modal = document.getElementById('noticeDetailsModal');
  if (modal) modal.classList.remove('active');
}

// Close modals when clicking backdrop
window.onclick = function (event) {
  if (event.target.classList.contains('modal-overlay')) {
    event.target.classList.remove('active');
  }
};

function showCoordinators() {
  alert('Class Coordinators (SDSF DAVV):\n1. M.Sc. Data Science: Dr. Ajay Kumar\n2. M.Tech AI & Data Science: Dr. Preeti Saxena\n3. M.Tech Executive: Dr. V. B. Gupta\nContact: coordinator-sdsf@dauniv.ac.in');
}

// Placement poster and campus photo viewer
function initPlacementGallery() {
  const viewer = document.getElementById('placementLightbox');
  if (!viewer) return;

  const title = document.getElementById('placementLightboxTitle');
  const count = document.getElementById('placementLightboxCount');
  const image = document.getElementById('placementLightboxImage');
  const thumbnails = document.getElementById('placementLightboxThumbnails');
  const previousButton = viewer.querySelector('[data-gallery-prev]');
  const nextButton = viewer.querySelector('[data-gallery-next]');
  let galleryItems = [];
  let activeIndex = 0;
  let previousFocus = null;

  function renderGallery() {
    const item = galleryItems[activeIndex];
    if (!item) return;
    image.src = item.src;
    image.alt = item.alt || title.textContent;
    count.textContent = `${activeIndex + 1} / ${galleryItems.length}`;
    title.textContent = viewer.dataset.galleryTitle || '';
    thumbnails.replaceChildren();
    thumbnails.hidden = galleryItems.length < 2;
    previousButton.classList.toggle('is-hidden', galleryItems.length < 2);
    nextButton.classList.toggle('is-hidden', galleryItems.length < 2);

    galleryItems.forEach((galleryItem, index) => {
      const thumbnail = document.createElement('button');
      thumbnail.type = 'button';
      thumbnail.className = 'placement-lightbox-thumbnail';
      thumbnail.classList.toggle('active', index === activeIndex);
      thumbnail.setAttribute('aria-label', `View image ${index + 1} of ${galleryItems.length}`);
      thumbnail.setAttribute('aria-current', index === activeIndex ? 'true' : 'false');
      const thumbnailImage = document.createElement('img');
      thumbnailImage.src = galleryItem.src;
      thumbnailImage.alt = '';
      thumbnail.appendChild(thumbnailImage);
      thumbnail.addEventListener('click', () => {
        activeIndex = index;
        renderGallery();
        thumbnails.querySelector('.active')?.focus();
      });
      thumbnails.appendChild(thumbnail);
    });
    thumbnails.querySelector('.active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function openGallery(trigger) {
    previousFocus = trigger;
    viewer.dataset.galleryTitle = trigger.dataset.galleryTitle || 'Campus Gallery';
    if (trigger.dataset.galleryScope === 'orange') {
      const sourceItems = trigger.closest('.placement-story-card')?.querySelectorAll('[data-gallery-item]') || [];
      galleryItems = Array.from(sourceItems, source => ({
        src: source.dataset.gallerySrc,
        alt: source.dataset.galleryAlt || ''
      }));
    } else {
      galleryItems = [{
        src: trigger.dataset.gallerySrc,
        alt: trigger.dataset.galleryAlt || viewer.dataset.galleryTitle
      }];
    }
    galleryItems = galleryItems.filter(item => item.src);
    if (!galleryItems.length) return;

    activeIndex = 0;
    viewer.hidden = false;
    viewer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('placement-gallery-open');
    renderGallery();
    viewer.querySelector('[data-gallery-close]:not(.placement-lightbox-backdrop)')?.focus();
  }

  function closeGallery() {
    viewer.hidden = true;
    viewer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('placement-gallery-open');
    image.removeAttribute('src');
    if (document.fullscreenElement === viewer) document.exitFullscreen?.();
    previousFocus?.focus();
  }

  function showImage(offset) {
    if (!galleryItems.length) return;
    activeIndex = (activeIndex + offset + galleryItems.length) % galleryItems.length;
    renderGallery();
  }

  document.addEventListener('click', event => {
    const openButton = event.target.closest('[data-gallery-open]');
    if (openButton) {
      openGallery(openButton);
      return;
    }
    if (event.target.closest('[data-gallery-close]')) closeGallery();
    if (event.target.closest('[data-gallery-prev]')) showImage(-1);
    if (event.target.closest('[data-gallery-next]')) showImage(1);
    if (event.target.closest('[data-gallery-fullscreen]')) {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else viewer.requestFullscreen?.();
    }
  });

  document.addEventListener('keydown', event => {
    if (viewer.hidden) return;
    if (event.key === 'Escape') closeGallery();
    if (event.key === 'ArrowLeft') showImage(-1);
    if (event.key === 'ArrowRight') showImage(1);
  });
}
