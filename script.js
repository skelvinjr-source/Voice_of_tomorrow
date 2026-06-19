// Voices of Tomorrow - Advanced Interactive Features
// Modern scroll animations, parallax, music player, and smooth interactions

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    initMobileMenu();
    initAOS();
    initParallax();
    initSmoothScroll();
    initMusicPlayer();
    initCardInteractions();
    initStatsCounter();
    initNavigationHighlight();
    initInteractiveMap();
    showWelcomeMessage();
});

// ===== MOBILE MENU TOGGLE =====
function initMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const mobileMenu = document.getElementById('mobileMenu');

    if (!mobileMenuToggle || !mobileMenu) return;

    // Toggle menu on button click
    mobileMenuToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        mobileMenu.classList.toggle('mobile-menu-open');

        // Update button icon
        if (mobileMenu.classList.contains('mobile-menu-open')) {
            mobileMenuToggle.innerHTML = '✕';
            mobileMenuToggle.setAttribute('aria-label', 'Close menu');
            document.body.style.overflow = 'hidden'; // Prevent scrolling when menu is open
        } else {
            mobileMenuToggle.innerHTML = '☰';
            mobileMenuToggle.setAttribute('aria-label', 'Toggle menu');
            document.body.style.overflow = '';
        }
    });

    // Close menu when clicking on a link
    const menuLinks = mobileMenu.querySelectorAll('a');
    menuLinks.forEach(link => {
        link.addEventListener('click', function() {
            mobileMenu.classList.remove('mobile-menu-open');
            mobileMenuToggle.innerHTML = '☰';
            mobileMenuToggle.setAttribute('aria-label', 'Toggle menu');
            document.body.style.overflow = '';
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
        if (mobileMenu.classList.contains('mobile-menu-open') &&
            !mobileMenu.contains(e.target) &&
            e.target !== mobileMenuToggle) {
            mobileMenu.classList.remove('mobile-menu-open');
            mobileMenuToggle.innerHTML = '☰';
            mobileMenuToggle.setAttribute('aria-label', 'Toggle menu');
            document.body.style.overflow = '';
        }
    });

    // Close menu on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && mobileMenu.classList.contains('mobile-menu-open')) {
            mobileMenu.classList.remove('mobile-menu-open');
            mobileMenuToggle.innerHTML = '☰';
            mobileMenuToggle.setAttribute('aria-label', 'Toggle menu');
            document.body.style.overflow = '';
        }
    });
}

// ===== ADVANCED SCROLL ANIMATIONS (AOS Style) =====
function initAOS() {
    const aosElements = document.querySelectorAll('[data-aos]');

    if (aosElements.length === 0) {
        // Fallback for legacy fade-in-section class
        const legacyElements = document.querySelectorAll('.fade-in-section');
        observeElements(legacyElements);
        return;
    }

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.aosDelay || 0;
                setTimeout(() => {
                    entry.target.classList.add('aos-animate');
                }, delay);

                // Optionally unobserve after animation
                if (entry.target.dataset.aosOnce !== 'false') {
                    observer.unobserve(entry.target);
                }
            }
        });
    }, observerOptions);

    aosElements.forEach(el => observer.observe(el));
}

// Legacy support for fade-in-section
function observeElements(elements) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    elements.forEach(el => observer.observe(el));
}


