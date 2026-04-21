// Advanced Form Handling and Utilities

// Form submission to server (placeholder for real implementation)
class FormSubmissionService {
    constructor() {
        this.apiEndpoint = '/api/forms'; // Replace with real endpoint
        this.timeout = 10000; // 10 seconds timeout
    }

    async submitEvaluationForm(formData) {
        try {
            const response = await this.makeRequest('/evaluation', formData);
            return { success: true, data: response };
        } catch (error) {
            console.error('Evaluation form submission failed:', error);
            return { success: false, error: error.message };
        }
    }

    async submitCallbackForm(formData) {
        try {
            const response = await this.makeRequest('/callback', formData);
            return { success: true, data: response };
        } catch (error) {
            console.error('Callback form submission failed:', error);
            return { success: false, error: error.message };
        }
    }

    async makeRequest(endpoint, data) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(this.apiEndpoint + endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify(data),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            clearTimeout(timeoutId);
            
            if (error.name === 'AbortError') {
                throw new Error('Превышено время ожидания. Попробуйте еще раз.');
            }
            
            throw error;
        }
    }
}

// Enhanced form validation
class FormValidator {
    constructor() {
        this.rules = {
            required: (value) => value && value.trim() !== '',
            email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
            phone: (value) => this.validateBelarusPhone(value),
            year: (value) => {
                const year = parseInt(value);
                const currentYear = new Date().getFullYear();
                return year >= 1990 && year <= currentYear;
            },
            minLength: (value, min) => value && value.length >= min,
            maxLength: (value, max) => value && value.length <= max
        };
    }

    validateBelarusPhone(phone) {
        // Remove all non-digits
        const cleaned = phone.replace(/\D/g, '');
        
        // Belarus phone patterns
        const patterns = [
            /^375(17|29|33|44|25)\d{7}$/, // +375XXXXXXXXX
            /^(17|29|33|44|25)\d{7}$/,    // XXXXXXXXX
            /^8(17|29|33|44|25)\d{7}$/    // 8XXXXXXXXX
        ];
        
        return patterns.some(pattern => pattern.test(cleaned));
    }

    validateField(value, rules) {
        const errors = [];
        
        for (const rule of rules) {
            if (typeof rule === 'string') {
                if (!this.rules[rule](value)) {
                    errors.push(this.getErrorMessage(rule));
                }
            } else if (typeof rule === 'object') {
                const [ruleName, param] = Object.entries(rule)[0];
                if (!this.rules[ruleName](value, param)) {
                    errors.push(this.getErrorMessage(ruleName, param));
                }
            }
        }
        
        return errors;
    }

    getErrorMessage(rule, param = null) {
        const messages = {
            required: 'Это поле обязательно для заполнения',
            email: 'Введите корректный email адрес',
            phone: 'Введите корректный номер телефона',
            year: 'Введите корректный год (1990-2024)',
            minLength: `Минимальная длина: ${param} символов`,
            maxLength: `Максимальная длина: ${param} символов`
        };
        
        return messages[rule] || 'Некорректное значение';
    }

    validateForm(formElement, validationRules) {
        const errors = {};
        const formData = new FormData(formElement);
        
        for (const [fieldName, rules] of Object.entries(validationRules)) {
            const value = formData.get(fieldName) || '';
            const fieldErrors = this.validateField(value, rules);
            
            if (fieldErrors.length > 0) {
                errors[fieldName] = fieldErrors;
            }
        }
        
        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }
}

// Form UI enhancements
class FormUIEnhancer {
    constructor() {
        this.validator = new FormValidator();
        this.submissionService = new FormSubmissionService();
    }

    enhanceForm(formElement, config = {}) {
        this.addRealTimeValidation(formElement, config.validation || {});
        this.addSubmissionHandler(formElement, config.onSubmit);
        this.addAccessibilityFeatures(formElement);
        this.addProgressIndicator(formElement);
    }

