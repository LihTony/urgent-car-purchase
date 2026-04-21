// Mobile-specific enhancements and optimizations

document.addEventListener('DOMContentLoaded', function() {
    initMobileOptimizations();
    initTouchEnhancements();
    initViewportFixes();
    initMobileNavigation();
});

// Mobile-specific optimizations
function initMobileOptimizations() {
    // Detect mobile device
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    if (isMobile || isTouch) {
        document.body.classList.add('mobile-device');
        
        // Optimize for mobile performance
        optimizeForMobile();
        
        // Handle iOS specific issues
        if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
            handleIOSSpecifics();
        }
        
        // Handle Android specific issues
        if (/Android/.test(navigator.userAgent)) {
            handleAndroidSpecifics();
        }
    }
}

function optimizeForMobile() {
    // Disable hover effects on touch devices
    const style = document.createElement('style');
    style.textContent = `
        @media (hover: none) {
            .benefit-card:hover,
            .testimonial:hover,
            .btn:hover {
                transform: none !important;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Optimize scroll performance
    document.addEventListener('touchstart', function() {}, { passive: true });
    document.addEventListener('touchmove', function() {}, { passive: true });
    
    // Prevent zoom on input focus (iOS)
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        if (input.type !== 'tel' && input.type !== 'email') {
            input.style.fontSize = '16px'; // Prevents zoom on iOS
        }
    });
}

function handleIOSSpecifics() {
    // Fix iOS viewport height issue
    function setVH() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }
    
    setVH();
    window.addEventListener('resize', setVH);
    window.addEventListener('orientationchange', () => {
        setTimeout(setVH, 100);
    });
    
    // Fix iOS input focus issues
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            // Scroll to input on focus
            setTimeout(() => {
                this.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
        });
        
        input.addEventListener('blur', function() {
            // Scroll back to top of form
            const form = this.closest('form');
            if (form) {
                setTimeout(() => {
                    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
            }
        });
    });
    
    // Handle iOS Safari bottom bar
    document.body.classList.add('ios-device');
}

function handleAndroidSpecifics() {
    // Handle Android keyboard issues
    let initialViewportHeight = window.innerHeight;
    
    window.addEventListener('resize', function() {
        const currentHeight = window.innerHeight;
        const heightDifference = initialViewportHeight - currentHeight;
        
        if (heightDifference > 150) {
            // Keyboard is likely open
            document.body.classList.add('keyboard-open');
        } else {
            // Keyboard is likely closed
            document.body.classList.remove('keyboard-open');
        }
    });
    
    document.body.classList.add('android-device');
}

// Touch enhancements
function initTouchEnhancements() {
    // Add touch feedback to buttons
    const buttons = document.querySelectorAll('.btn, .header__phone');
    
    buttons.forEach(button => {
        button.addEventListener('touchstart', function() {
            this.classList.add('touch-active');
        }, { passive: true });
        
        button.addEventListener('touchend', function() {
            setTimeout(() => {
                this.classList.remove('touch-active');
            }, 150);
        }, { passive: true });
        
        button.addEventListener('touchcancel', function() {
            this.classList.remove('touch-active');
        }, { passive: true });
    });
    
    // Improve touch scrolling
    const scrollableElements = document.querySelectorAll('.modal__content, .testimonials__grid');
    scrollableElements.forEach(element => {
        element.style.webkitOverflowScrolling = 'touch';
    });
    
    // Add swipe gestures for testimonials
    initSwipeGestures();
}

function initSwipeGestures() {
    const testimonialsGrid = document.querySelector('.testimonials__grid');
    if (!testimonialsGrid) return;
    
    let startX = 0;
    let startY = 0;
    let currentTestimonial = 0;
    const testimonials = testimonialsGrid.querySelectorAll('.testimonial');
    
    if (window.innerWidth <= 768 && testimonials.length > 1) {
        // Convert to horizontal scroll on mobile
        testimonialsGrid.style.display = 'flex';
        testimonialsGrid.style.overflowX = 'auto';
        testimonialsGrid.style.scrollSnapType = 'x mandatory';
        testimonialsGrid.style.webkitOverflowScrolling = 'touch';
        
        testimonials.forEach(testimonial => {
            testimonial.style.minWidth = '280px';
            testimonial.style.scrollSnapAlign = 'start';
        });
        
        // Add swipe detection
        testimonialsGrid.addEventListener('touchstart', function(e) {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });
        
        testimonialsGrid.addEventListener('touchmove', function(e) {
            if (!startX || !startY) return;
            
            const diffX = startX - e.touches[0].clientX;
            const diffY = startY - e.touches[0].clientY;
            
            if (Math.abs(diffX) > Math.abs(diffY)) {
                // Horizontal swipe detected
                e.preventDefault();
            }
        });
    }
}

// Viewport fixes
function initViewportFixes() {
    // Fix viewport height on mobile browsers
    function updateViewportHeight() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }
    
    updateViewportHeight();
    
    // Update on resize and orientation change
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(updateViewportHeight, 100);
    });
    
    window.addEventListener('orientationchange', function() {
        setTimeout(updateViewportHeight, 500);
    });
    
    // Prevent horizontal scroll
    document.addEventListener('touchmove', function(e) {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }, { passive: false });
}

// Mobile navigation enhancements
function initMobileNavigation() {
    // Smooth scroll with offset for mobile
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                
                const headerHeight = document.querySelector('.header').offsetHeight;
                const offset = window.innerWidth <= 768 ? headerHeight + 20 : headerHeight + 40;
                const targetPosition = target.offsetTop - offset;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if exists
                const mobileMenu = document.querySelector('.mobile-menu');
                if (mobileMenu && mobileMenu.classList.contains('open')) {
                    mobileMenu.classList.remove('open');
                }
            }
        });
    });
    
    // Add mobile menu toggle if needed
    addMobileMenuToggle();
}

function addMobileMenuToggle() {
    // This function can be expanded if you add a mobile hamburger menu
    const header = document.querySelector('.header');
    
    // Add mobile menu button for very small screens
    if (window.innerWidth <= 480) {
        const mobileMenuBtn = document.createElement('button');
        mobileMenuBtn.className = 'mobile-menu-btn';
        mobileMenuBtn.innerHTML = '☰';
        mobileMenuBtn.style.cssText = `
            display: none;
            background: none;
            border: none;
            font-size: 1.5rem;
            color: #1a365d;
            cursor: pointer;
            padding: 8px;
        `;
        
        // Show menu button on very small screens
        const mediaQuery = window.matchMedia('(max-width: 480px)');
        function handleScreenChange(e) {
            if (e.matches) {
                mobileMenuBtn.style.display = 'block';
            } else {
                mobileMenuBtn.style.display = 'none';
            }
        }
        
        mediaQuery.addListener(handleScreenChange);
        handleScreenChange(mediaQuery);
    }
}

// Performance optimizations for mobile
function optimizePerformance() {
    // Lazy load images
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
    
    // Optimize animations for mobile
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (prefersReducedMotion.matches) {
        document.body.classList.add('reduce-motion');
    }
    
    // Debounce scroll events
    let scrollTimer;
    window.addEventListener('scroll', function() {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(function() {
            // Scroll-based animations here
        }, 10);
    }, { passive: true });
}

// Initialize performance optimizations
document.addEventListener('DOMContentLoaded', optimizePerformance);

// Handle device orientation changes
window.addEventListener('orientationchange', function() {
    // Force repaint to fix layout issues
    setTimeout(() => {
        document.body.style.display = 'none';
        document.body.offsetHeight; // Trigger reflow
        document.body.style.display = '';
    }, 100);
});

// Add CSS for mobile-specific styles
const mobileStyles = document.createElement('style');
mobileStyles.textContent = `
    .mobile-device .btn {
        -webkit-tap-highlight-color: rgba(255, 107, 53, 0.3);
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        user-select: none;
    }
    
    .touch-active {
        opacity: 0.8;
        transform: scale(0.98);
        transition: all 0.1s ease;
    }
    
    .ios-device {
        padding-bottom: env(safe-area-inset-bottom);
    }
    
    .keyboard-open .hero {
        padding-top: 60px;
    }
    
    .keyboard-open .modal__content {
        max-height: 60vh;
        overflow-y: auto;
    }
    
    @media (max-width: 480px) {
        .mobile-menu-btn {
            display: block !important;
        }
    }
    
    /* Fix for iOS Safari address bar */
    @supports (-webkit-touch-callout: none) {
        .hero {
            min-height: calc(100vh - env(safe-area-inset-top) - env(safe-area-inset-bottom));
        }
    }
    
    /* Android Chrome address bar fix */
    @media screen and (max-width: 768px) {
        .hero {
            min-height: calc(var(--vh, 1vh) * 100);
        }
    }
`;

document.head.appendChild(mobileStyles);