// ===== ENHANCED PARALLAX SCROLLING =====
function initParallax() {
    const hero = document.querySelector('.hero');
    const parallaxElements = document.querySelectorAll('.parallax, .parallax-slow, .parallax-fast');

    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateParallax();
                ticking = false;
            });
            ticking = true;
        }
    });

    function updateParallax() {
        const scrolled = window.pageYOffset;

        // Hero parallax effect
        if (hero) {
            const heroHeight = hero.offsetHeight;
            if (scrolled < heroHeight) {
                const heroContent = hero.querySelector('.hero-content, .container');
                if (heroContent) {
                    heroContent.style.transform = `translateY(${scrolled * 0.5}px)`;
                    heroContent.style.opacity = 1 - (scrolled / heroHeight);
                }
            }
        }

        // Multi-layer parallax for other elements
        parallaxElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            const elementTop = rect.top + scrolled;
            const elementHeight = rect.height;
            const windowHeight = window.innerHeight;

            // Check if element is in viewport
            if (rect.top < windowHeight && rect.bottom > 0) {
                let speed = 0.3;

                if (el.classList.contains('parallax-slow')) {
                    speed = 0.15;
                } else if (el.classList.contains('parallax-fast')) {
                    speed = 0.5;
                }

                const yPos = (scrolled - elementTop + windowHeight) * speed;
                el.style.transform = `translateY(${yPos}px)`;
            }
        });
    }
}


// ===== SMOOTH SCROLL FOR NAVIGATION =====
function initSmoothScroll() {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (!target) return;

            e.preventDefault();

            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        });
    });

    // Smooth scroll for navigation menu items
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');

            // Only handle same-page navigation
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
}


// ===== NAVIGATION HIGHLIGHT ON SCROLL =====
function initNavigationHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('nav a');

    window.addEventListener('scroll', () => {
        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}


// ===== MUSIC PLAYER =====
let isPlaying = false;
let audioContext = null;

function initMusicPlayer() {
    const musicToggle = document.createElement('button');
    musicToggle.className = 'music-toggle';
    musicToggle.innerHTML = '🎵';
    musicToggle.setAttribute('aria-label', 'Toggle inspirational music');
    musicToggle.title = 'Click to play inspirational music';
    document.body.appendChild(musicToggle);

    musicToggle.addEventListener('click', toggleMusic);
}

function toggleMusic() {
    const musicToggle = document.querySelector('.music-toggle');

    if (!isPlaying) {
        isPlaying = true;
        musicToggle.classList.add('playing');
        musicToggle.innerHTML = '🎶';
        musicToggle.title = 'Click to stop music';
        playInspirationalMelody();
        showNotification('Inspirational music playing ♪');
    } else {
        isPlaying = false;
        musicToggle.classList.remove('playing');
        musicToggle.innerHTML = '🎵';
        musicToggle.title = 'Click to play inspirational music';
        stopMusic();
        showNotification('Music stopped');
    }
}

function playInspirationalMelody() {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const gainNode = audioContext.createGain();
    gainNode.gain.value = 0.08;
    gainNode.connect(audioContext.destination);

    const notes = [
        { freq: 261.63, duration: 0.8 }, // C4
        { freq: 329.63, duration: 0.8 }, // E4
        { freq: 392.00, duration: 0.8 }, // G4
        { freq: 523.25, duration: 1.2 }, // C5
        { freq: 493.88, duration: 0.8 }, // B4
        { freq: 392.00, duration: 0.8 }, // G4
        { freq: 329.63, duration: 0.8 }, // E4
        { freq: 261.63, duration: 1.2 }  // C4
    ];

    let currentTime = audioContext.currentTime;

    function playLoop() {
        if (!isPlaying) return;

        notes.forEach((note) => {
            const osc = audioContext.createOscillator();
            const noteGain = audioContext.createGain();

            osc.type = 'sine';
            osc.frequency.value = note.freq;

            noteGain.gain.setValueAtTime(0, currentTime);
            noteGain.gain.linearRampToValueAtTime(0.08, currentTime + 0.1);
            noteGain.gain.linearRampToValueAtTime(0, currentTime + note.duration);

            osc.connect(noteGain);
            noteGain.connect(gainNode);

            osc.start(currentTime);
            osc.stop(currentTime + note.duration);

            currentTime += note.duration;
        });

        const loopDuration = notes.reduce((sum, note) => sum + note.duration, 0);
        setTimeout(() => {
            currentTime = audioContext.currentTime;
            playLoop();
        }, loopDuration * 1000);
    }

    playLoop();
}

function stopMusic() {
    if (audioContext) {
        audioContext.close();
        audioContext = null;
    }
}


// ===== ENHANCED CARD INTERACTIONS =====
function initCardInteractions() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(card => {
        // 3D tilt effect
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-12px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });

        // Ripple effect on click
        card.addEventListener('click', function(e) {
            const ripple = document.createElement('div');
            const rect = card.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                background: rgba(255, 215, 0, 0.3);
                left: ${x}px;
                top: ${y}px;
                pointer-events: none;
                animation: rippleEffect 0.8s ease-out;
            `;

            card.style.position = 'relative';
            card.style.overflow = 'hidden';
            card.appendChild(ripple);

            setTimeout(() => ripple.remove(), 800);
        });
    });

    // Add ripple animation if not exists
    if (!document.querySelector('#ripple-animation')) {
        const style = document.createElement('style');
        style.id = 'ripple-animation';
        style.textContent = `
            @keyframes rippleEffect {
                from {
                    transform: scale(0);
                    opacity: 1;
                }
                to {
                    transform: scale(2);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}


// ===== STATS COUNTER ANIMATION =====
function initStatsCounter() {
    const statNumbers = document.querySelectorAll('.stat-item h3');

    function animateCounter(element) {
        const text = element.textContent;
        const number = parseInt(text.replace(/\D/g, ''));
        if (isNaN(number)) return;

        const suffix = text.replace(/[0-9,]/g, '');
        const duration = 2000;
        const steps = 60;
        const increment = number / steps;
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= number) {
                element.textContent = text;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current).toLocaleString() + suffix;
            }
        }, duration / steps);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.animated) {
                entry.target.dataset.animated = 'true';
                animateCounter(entry.target);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(stat => observer.observe(stat));
}


// ===== NOTIFICATION SYSTEM =====
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 2rem;
        background: linear-gradient(135deg, #1E3A8A, #3B82F6);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: slideInRight 0.5s ease, slideOutRight 0.5s ease 2.5s;
        font-weight: 500;
        font-family: inherit;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 3000);
}