    addRealTimeValidation(formElement, validationRules) {
        const inputs = formElement.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            const fieldName = input.name || input.getAttribute('placeholder')?.toLowerCase();
            const rules = validationRules[fieldName] || [];
            
            if (rules.length === 0) return;
            
            // Add validation on blur
            input.addEventListener('blur', () => {
                this.validateAndShowErrors(input, rules);
            });
            
            // Add validation on input for immediate feedback
            input.addEventListener('input', debounce(() => {
                if (input.classList.contains('error')) {
                    this.validateAndShowErrors(input, rules);
                }
            }, 300));
        });
    }

    validateAndShowErrors(input, rules) {
        const errors = this.validator.validateField(input.value, rules);
        
        // Remove existing error messages
        this.clearFieldErrors(input);
        
        if (errors.length > 0) {
            this.showFieldErrors(input, errors);
        } else {
            this.showFieldSuccess(input);
        }
    }

    clearFieldErrors(input) {
        input.classList.remove('error', 'success');
        const errorElement = input.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    showFieldErrors(input, errors) {
        input.classList.add('error');
        input.classList.remove('success');
        
        const errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.textContent = errors[0]; // Show first error
        
        // Style the error message
        Object.assign(errorElement.style, {
            color: '#f56565',
            fontSize: '0.875rem',
            marginTop: '0.25rem',
            display: 'block'
        });
        
        input.parentNode.appendChild(errorElement);
    }

    showFieldSuccess(input) {
        input.classList.add('success');
        input.classList.remove('error');
    }

    addSubmissionHandler(formElement, customHandler) {
        formElement.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitButton = formElement.querySelector('button[type="submit"]');
            const originalText = submitButton.textContent;
            
            try {
                // Show loading state
                this.setButtonLoading(submitButton, true);
                
                // Get form data
                const formData = new FormData(formElement);
                const data = Object.fromEntries(formData);
                
                // Submit form
                let result;
                if (customHandler) {
                    result = await customHandler(data);
                } else {
                    // Default submission logic
                    if (formElement.classList.contains('evaluation-form')) {
                        result = await this.submissionService.submitEvaluationForm(data);
                    } else if (formElement.classList.contains('callback-form')) {
                        result = await this.submissionService.submitCallbackForm(data);
                    }
                }
                
                if (result && result.success) {
                    this.handleSubmissionSuccess(formElement);
                } else {
                    this.handleSubmissionError(result?.error || 'Произошла ошибка при отправке');
                }
                
            } catch (error) {
                this.handleSubmissionError(error.message);
            } finally {
                this.setButtonLoading(submitButton, false, originalText);
            }
        });
    }

    setButtonLoading(button, isLoading, originalText = '') {
        if (isLoading) {
            button.disabled = true;
            button.textContent = 'Отправляем...';
            button.classList.add('loading');
        } else {
            button.disabled = false;
            button.textContent = originalText || 'Отправить';
            button.classList.remove('loading');
        }
    }

    handleSubmissionSuccess(formElement) {
        // Show success message
        showSuccessMessage('Спасибо! Ваша заявка принята. Мы свяжемся с вами в ближайшее время.');
        
        // Reset form
        formElement.reset();
        
        // Clear all field states
        const inputs = formElement.querySelectorAll('input, select, textarea');
        inputs.forEach(input => this.clearFieldErrors(input));
        
        // Close modal if form is in modal
        const modal = formElement.closest('.modal');
        if (modal) {
            closeModal(modal.id);
        }
        
        // Track successful submission
        trackEvent('form_submission_success', {
            form_type: formElement.classList.contains('evaluation-form') ? 'evaluation' : 'callback'
        });
    }

    handleSubmissionError(errorMessage) {
        showErrorMessage(errorMessage || 'Произошла ошибка при отправке формы. Попробуйте еще раз.');
        
        // Track submission error
        trackEvent('form_submission_error', {
            error_message: errorMessage
        });
    }

    addAccessibilityFeatures(formElement) {
        const inputs = formElement.querySelectorAll('input, select, textarea');
        
        inputs.forEach((input, index) => {
            // Add unique IDs if not present
            if (!input.id) {
                input.id = `field_${Date.now()}_${index}`;
            }
            
            // Add aria-labels based on placeholders
            if (input.placeholder && !input.getAttribute('aria-label')) {
                input.setAttribute('aria-label', input.placeholder);
            }
            
            // Add required attribute for screen readers
            if (input.hasAttribute('required')) {
                input.setAttribute('aria-required', 'true');
            }
        });
    }

    addProgressIndicator(formElement) {
        const inputs = formElement.querySelectorAll('input[required], select[required], textarea[required]');
        
        if (inputs.length <= 2) return; // Don't show progress for short forms
        
        const progressContainer = document.createElement('div');
        progressContainer.className = 'form-progress';
        progressContainer.innerHTML = `
            <div class="progress-bar">
                <div class="progress-fill" style="width: 0%"></div>
            </div>
            <span class="progress-text">0% заполнено</span>
        `;
        
        // Style the progress indicator
        Object.assign(progressContainer.style, {
            marginBottom: '1rem',
            fontSize: '0.875rem',
            color: '#718096'
        });
        
        const progressBar = progressContainer.querySelector('.progress-fill');
        Object.assign(progressBar.style, {
            height: '4px',
            backgroundColor: '#ff6b35',
            borderRadius: '2px',
            transition: 'width 0.3s ease'
        });
        
        formElement.insertBefore(progressContainer, formElement.firstChild);
        
        // Update progress on input
        const updateProgress = () => {
            const filledInputs = Array.from(inputs).filter(input => 
                input.value && input.value.trim() !== ''
            );
            
            const progress = Math.round((filledInputs.length / inputs.length) * 100);
            progressBar.style.width = `${progress}%`;
            progressContainer.querySelector('.progress-text').textContent = `${progress}% заполнено`;
        };
        
        inputs.forEach(input => {
            input.addEventListener('input', updateProgress);
            input.addEventListener('change', updateProgress);
        });
    }
}

// Utility function for debouncing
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

// Initialize enhanced forms when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const formEnhancer = new FormUIEnhancer();
    
    // Enhance evaluation forms
    const evaluationForms = document.querySelectorAll('.evaluation-form');
    evaluationForms.forEach(form => {
        formEnhancer.enhanceForm(form, {
            validation: {
                'марка': ['required', { minLength: 2 }],
                'модель': ['required', { minLength: 2 }],
                'год': ['required', 'year'],
                'телефон': ['required', 'phone']
            }
        });
    });
    
    // Enhance callback forms
    const callbackForms = document.querySelectorAll('.callback-form');
    callbackForms.forEach(form => {
        formEnhancer.enhanceForm(form, {
            validation: {
                'имя': ['required', { minLength: 2 }],
                'телефон': ['required', 'phone']
            }
        });
    });
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        FormSubmissionService,
        FormValidator,
        FormUIEnhancer
    };
}