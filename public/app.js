// Main application controller for SummarIQ
// Coordinates between UI, API, and configuration modules

class SummarIQApp {
    constructor() {
        this.initialized = false;
    }

    // Initialize the application
    async init() {
        try {
            console.log('🚀 Initializing SummarIQ...');
            
            // Initialize configuration
            if (!initializeConfig()) {
                console.error('❌ Failed to initialize configuration');
                return;
            }
            
            // Initialize UI handlers
            uiHandler.init();
            
            // Test API connectivity if key is available
            if (CONFIG.GROQ_API.KEY) {
                console.log('🔑 API key found, testing connectivity...');
                // Note: We don't test automatically to avoid unnecessary API calls
            }
            
            this.initialized = true;
            console.log('✅ SummarIQ initialized successfully');
            
        } catch (error) {
            console.error('❌ Initialization failed:', error);
            uiHandler.showError('Failed to initialize application: ' + error.message);
        }
    }
}

// Global functions called by HTML elements
window.generateSummary = async function() {
    try {
        // Validate inputs
        if (!uiHandler.validateInputs()) {
            return;
        }

        const inputText = document.getElementById('inputText').value.trim();
        const customPrompt = document.getElementById('customPrompt').value.trim();

        // Show loading state
        uiHandler.showLoading();

        // Generate summary via API
        const summary = await apiHandler.generateSummary(
            inputText,
            uiHandler.currentMode,
            uiHandler.currentLength,
            customPrompt
        );

        // Display result
        document.getElementById('outputText').value = summary;
        uiHandler.hideLoading();
        uiHandler.showOutputActions();
        uiHandler.updateSummarizeButton('re-summarize');
        uiHandler.showSuccess();

    } catch (error) {
        uiHandler.hideLoading();
        uiHandler.showError('Error generating summary: ' + error.message);
    }
};

// FIXED copyToClipboard function
window.copyToClipboard = async function(buttonElement) {
    const outputText = document.getElementById('outputText').value;
    if (!outputText.trim()) {
        uiHandler.showError('No summary to copy. Please generate a summary first.');
        return;
    }

    try {
        const success = await uiHandler.copyToClipboard(outputText);
        if (success) {
            // Use the passed button element or find it if not passed
            const copyButton = buttonElement || document.querySelector('button[onclick*="copyToClipboard"]');
            if (copyButton) {
                uiHandler.showCopySuccess(copyButton);
            }
            uiHandler.showSuccess('Summary copied to clipboard!');
        } else {
            uiHandler.showError('Failed to copy to clipboard. Please try selecting and copying manually.');
        }
    } catch (error) {
        console.error('Copy error:', error);
        uiHandler.showError('Failed to copy to clipboard. Please try selecting and copying manually.');
    }
};

window.downloadSummary = function() {
    const summary = document.getElementById('outputText').value;
    if (!summary.trim()) {
        uiHandler.showError('No summary to download. Please generate a summary first.');
        return;
    }
    
    const filename = `meeting-summary-${new Date().toISOString().split('T')[0]}.txt`;
    uiHandler.downloadText(summary, filename);
    uiHandler.showSuccess('Summary downloaded successfully!');
};

window.showEmailSection = function() {
    const summary = document.getElementById('outputText').value;
    if (!summary.trim()) {
        uiHandler.showError('Please generate a summary first before sending email.');
        return;
    }
    
    uiHandler.showEmailSection();
};

window.sendEmail = async function() {
    try {
        const email = document.getElementById('recipientEmail').value.trim();
        const summary = document.getElementById('outputText').value.trim();
        
        // Validation
        if (!email) {
            uiHandler.showError('Please enter a recipient email address.', 'emailError');
            return;
        }
        
        if (!apiHandler.validateEmail(email)) {
            uiHandler.showError('Please enter a valid email address.', 'emailError');
            return;
        }
        
        if (!summary) {
            uiHandler.showError('Please generate a summary first.', 'emailError');
            return;
        }

        // Show loading state
        uiHandler.showEmailLoading();

        // Send email
        const result = await apiHandler.sendEmail(email, summary);
        
        // Hide loading and show success
        uiHandler.hideEmailLoading();
        uiHandler.showSuccess(`✅ Email sent successfully to ${email}!`, 'emailSuccess');
        
        // Hide email section after success
        setTimeout(() => {
            uiHandler.hideEmailSection();
        }, 7000);

    } catch (error) {
        // Hide loading and show error
        uiHandler.hideEmailLoading();
        uiHandler.showError('Failed to send email: ' + error.message, 'emailError');
    }
};

// FIXED clearAll function - removed confirmation dialog
window.clearAll = function() {
    uiHandler.clearAll();
};

// API key management functions
window.setApiKey = function() {
    const keyInput = document.getElementById('apiKeyInput');
    const apiKey = keyInput.value.trim();
    
    if (!apiKey) {
        alert('Please enter a valid API key.');
        return;
    }
    
    // Store the API key
    localStorage.setItem('groq_api_key', apiKey);
    CONFIG.GROQ_API.KEY = apiKey;
    
    // Close dialog
    closeApiKeyDialog();
    
    uiHandler.showSuccess('API key set successfully! You can now use SummarIQ.');
};

window.closeApiKeyDialog = function() {
    const dialog = document.querySelector('.api-key-dialog');
    if (dialog) {
        dialog.remove();
    }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', async function() {
    const app = new SummarIQApp();
    await app.init();
});

// Error handling for unhandled promises
window.addEventListener('unhandledrejection', function(event) {
    console.error('❌ Unhandled promise rejection:', event.reason);
    uiHandler.showError('An unexpected error occurred. Please try again.');
    event.preventDefault();
});

// Export app instance for debugging
window.app = {
    config: CONFIG,
    ui: uiHandler,
    api: apiHandler,
    version: CONFIG.APP.VERSION
};