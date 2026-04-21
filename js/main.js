// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initForms();
    initModal();
    initSmoothScroll();
    initPhoneFormatting();
});

// Form Handling
function initForms() {
    const heroForm = document.getElementById('heroForm');
    const contactForm = document.getElementById('contactForm');
    const modalForm = document.querySelector('#evaluationModal .evaluation-form');

    if (heroForm) {
        heroForm.addEventListener('submit', handleEvaluationForm);
    }
    
    if (contactForm) {
        contactForm.addEventListener('submit', handleCallbackForm);
    }
    
    if (modalForm) {
        modalForm.addEventListener('submit', handleEvaluationForm);
    }
}

function handleEvaluationForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Basic validation
    if (!validateEvaluationForm(data)) {
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Отправляем...';
    submitBtn.disabled = true;
    
    // Simulate form submission (replace with actual API call)
    setTimeout(() => {
        showSuccessMessage('Спасибо! Мы перезвоним вам в течение 5 минут.');
        e.target.reset();
        
        // Close modal if it's modal form
        if (e.target.closest('.modal')) {
            closeModal('evaluationModal');
        }
        
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

function handleCallbackForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Basic validation
    if (!validateCallbackForm(data)) {
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Отправляем...';
    submitBtn.disabled = true;
    
    // Simulate form submission
    setTimeout(() => {
        showSuccessMessage('Спасибо! Мы перезвоним вам в ближайшее время.');
        e.target.reset();
        
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Form Validation
function validateEvaluationForm(data) {
    const requiredFields = ['марка', 'модель', 'год', 'телефон'];
    
    for (let field of requiredFields) {
        if (!data[field] || data[field].trim() === '') {
            showErrorMessage(`Пожалуйста, заполните поле "${field}"`);
            return false;
        }
    }
    
    // Validate year
    const year = parseInt(data['год']);
    const currentYear = new Date().getFullYear();
    if (year < 1990 || year > currentYear) {
        showErrorMessage('Пожалуйста, укажите корректный год выпуска');
        return false;
    }
    
    // Validate phone
    if (!validatePhone(data['телефон'])) {
        showErrorMessage('Пожалуйста, укажите корректный номер телефона');
        return false;
    }
    
    return true;
}

function validateCallbackForm(data) {
    if (!data['имя'] || data['имя'].trim() === '') {
        showErrorMessage('Пожалуйста, укажите ваше имя');
        return false;
    }
    
    if (!validatePhone(data['телефон'])) {
        showErrorMessage('Пожалуйста, укажите корректный номер телефона');
        return false;
    }
    
    return true;
}

function validatePhone(phone) {
    // Simple phone validation for Belarus numbers
    const phoneRegex = /^(\+375|375|8)?[\s\-]?\(?(?:17|29|33|44|25)\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Phone Number Formatting
function initPhoneFormatting() {
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    
    phoneInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            // Format Belarus phone number
            if (value.startsWith('375')) {
                value = value.substring(3);
            } else if (value.startsWith('8')) {
                value = value.substring(1);
            }
            
            if (value.length >= 2) {
                const operator = value.substring(0, 2);
                const number = value.substring(2);
                
                if (['17', '29', '33', '44', '25'].includes(operator)) {
                    let formatted = `+375 (${operator})`;
                    
                    if (number.length > 0) {
                        formatted += ` ${number.substring(0, 3)}`;
                    }
                    if (number.length > 3) {
                        formatted += `-${number.substring(3, 5)}`;
                    }
                    if (number.length > 5) {
                        formatted += `-${number.substring(5, 7)}`;
                    }
                    
                    e.target.value = formatted;
                }
            }
        });
    });
}

// Modal Functionality
function initModal() {
    const modal = document.getElementById('evaluationModal');
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal('evaluationModal');
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal('evaluationModal');
        }
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Smooth Scrolling
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href === '#') {
                e.preventDefault();
                return;
            }
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = target.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Notification System
function showSuccessMessage(message) {
    showNotification(message, 'success');
}

function showErrorMessage(message) {
    showNotification(message, 'error');
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.textContent = message;
    
    // Add styles
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 20px',
        borderRadius: '6px',
        color: 'white',
        fontWeight: '600',
        zIndex: '3000',
        maxWidth: '400px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        transform: 'translateX(100%)',
        transition: 'transform 0.3s ease'
    });
    
    // Set background color based on type
    if (type === 'success') {
        notification.style.backgroundColor = '#48bb78';
    } else if (type === 'error') {
        notification.style.backgroundColor = '#f56565';
    } else {
        notification.style.backgroundColor = '#4299e1';
    }
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
    
    // Click to dismiss
    notification.addEventListener('click', () => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    });
}

// Intersection Observer for animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animateElements = document.querySelectorAll('.benefit-card, .step, .testimonial, .car-type');
    animateElements.forEach(el => observer.observe(el));
}

// Initialize animations when DOM is loaded
document.addEventListener('DOMContentLoaded', initScrollAnimations);

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Analytics tracking (placeholder)
function trackEvent(eventName, eventData = {}) {
    // Google Analytics or other tracking service
    if (typeof gtag !== 'undefined') {
        gtag('event', eventName, eventData);
    }
    
    console.log('Event tracked:', eventName, eventData);
}

// Track form submissions
document.addEventListener('submit', function(e) {
    const form = e.target;
    if (form.classList.contains('evaluation-form')) {
        trackEvent('evaluation_form_submit', {
            form_location: form.closest('.hero') ? 'hero' : 'modal'
        });
    } else if (form.classList.contains('callback-form')) {
        trackEvent('callback_form_submit');
    }
});

// Track phone clicks
document.addEventListener('click', function(e) {
    if (e.target.matches('a[href^="tel:"]')) {
        trackEvent('phone_click', {
            phone_number: e.target.getAttribute('href')
        });
    }
});