// Add notification animations
if (!document.querySelector('#notification-animations')) {
    const style = document.createElement('style');
    style.id = 'notification-animations';
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}


// ===== WELCOME MESSAGE =====
function showWelcomeMessage() {
    setTimeout(() => {
        showNotification('Welcome to Voices of Tomorrow! 🌟');
    }, 1000);
}


// ===== INTERACTIVE WORLD MAP =====
function initInteractiveMap() {
    const mapRegions = document.querySelectorAll('.map-region');

    if (mapRegions.length === 0) return;

    mapRegions.forEach(region => {
        region.addEventListener('click', function() {
            const regionName = this.getAttribute('data-region');
            const targetSection = document.getElementById(regionName);

            if (targetSection) {
                // Add a visual feedback on click
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 150);

                // Smooth scroll to the section
                const headerOffset = 100;
                const elementPosition = targetSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });

                // Show a notification
                const regionNameText = this.querySelector('.region-name').textContent;
                showNotification(`Exploring ${regionNameText}... 🌍`);

                // Highlight the section briefly
                targetSection.style.transition = 'all 0.5s ease';
                targetSection.style.transform = 'scale(1.02)';
                targetSection.style.boxShadow = '0 0 30px rgba(255, 215, 0, 0.3)';

                setTimeout(() => {
                    targetSection.style.transform = '';
                    targetSection.style.boxShadow = '';
                }, 1000);
            }
        });

        // Add keyboard accessibility
        region.setAttribute('tabindex', '0');
        region.setAttribute('role', 'button');

        region.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
}


// ===== PAGE LOAD PERFORMANCE =====
window.addEventListener('load', () => {
    // Remove any loading states
    document.body.classList.add('loaded');

    // Trigger initial animations
    setTimeout(() => {
        const hero = document.querySelector('.hero h1');
        if (hero) {
            hero.style.textShadow = '0 0 20px rgba(255, 215, 0, 0.3)';
        }
    }, 1000);
});
