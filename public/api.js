// API handling module for SummarIQ
// Handles all API calls to Groq and email services

class ApiHandler {
    constructor() {
        this.retryCount = 0;
        this.maxRetries = 3;
    }

    // Generate summary using Groq API
    async generateSummary(text, mode = 'paragraph', length = 2, customPrompt = '') {
        if (!CONFIG.GROQ_API.KEY) {
            throw new Error('API key not configured. Please set up your Groq API key.');
        }

        const lengthDescription = CONFIG.SUMMARY.LENGTH_MAP[length];
        const maxTokens = CONFIG.SUMMARY.MAX_TOKENS[length];

        let systemPrompt = '';
        let userPrompt = '';

        // Create prompts based on mode
        if (mode === 'bullet') {
            systemPrompt = `You are a professional meeting summarizer. Create ${lengthDescription} bullet point summaries that are clear and actionable.`;
            userPrompt = `Please summarize the following text in bullet points format:\n\n${text}`;
        } else if (mode === 'custom' && customPrompt) {
            systemPrompt = `You are a professional text summarizer. Follow the user's specific instructions while maintaining clarity and accuracy.`;
            userPrompt = `Please summarize the following text with this specific instruction: "${customPrompt}"\n\nText to summarize:\n${text}`;
        } else {
            systemPrompt = `You are a professional meeting summarizer. Create ${lengthDescription} paragraph summaries that capture key information and maintain context.`;
            userPrompt = `Please summarize the following meeting notes or text:\n\n${text}`;
        }

        const requestData = {
            model: CONFIG.GROQ_API.MODEL,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            temperature: 0.3,
            max_tokens: maxTokens,
        };

        try {
            console.log('📤 Generating summary...');
            
            const response = await fetch(CONFIG.GROQ_API.URL, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${CONFIG.GROQ_API.KEY}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                const errorMessage = errorData?.error?.message || `HTTP ${response.status}: ${response.statusText}`;
                throw new Error(errorMessage);
            }

            const data = await response.json();
            
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                throw new Error('Invalid response format from API');
            }

            const summary = data.choices[0].message.content.trim();
            console.log('✅ Summary generated successfully');
            
            return summary;

        } catch (error) {
            console.error('❌ API Error:', error.message);
            
            // Handle specific errors
            if (error.message.includes('401')) {
                throw new Error('Invalid API key. Please check your Groq API key.');
            } else if (error.message.includes('429')) {
                throw new Error('Rate limit exceeded. Please try again in a moment.');
            } else if (error.message.includes('quota')) {
                throw new Error('API quota exceeded. Please check your Groq account.');
            }
            
            throw error;
        }
    }

    // Send email with summary
    async sendEmail(recipientEmail, summary) {
        const emailData = {
            to: recipientEmail,
            subject: 'Meeting Summary from SummarIQ',
            text: summary,
            html: this.generateEmailHTML(summary)
        };

        try {
            console.log(`📧 Sending email to: ${recipientEmail}`);
            
            const response = await fetch(CONFIG.EMAIL_API.CURRENT_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(emailData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || `HTTP ${response.status}: Failed to send email`);
            }

            if (result.success) {
                console.log('✅ Email sent successfully');
                return result;
            } else {
                throw new Error(result.message || 'Failed to send email');
            }

        } catch (error) {
            console.error('❌ Email Error:', error.message);
            
            // Handle specific email errors
            if (error.message.includes('network') || error.message.includes('fetch')) {
                throw new Error('Network error. Please check your internet connection.');
            } else if (error.message.includes('auth')) {
                throw new Error('Email authentication failed. Please contact support.');
            }
            
            throw error;
        }
    }

    // Generate HTML email template
    generateEmailHTML(summary) {
        return `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
                <div style="background: white; border-radius: 15px; padding: 40px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #48bb78; font-size: 2.5rem; margin: 0; font-weight: 700;">SummarIQ</h1>
                        <p style="color: #667eea; font-size: 1.1rem; margin: 10px 0 0 0;">AI Meeting Text Summarizer</p>
                    </div>
                    
                    <div style="border-bottom: 3px solid #48bb78; margin-bottom: 30px;"></div>
                    
                    <h2 style="color: #2d3748; font-size: 1.5rem; margin-bottom: 20px;">
                        📄 Meeting Summary
                    </h2>
                    
                    <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                        Please find your AI-generated meeting summary below:
                    </p>
                    
                    <div style="background: linear-gradient(135deg, #f0fff4 0%, #e6fffa 100%); border-left: 5px solid #48bb78; padding: 25px; margin: 25px 0; border-radius: 0 12px 12px 0;">
                        <div style="white-space: pre-wrap; font-family: 'Segoe UI', system-ui, sans-serif; font-size: 15px; line-height: 1.8; color: #2d3748;">${summary}</div>
                    </div>
                    
                    <div style="margin-top: 40px; padding: 25px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; text-align: center;">
                        <p style="color: white; font-size: 16px; margin: 0; line-height: 1.6;">
                            Best regards,<br>
                            <strong style="font-size: 20px; display: inline-block; margin-top: 5px;">SummarIQ Team</strong>
                        </p>
                    </div>
                    
                    <div style="margin-top: 30px; text-align: center; border-top: 2px solid #e2e8f0; padding-top: 25px;">
                        <p style="color: #718096; font-size: 13px; margin: 0; line-height: 1.5;">
                            Generated by <strong>SummarIQ AI Meeting Summarizer</strong><br>
                            <span style="color: #48bb78; font-weight: 600;">✨ Powered by AI Technology</span>
                        </p>
                    </div>
                </div>
            </div>
        `;
    }

    // Validate email format
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Check API key validity
    async testApiKey() {
        try {
            const testResponse = await this.generateSummary(
                "This is a test message to verify API connectivity.", 
                "paragraph", 
                1
            );
            return testResponse && testResponse.length > 0;
        } catch (error) {
            return false;
        }
    }
}

// Create global API handler instance
const apiHandler = new ApiHandler();

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ApiHandler;
} else {
    window.apiHandler = apiHandler;
}