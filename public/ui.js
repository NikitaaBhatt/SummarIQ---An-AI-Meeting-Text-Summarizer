// UI handling module for SummarIQ
// Manages all user interface interactions and visual feedback

class UIHandler {
    constructor() {
        this.currentMode = 'paragraph';
        this.currentLength = CONFIG.APP.DEFAULT_SUMMARY_LENGTH;
        this.currentText = '';
        this.loadingMessageIndex = 0;
        this.loadingInterval = null;
    }

    // Initialize UI event handlers
    init() {
        this.setupModeButtons();
        this.setupLengthSlider();
        this.setupFileUpload();
        this.setupTextInput();
    }

    // Setup mode switching buttons
    setupModeButtons() {
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remove active class from all buttons
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                
                // Add active class to clicked button
                e.target.classList.add('active');
                this.currentMode = e.target.dataset.mode;
                
                // Show/hide custom input field
                const customInput = document.getElementById('customInput');
                if (this.currentMode === 'custom') {
                    customInput.classList.add('show');
                } else {
                    customInput.classList.remove('show');
                }
                
                // Auto re-summarize if text and output exist
                if (this.currentText && document.getElementById('outputText').value.trim()) {
                    generateSummary();
                }
            });
        });
    }

    // Setup length slider
    setupLengthSlider() {
        const slider = document.getElementById('lengthSlider');
        slider.addEventListener('input', (e) => {
            this.currentLength = parseInt(e.target.value);
            
            // Auto re-summarize if text and output exist
            if (this.currentText && document.getElementById('outputText').value.trim()) {
                generateSummary();
            }
        });
    }

    // Setup file upload functionality
    setupFileUpload() {
        document.getElementById('fileInput').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                // Check file size
                if (file.size > CONFIG.FILE.MAX_SIZE) {
                    this.showError('File size too large. Please choose a file smaller than 10MB.');
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    const content = e.target.result;
                    document.getElementById('inputText').value = content;
                    this.currentText = content;
                    this.updateSummarizeButton('generate');
                    this.showSuccess(`File "${file.name}" loaded successfully!`);
                };
                reader.onerror = () => {
                    this.showError('Error reading file. Please try again.');
                };
                reader.readAsText(file);
            }
        });
    }

    // Setup text input monitoring
    setupTextInput() {
        const inputText = document.getElementById('inputText');
        inputText.addEventListener('input', (e) => {
            this.currentText = e.target.value;
            this.updateSummarizeButton('generate');
            
            // Show character count for long texts
            if (this.currentText.length > 1000) {
                const charCount = this.currentText.length;
                const maxChars = CONFIG.APP.MAX_TEXT_LENGTH;
                if (charCount > maxChars) {
                    this.showError(`Text is too long (${charCount} characters). Maximum allowed: ${maxChars} characters.`);
                }
            }
        });
    }

    // Update summarize button text and state
    updateSummarizeButton(action = 'generate') {
        const btn = document.getElementById('summarizeBtn');
        const hasOutput = document.getElementById('outputText').value.trim();
        
        if (action === 're-summarize' || (hasOutput && this.currentText)) {
            btn.textContent = '✨ Re-Summarize';
        } else {
            btn.textContent = '✨ Generate Summary';
        }
    }

    // Show loading state with animated messages
    showLoading() {
        const loading = document.getElementById('loading');
        const outputText = document.getElementById('outputText');
        const btn = document.getElementById('summarizeBtn');
        
        loading.style.display = 'block';
        outputText.style.display = 'none';
        btn.disabled = true;
        
        // Animate loading messages
        this.loadingMessageIndex = 0;
        this.loadingInterval = setInterval(() => {
            const messages = CONFIG.UI.LOADING_MESSAGES;
            const loadingText = loading.querySelector('div:last-child');
            if (loadingText) {
                loadingText.textContent = messages[this.loadingMessageIndex];
                this.loadingMessageIndex = (this.loadingMessageIndex + 1) % messages.length;
            }
        }, 1500);
    }

    // Hide loading state
    hideLoading() {
        const loading = document.getElementById('loading');
        const outputText = document.getElementById('outputText');
        const btn = document.getElementById('summarizeBtn');
        
        loading.style.display = 'none';
        outputText.style.display = 'block';
        btn.disabled = false;
        
        if (this.loadingInterval) {
            clearInterval(this.loadingInterval);
            this.loadingInterval = null;
        }
    }

    // Show error message
    showError(message, elementId = 'errorMessage') {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
            
            // Auto-hide after 5 seconds
            setTimeout(() => {
                errorElement.style.display = 'none';
            }, 5000);
        }
    }

    // Show success message
    showSuccess(message, elementId = 'successMessage') {
        const successElement = document.getElementById(elementId);
        if (successElement) {
            // Use random success message if none provided
            const finalMessage = message || this.getRandomMessage(CONFIG.UI.SUCCESS_MESSAGES);
            
            successElement.textContent = finalMessage;
            successElement.style.display = 'block';
            
            // Auto-hide after 3 seconds
            setTimeout(() => {
                successElement.style.display = 'none';
            }, 3000);
        }
    }

    // Get random message from array
    getRandomMessage(messages) {
        return messages[Math.floor(Math.random() * messages.length)];
    }

    // Show output actions (copy, download, email buttons)
    showOutputActions() {
        const actions = document.getElementById('outputActions');
        actions.classList.add('show');
    }

    // Hide output actions
    hideOutputActions() {
        const actions = document.getElementById('outputActions');
        actions.classList.remove('show');
    }

    // Show email section
    showEmailSection() {
        const emailSection = document.getElementById('emailSection');
        emailSection.classList.add('show');
        document.getElementById('recipientEmail').focus();
    }

    // Hide email section
    hideEmailSection() {
        const emailSection = document.getElementById('emailSection');
        emailSection.classList.remove('show');
        document.getElementById('recipientEmail').value = '';
    }

    // Copy text to clipboard with visual feedback - FIXED VERSION
    async copyToClipboard(text) {
        try {
            // First try the modern clipboard API
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            } else {
                // Fallback for older browsers or non-secure contexts
                const textArea = document.createElement('textarea');
                textArea.value = text;
                textArea.style.position = 'fixed';
                textArea.style.left = '-999999px';
                textArea.style.top = '-999999px';
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                
                try {
                    const success = document.execCommand('copy');
                    document.body.removeChild(textArea);
                    return success;
                } catch (err) {
                    document.body.removeChild(textArea);
                    return false;
                }
            }
        } catch (err) {
            console.error('Copy to clipboard failed:', err);
            return false;
        }
    }

    // Show copy success animation
    showCopySuccess(button) {
        const originalText = button.textContent;
        button.textContent = '✅ Copied!';
        button.style.backgroundColor = '#48bb78';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.backgroundColor = '';
        }, 2000);
    }

    // Download text as file
    downloadText(content, filename) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    // Clear all content and reset UI - FIXED VERSION (no confirmation)
    clearAll() {
        // Clear all input fields directly without confirmation
        document.getElementById('inputText').value = '';
        document.getElementById('outputText').value = '';
        document.getElementById('customPrompt').value = '';
        document.getElementById('recipientEmail').value = '';
        document.getElementById('fileInput').value = '';
        
        // Reset state
        this.currentText = '';
        this.hideOutputActions();
        this.hideEmailSection();
        this.updateSummarizeButton('generate');
        
        // Hide all messages
        document.querySelectorAll('.error-message, .success-message').forEach(el => {
            el.style.display = 'none';
        });
        
        this.showSuccess('All content cleared successfully!');
    }

    // Validate form inputs
    validateInputs() {
        const inputText = document.getElementById('inputText').value.trim();
        
        if (!inputText) {
            this.showError('Please enter some text or upload a file to summarize.');
            return false;
        }
        
        if (inputText.length > CONFIG.APP.MAX_TEXT_LENGTH) {
            this.showError(`Text is too long (${inputText.length} characters). Maximum allowed: ${CONFIG.APP.MAX_TEXT_LENGTH} characters.`);
            return false;
        }
        
        return true;
    }

    // Show email loading state
    showEmailLoading() {
        const sendButton = document.querySelector('.send-btn');
        const emailSection = document.getElementById('emailSection');
        
        // Disable send button and show loading
        if (sendButton) {
            sendButton.disabled = true;
            sendButton.innerHTML = `
                <span class="email-spinner"></span>
                Sending...
            `;
            sendButton.style.opacity = '0.7';
        }
        
        // Hide any existing messages
        const emailError = document.getElementById('emailError');
        const emailSuccess = document.getElementById('emailSuccess');
        if (emailError) emailError.style.display = 'none';
        if (emailSuccess) emailSuccess.style.display = 'none';
        
        // Add loading style to email section
        if (emailSection) {
            emailSection.style.pointerEvents = 'none';
        }
    }

    // Hide email loading state
    hideEmailLoading() {
        const sendButton = document.querySelector('.send-btn');
        const emailSection = document.getElementById('emailSection');
        
        // Restore send button
        if (sendButton) {
            sendButton.disabled = false;
            sendButton.innerHTML = 'Send Summary';
            sendButton.style.opacity = '1';
        }
        
        // Restore email section
        if (emailSection) {
            emailSection.style.pointerEvents = 'auto';
        }
    }
}

// Create global UI handler instance
const uiHandler = new UIHandler();

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIHandler;
} else {
    window.uiHandler = uiHandler;
}