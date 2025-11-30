// Language management
let currentLanguage = localStorage.getItem('language') || 'en';
const _savedDark = localStorage.getItem('darkMode');
let isDarkMode = (_savedDark === null) ? true : (_savedDark === 'true');

// Initialize language and theme on page load
document.addEventListener('DOMContentLoaded', () => {
    setLanguage(currentLanguage);
    initializeDarkMode();
    setupEventListeners();
});

// Initialize dark mode
function initializeDarkMode() {
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        updateThemeButton();
    }
}

// Update theme button icon
function updateThemeButton() {
    const themeBtn = document.getElementById('theme-toggle');
    if (!themeBtn) return;
    themeBtn.textContent = isDarkMode ? '☀️' : '🌙';
}

// Toggle dark mode
function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    localStorage.setItem('darkMode', isDarkMode);
    document.body.classList.toggle('dark-mode');
    updateThemeButton();
}

// Setup event listeners
function setupEventListeners() {
    // Theme toggle (only if present)
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleDarkMode);

    // Mobile menu toggle (only active on small screens)
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    const MOBILE_BREAKPOINT = 768; // px
    if (menuToggle && navLinks) {
        function closeMobileMenu() {
            menuToggle.classList.remove('active');
            navLinks.classList.remove('mobile-open');
        }

        function toggleMobileMenu() {
            if (window.innerWidth <= MOBILE_BREAKPOINT) {
                menuToggle.classList.toggle('active');
                navLinks.classList.toggle('mobile-open');
            }
        }

        menuToggle.addEventListener('click', toggleMobileMenu);

        // Close menu when a nav link is clicked (mobile)
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                closeMobileMenu();
            });
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMobileMenu();
        });

        // Close when clicking outside the menu (mobile)
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= MOBILE_BREAKPOINT && navLinks.classList.contains('mobile-open')) {
                const isInside = navLinks.contains(e.target) || menuToggle.contains(e.target);
                if (!isInside) closeMobileMenu();
            }
        });

        // Ensure menu is closed when resizing to desktop
        window.addEventListener('resize', () => {
            if (window.innerWidth > MOBILE_BREAKPOINT) {
                closeMobileMenu();
            }
        });
    }

    // Language buttons (guarded)
    const langEn = document.getElementById('lang-en');
    const langRu = document.getElementById('lang-ru');
    if (langEn) langEn.addEventListener('click', () => setLanguage('en'));
    if (langRu) langRu.addEventListener('click', () => setLanguage('ru'));

    // Mobile language select (if present inside mobile menu)
    const mobileLangSelect = document.getElementById('mobile-lang-select');
    if (mobileLangSelect) {
        // initialize select to current language
        mobileLangSelect.value = currentLanguage;
        mobileLangSelect.addEventListener('change', (e) => {
            setLanguage(e.target.value);
        });
    }

    // CTA Button (may not exist on every page)
    const cta = document.querySelector('.cta-btn');
    if (cta) {
        cta.addEventListener('click', () => {
            const target = document.getElementById('scripts');
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Navigation links: handle anchor/hash links only if the target exists
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href') || '';
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const target = document.getElementById(targetId);
                if (target) target.scrollIntoView({ behavior: 'smooth' });
                else {
                    // If link is an anchor but target not on this page, navigate to index and anchor
                    window.location.href = `index.html${href}`;
                }
            }
            // If it's a normal link (page-to-page), allow default navigation
        });
    });

    // Contact form (guarded) — supports either class or id
    const contactForm = document.querySelector('.contact-form') || document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleContactSubmit();
        });
    }

    // Copy buttons for scripts (guarded)
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const prev = btn.previousElementSibling;
            if (prev) {
                const scriptCode = prev.textContent;
                copyToClipboard(scriptCode, btn);
            }
        });
    });
}

// Set language and update all text
function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('language', lang);

    // Update language button states
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.getElementById(`lang-${lang}`);
    if (activeBtn) activeBtn.classList.add('active');

    // Update all text with data-i18n attribute (use English fallback if key missing)
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        const val = (translations[lang] && translations[lang][key] !== undefined && translations[lang][key] !== null)
            ? translations[lang][key]
            : (translations['en'] && translations['en'][key] ? translations['en'][key] : element.textContent);
        element.textContent = val;
    });

    // Update all placeholders with data-i18n-placeholder attribute (use English fallback)
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
        const key = element.getAttribute('data-i18n-placeholder');
        const val = (translations[lang] && translations[lang][key] !== undefined && translations[lang][key] !== null)
            ? translations[lang][key]
            : (translations['en'] && translations['en'][key] ? translations['en'][key] : element.placeholder);
        element.placeholder = val;
    });

    // Update document language
    document.documentElement.lang = lang;

    // Keep mobile select in sync if present
    const mobileSelect = document.getElementById('mobile-lang-select');
    if (mobileSelect) mobileSelect.value = lang;
}

// Handle contact form submission
function handleContactSubmit() {
    const form = document.querySelector('.contact-form');
    const name = form.children[0].value;
    const email = form.children[1].value;
    const message = form.children[2].value;

    if (name && email && message) {
        const successMessage = currentLanguage === 'en' 
            ? 'Thank you for your message! We will contact you soon.' 
            : 'Спасибо за вашу информацию! Мы свяжемся с вами в ближайшее время.';
        
        alert(successMessage);
        form.reset();
    } else {
        const errorMessage = currentLanguage === 'en'
            ? 'Please fill in all fields.'
            : 'Пожалуйста, заполните все поля.';
        
        alert(errorMessage);
    }
}

// Copy script code to clipboard
function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        const originalText = button.getAttribute('data-i18n');
        button.textContent = currentLanguage === 'en' ? 'Copied!' : 'Скопировано!';
        button.style.background = 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)';
        
        setTimeout(() => {
            button.textContent = translations[currentLanguage][originalText];
            button.style.background = '';
        }, 2000);
    }).catch(() => {
        alert(currentLanguage === 'en' ? 'Failed to copy!' : 'Ошибка копирования!');
    });
}

// Handle download buttons
function handleDownload(platform) {
    const downloadMessage = currentLanguage === 'en'
        ? `Downloading Fisch Script for ${platform}...`
        : `Загрузка Fisch Script для ${platform}...`;
    
    console.log(downloadMessage);
    
    // In a real application, this would trigger an actual download
    const confirmMessage = currentLanguage === 'en'
        ? `Your download for ${platform} has started!`
        : `Ваша загрузка для ${platform} началась!`;
    
    alert(confirmMessage);
}

// Smooth scroll for all internal links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
