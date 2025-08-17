// Configuration file for SummarIQ
// This file contains API endpoints and configuration that can be safely shared

// 🔒 SECURITY NOTE: Never put sensitive keys in this file!
// Sensitive data should be in environment variables or backend only

const CONFIG = {
    // API Configuration - Use environment variables for production
    GROQ_API: {
        URL: 'https://api.groq.com/openai/v1/chat/completions',
        MODEL: 'llama-3.3-70b-versatile',
        // API key will be loaded from environment variables or user input
        KEY: null
    },
    
    // Email Configuration
    EMAIL_API: {
        // For Netlify deployment
        NETLIFY_FUNCTION: '/.netlify/functions/send-email',
        // For local development
        LOCAL_SERVER: '/api/send-email'
    },
    
    // App Settings
    APP: {
        NAME: 'SummarIQ',
        VERSION: '1.0.0',
        MAX_TEXT_LENGTH: 50000, // Maximum characters for summarization
        DEFAULT_SUMMARY_LENGTH: 2 // 1=short, 2=medium, 3=long
    },
    
    // Summary Configuration
    SUMMARY: {
        LENGTH_MAP: {
            1: 'brief and concise',
            2: 'moderate length with key details', 
            3: 'detailed and comprehensive'
        },
        MAX_TOKENS: {
            1: 500,   // Short
            2: 1000,  // Medium
            3: 2000   // Long
        }
    },
    
    // File Upload Settings
    FILE: {
        ACCEPTED_TYPES: '.txt,.doc,.docx,.pdf',
        MAX_SIZE: 10485760 // 10MB in bytes
    },
    
    // UI Configuration
    UI: {
        LOADING_MESSAGES: [
            'Analyzing your text...',
            'Extracting key points...',
            'Generating summary...',
            'Almost ready...'
        ],
        SUCCESS_MESSAGES: [
            'Summary generated successfully!',
            'Your summary is ready!',
            'Text summarized perfectly!'
        ]
    }
};

// Function to get API key safely
function getApiKey() {
    // Try to get from environment variable first (for Node.js environment)
    if (typeof process !== 'undefined' && process.env && process.env.GROQ_API_KEY) {
        return process.env.GROQ_API_KEY;
    }
    
    // For browser environment, check if it's set via build process
    if (typeof GROQ_API_KEY !== 'undefined') {
        return GROQ_API_KEY;
    }
    
    // If no API key found, prompt user
    return promptForApiKey();
}

// Prompt user for API key if not found in environment
function promptForApiKey() {
    const storedKey = localStorage.getItem('groq_api_key');
    if (storedKey) {
        return storedKey;
    }
    
    const userKey = prompt(`
🔑 API Key Required

To use SummarIQ, you need a Groq API key.

Get your FREE API key from: https://console.groq.com

Enter your Groq API key:`);
    
    if (userKey && userKey.trim()) {
        localStorage.setItem('groq_api_key', userKey.trim());
        return userKey.trim();
    }
    
    return null;
}

// Function to get the appropriate email API endpoint
function getEmailApiUrl() {
    // Check if we're running on Netlify
    if (window.location.hostname.includes('netlify.app') || 
        window.location.hostname.includes('netlify.com')) {
        return CONFIG.EMAIL_API.NETLIFY_FUNCTION;
    }
    
    // For local development
    return CONFIG.EMAIL_API.LOCAL_SERVER;
}

// Initialize configuration
function initializeConfig() {
    CONFIG.GROQ_API.KEY = getApiKey();
    CONFIG.EMAIL_API.CURRENT_URL = getEmailApiUrl();
    
    if (!CONFIG.GROQ_API.KEY) {
        showError('API key is required to use SummarIQ. Please refresh and enter your Groq API key.');
        return false;
    }
    
    return true;
}

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
} else {
    window.CONFIG = CONFIG;
    window.initializeConfig = initializeConfig;
    window.getApiKey = getApiKey;
    window.getEmailApiUrl = getEmailApiUrl;
}