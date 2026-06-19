// Cache DOM Elements
const galleryGrid = document.getElementById('galleryGrid');
const cards = document.querySelectorAll('.gallery-card');
const filterButtons = document.querySelectorAll('.filter-btn');

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCategory = document.getElementById('lightboxCategory');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxCounter = document.getElementById('lightboxCounter');

const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');

const slideshowToggle = document.getElementById('slideshowToggle');
const playIcon = slideshowToggle.querySelector('.play-icon');
const pauseIcon = slideshowToggle.querySelector('.pause-icon');
const timerProgress = document.getElementById('timerProgress');
const themeToggleBtn = document.getElementById('themeToggleBtn');

// Active State Variables
let activeFilter = 'all';
let filteredCards = [];
let currentCardIndex = 0;
let slideshowInterval = null;
let isSlideshowPlaying = false;
const slideshowDuration = 3000; // 3 seconds per slide

/* ==========================================
   Theme Management
   ========================================== */
const initTheme = () => {
    const savedTheme = localStorage.getItem('theme') || 
        (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', savedTheme);
};

themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
});

// Initialize Theme
initTheme();

/* ==========================================
   Image Filtering Engine
   ========================================== */
const updateFilteredCards = () => {
    filteredCards = Array.from(cards).filter(card => !card.classList.contains('hidden'));
};

const filterGallery = (filterValue) => {
    activeFilter = filterValue;
    
    cards.forEach(card => {
        const category = card.getAttribute('data-category');
        
        if (activeFilter === 'all' || category === activeFilter) {
            card.classList.remove('hidden');
            // Reset animation to trigger card reappear effect
            card.style.animation = 'none';
            void card.offsetWidth; // Trigger reflow
            card.style.animation = 'cardAppear 0.5s cubic-bezier(0.25, 1, 0.5, 1) forwards';
        } else {
            card.classList.add('hidden');
        }
    });
    
    updateFilteredCards();
};

// Bind filter button clicks
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        // Toggle active button UI
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        filterGallery(btn.getAttribute('data-filter'));
    });
});

// Initialize filter deck
updateFilteredCards();

/* ==========================================
   Lightbox Navigation & Controls
   ========================================== */
const openLightbox = (index) => {
    currentCardIndex = index;
    showSlide();
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
};

const closeLightbox = () => {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    stopSlideshow();
};

const showSlide = () => {
    const activeCard = filteredCards[currentCardIndex];
    if (!activeCard) return;
    
    const imgEl = activeCard.querySelector('img');
    const tagText = activeCard.querySelector('.card-tag').textContent;
    const titleText = activeCard.querySelector('.card-title').textContent;
    
    // Set lightbox values
    lightboxImg.src = imgEl.src;
    lightboxImg.alt = imgEl.alt;
    lightboxCategory.textContent = tagText;
    lightboxTitle.textContent = titleText;
    lightboxCounter.textContent = `${currentCardIndex + 1} of ${filteredCards.length}`;
};

const nextSlide = () => {
    if (filteredCards.length <= 1) return;
    currentCardIndex = (currentCardIndex + 1) % filteredCards.length;
    showSlide();
    
    // Reset timer progress bar if slideshow is active
    if (isSlideshowPlaying) {
        restartSlideshowTimer();
    }
};

const prevSlide = () => {
    if (filteredCards.length <= 1) return;
    currentCardIndex = (currentCardIndex - 1 + filteredCards.length) % filteredCards.length;
    showSlide();
    
    // Reset timer progress bar if slideshow is active
    if (isSlideshowPlaying) {
        restartSlideshowTimer();
    }
};

// Click handler on gallery cards
cards.forEach(card => {
    card.addEventListener('click', () => {
        const index = filteredCards.indexOf(card);
        if (index !== -1) {
            openLightbox(index);
        }
    });
});

// Lightbox navigation bindings
lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', prevSlide);
lightboxNext.addEventListener('click', nextSlide);

// Close on backdrop overlay click
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
        closeLightbox();
    }
});

/* ==========================================
   Slideshow Autoplay Controller
   ========================================== */
const startSlideshow = () => {
    isSlideshowPlaying = true;
    playIcon.style.display = 'none';
    pauseIcon.style.display = 'block';
    
    // Start progress bar animation
    timerProgress.classList.add('running');
    
    slideshowInterval = setInterval(() => {
        nextSlide();
    }, slideshowDuration);
};

const stopSlideshow = () => {
    isSlideshowPlaying = false;
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
    
    // Reset progress bar animation
    timerProgress.classList.remove('running');
    
    if (slideshowInterval) {
        clearInterval(slideshowInterval);
        slideshowInterval = null;
    }
};

const restartSlideshowTimer = () => {
    // Stop the progress animation and clear interval
    timerProgress.classList.remove('running');
    void timerProgress.offsetWidth; // Force Reflow
    
    if (slideshowInterval) {
        clearInterval(slideshowInterval);
    }
    
    // Re-start progress bar and interval
    timerProgress.classList.add('running');
    slideshowInterval = setInterval(() => {
        nextSlide();
    }, slideshowDuration);
};

slideshowToggle.addEventListener('click', () => {
    if (isSlideshowPlaying) {
        stopSlideshow();
    } else {
        startSlideshow();
    }
});

/* ==========================================
   Keyboard Shortcuts & Accessibility
   ========================================== */
window.addEventListener('keydown', (e) => {
    // If lightbox is inactive, ignore keyboard shortcuts
    if (!lightbox.classList.contains('active')) return;
    
    if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
    } else if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
    } else if (e.key === ' ') {
        // Spacebar toggles slideshow
        e.preventDefault();
        if (isSlideshowPlaying) {
            stopSlideshow();
        } else {
            startSlideshow();
        }
    }
});
