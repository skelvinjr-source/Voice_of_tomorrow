// Form Validation and Spam Protection
// Voices of Tomorrow - Client-side validation utilities

class FormValidator {
    constructor() {
        this.submissionTimes = new Map(); // Track submission times
        this.MIN_SUBMISSION_INTERVAL = 30000; // 30 seconds between submissions
    }

    // Validate email format
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return { valid: false, message: 'Please enter a valid email address' };
        }

        // Check for disposable email domains
        const disposableDomains = ['tempmail.com', 'guerrillamail.com', '10minutemail.com', 'throwaway.email'];
        const domain = email.split('@')[1];
        if (disposableDomains.includes(domain)) {
            return { valid: false, message: 'Please use a permanent email address' };
        }

        return { valid: true };
    }

    // Validate name (no special characters, reasonable length)
    validateName(name) {
        if (!name || name.trim().length < 2) {
            return { valid: false, message: 'Name must be at least 2 characters long' };
        }

        if (name.length > 100) {
            return { valid: false, message: 'Name is too long (max 100 characters)' };
        }

        // Check for spam patterns (repeated characters, excessive special chars)
        const repeatedChars = /(.)\1{4,}/;
        if (repeatedChars.test(name)) {
            return { valid: false, message: 'Name contains invalid patterns' };
        }

        return { valid: true };
    }

    // Validate age range
    validateAge(age) {
        const ageNum = parseInt(age);

        if (isNaN(ageNum)) {
            return { valid: false, message: 'Please enter a valid age' };
        }

        if (ageNum < 10 || ageNum > 35) {
            return { valid: false, message: 'Age must be between 10 and 35' };
        }

        return { valid: true };
    }

    // Check for spam content in text fields
    checkSpamContent(text) {
        if (!text) return { valid: true };

        // Check for suspicious patterns
        const spamPatterns = [
            /\b(viagra|cialis|casino|lottery|winner)\b/i,
            /(http|https):\/\/.*\.(ru|tk|ml|ga|cf)/i, // Suspicious domains
            /\$\$\$/,
            /click here/i,
            /buy now/i,
            /limited time/i
        ];

        for (let pattern of spamPatterns) {
            if (pattern.test(text)) {
                return { valid: false, message: 'Content appears to be spam. Please provide genuine information.' };
            }
        }

        // Check for excessive capitalization (>70% caps)
        const capsRatio = (text.match(/[A-Z]/g) || []).length / text.length;
        if (capsRatio > 0.7 && text.length > 20) {
            return { valid: false, message: 'Please avoid excessive capitalization' };
        }

        return { valid: true };
    }

    // Rate limiting check
    checkRateLimit(formType) {
        const now = Date.now();
        const lastSubmission = this.submissionTimes.get(formType);

        if (lastSubmission && (now - lastSubmission) < this.MIN_SUBMISSION_INTERVAL) {
            const waitTime = Math.ceil((this.MIN_SUBMISSION_INTERVAL - (now - lastSubmission)) / 1000);
            return {
                valid: false,
                message: `Please wait ${waitTime} seconds before submitting again`
            };
        }

        this.submissionTimes.set(formType, now);
        return { valid: true };
    }

    // Honeypot field check (hidden field that should remain empty)
    checkHoneypot(value) {
        if (value && value.trim() !== '') {
            return { valid: false, message: 'Spam detected' };
        }
        return { valid: true };
    }

    // Sanitize input to prevent XSS
    sanitizeInput(input) {
        if (typeof input !== 'string') return input;

        return input
            .replace(/[<>]/g, '') // Remove angle brackets
            .trim();
    }

    // Complete form validation for member registration
    validateMemberForm(formData) {
        // Rate limiting
        const rateLimitCheck = this.checkRateLimit('member');
        if (!rateLimitCheck.valid) return rateLimitCheck;

        // Honeypot
        if (formData.honeypot) {
            const honeypotCheck = this.checkHoneypot(formData.honeypot);
            if (!honeypotCheck.valid) return honeypotCheck;
        }

        // Name validation
        const nameCheck = this.validateName(formData.full_name);
        if (!nameCheck.valid) return nameCheck;

        // Email validation
        const emailCheck = this.validateEmail(formData.email);
        if (!emailCheck.valid) return emailCheck;

        // Age validation
        const ageCheck = this.validateAge(formData.age);
        if (!ageCheck.valid) return ageCheck;

        // Story spam check (if provided)
        if (formData.story) {
            const storyCheck = this.checkSpamContent(formData.story);
            if (!storyCheck.valid) return storyCheck;
        }

        return { valid: true };
    }

    // Complete form validation for project submission
    validateProjectForm(formData) {
        // Rate limiting
        const rateLimitCheck = this.checkRateLimit('project');
        if (!rateLimitCheck.valid) return rateLimitCheck;

        // Honeypot
        if (formData.honeypot) {
            const honeypotCheck = this.checkHoneypot(formData.honeypot);
            if (!honeypotCheck.valid) return honeypotCheck;
        }

        // Project name validation
        const nameCheck = this.validateName(formData.project_name);
        if (!nameCheck.valid) {
            return { valid: false, message: 'Project name is invalid' };
        }

        // Email validation
        const emailCheck = this.validateEmail(formData.submitter_email);
        if (!emailCheck.valid) return emailCheck;

        // Description spam check
        const descCheck = this.checkSpamContent(formData.description);
        if (!descCheck.valid) return descCheck;

        // Check minimum description length
        if (formData.description.length < 50) {
            return {
                valid: false,
                message: 'Project description must be at least 50 characters'
            };
        }

        return { valid: true };
    }

    // Add visual feedback to form fields
    showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        if (!field) return;

        // Remove existing error
        const existingError = field.parentElement.querySelector('.field-error');
        if (existingError) existingError.remove();

        // Add error styling
        field.style.borderColor = '#EF4444';

        // Add error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.style.cssText = 'color: #EF4444; font-size: 0.875rem; margin-top: 0.25rem;';
        errorDiv.textContent = message;
        field.parentElement.appendChild(errorDiv);
    }

    clearFieldError(fieldId) {
        const field = document.getElementById(fieldId);
        if (!field) return;

        field.style.borderColor = '';
        const errorDiv = field.parentElement.querySelector('.field-error');
        if (errorDiv) errorDiv.remove();
    }
}

// Export for use in other files
window.FormValidator = new FormValidator();
