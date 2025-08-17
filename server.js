// server.js - Secure Node.js backend for SummarIQ with environment variables
require('dotenv').config();

const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: [
        'http://localhost:3001',
        'http://127.0.0.1:3001',
        'https://*.netlify.app',
        'https://*.netlify.com'
    ],
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files from public directory
app.use(express.static('public'));

// Email configuration using environment variables
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
    },
    tls: {
        rejectUnauthorized: false
    }
});

// Verify email configuration on startup
transporter.verify((error, success) => {
    if (error) {
        console.log('⚠️  Email configuration issue:', error.message);
        console.log('📧 Email service may not work properly. Check your .env file.');
    } else {
        console.log('✅ Email service ready');
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'SummarIQ server running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Email sending endpoint
app.post('/api/send-email', async (req, res) => {
    try {
        const { to, subject, text, html } = req.body;

        // Validation
        if (!to || !subject || (!text && !html)) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: to, subject, and text/html'
            });
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(to)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email address format'
            });
        }

        // Check if email service is configured
        if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
            return res.status(500).json({
                success: false,
                message: 'Email service not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD environment variables.'
            });
        }

        // Prepare email options
        const mailOptions = {
            from: `"SummarIQ AI Summarizer" <${process.env.GMAIL_USER}>`,
            to: to,
            subject: subject,
            text: text,
            html: html || generateDefaultEmailHTML(text)
        };

        // Send email
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email sent:', info.messageId);

        res.json({
            success: true,
            message: 'Email sent successfully',
            messageId: info.messageId,
            recipient: to
        });

    } catch (error) {
        console.error('❌ Email error:', error.message);
        
        // Handle specific errors
        let statusCode = 500;
        let message = 'Failed to send email';

        if (error.code === 'EAUTH') {
            message = 'Email authentication failed. Please check your credentials.';
        } else if (error.code === 'ECONNECTION') {
            message = 'Unable to connect to email service. Please try again later.';
        }

        res.status(statusCode).json({
            success: false,
            message: message
        });
    }
});

// Generate default HTML email template
function generateDefaultEmailHTML(summary) {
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

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Server error:', error);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// Handle 404 errors
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 SummarIQ server running on port ${PORT}`);
    console.log(`🌐 Access at: http://localhost:${PORT}`);
    console.log(`📧 Email service: ${process.env.GMAIL_USER ? 'Configured' : 'Not configured'}`);
    console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});