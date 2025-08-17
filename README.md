# 🚀 SummarIQ Deployment Guide

Complete guide for running locally and deploying to Netlify with secure environment variables.

## 📁 Project Structure (Final)

```
summariq/
├── 📁 public/
│   ├── index.html          # Main HTML file
│   ├── styles.css          # Stylesheet
│   ├── config.js           # Configuration
│   ├── api.js              # API handlers
│   ├── ui.js               # UI handlers
│   └── app.js              # Main app controller
├── 📁 netlify/
│   └── 📁 functions/
│       └── send-email.js   # Serverless email function
├── server.js               # Node.js backend (for local dev)
├── package.json            # Dependencies
├── netlify.toml            # Netlify config
├── .env.example            # Environment template
├── .gitignore              # Git ignore file
└── README.md               # Documentation
```

## 🛠️ Local Development Setup

### Prerequisites
- Node.js 16+ installed
- Gmail account with 2FA enabled
- Groq API account (free)

### Step 1: Clone/Download Project
```bash
# If from GitHub
git clone https://github.com/your-username/summariq.git
cd summariq

# Or create new directory and add files
mkdir summariq
cd summariq
# (Add all the project files here)
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Setup Environment Variables
```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your credentials
nano .env  # or use your preferred editor
```

Update `.env` with your credentials:
```env
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-char-app-password
GROQ_API_KEY=gsk_your-groq-api-key
PORT=3000
NODE_ENV=development
```

### Step 4: Get Required Credentials

#### Gmail App Password:
1. Enable 2-Factor Authentication on Google Account
2. Go to [Google Account Settings](https://myaccount.google.com)
3. Security → 2-Step Verification → App passwords
4. Generate password for "Mail"
5. Use the 16-character password in `.env`

#### Groq API Key:
1. Visit [Groq Console](https://console.groq.com)
2. Create free account
3. Generate API key
4. Copy key starting with `gsk_`

### Step 5: Run Locally
```bash
# Start development server
npm run dev

# Or regular start
npm start
```

Access at: `http://localhost:3000`

## 🌐 Netlify Deployment

### Method 1: Direct Deployment (Recommended)

#### Step 1: Prepare Files
Ensure your project has this structure:
```
project-folder/
├── public/ (with all HTML, CSS, JS files)
├── netlify/functions/ (with send-email.js)
├── package.json
├── netlify.toml
└── .gitignore
```

#### Step 2: Deploy to Netlify
1. Go to [Netlify](https://netlify.app)
2. Drag and drop your project folder
3. Or connect GitHub repository

#### Step 3: Set Environment Variables
1. Go to Site Settings → Environment Variables
2. Add these variables:
   ```
   GMAIL_USER = your-email@gmail.com
   GMAIL_APP_PASSWORD = your-app-password
   GROQ_API_KEY = gsk_your-api-key
   ```

### Method 2: GitHub + Netlify

#### Step 1: Secure GitHub Upload
```bash
# Initialize git repository
git init

# Add .gitignore FIRST
echo ".env" > .gitignore
echo "node_modules/" >> .gitignore

# Add files (excluding .env)
git add .
git commit -m "Initial secure commit"

# Add remote and push
git remote add origin https://github.com/your-username/summariq.git
git push -u origin main
```

#### Step 2: Connect to Netlify
1. New site from Git → Choose your repository
2. Build settings should auto-configure from `netlify.toml`
3. Deploy site

#### Step 3: Configure Environment Variables
Same as Method 1, Step 3

## 🔧 Configuration Options

### Frontend API Key Setup
The app can handle API keys in multiple ways:

1. **User Input (Recommended for public deployment)**: 
   - App prompts user for API key
   - Stored in browser localStorage
   - Most secure for public repos

2. **Build-time Variables**:
   - Set during Netlify build process
   - Good for private deployments

3. **Hardcoded (NOT recommended)**:
   - Only for private development

### Email Service Options

#### Option 1: Netlify Functions (Recommended)
- Serverless email sending
- Secure backend processing
- No server maintenance required

#### Option 2: External Email API
- Services like EmailJS, SendGrid
- No backend required
- May have usage limits

## 📋 Testing Your Deployment

### Local Testing
```bash
# Test server start
npm start

# Test email endpoint (if running locally)
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{"to":"test@example.com","subject":"Test","text":"Test message"}'

# Check health endpoint
curl http://localhost:3000/health
```

### Production Testing
1. **Basic functionality**:
   - Upload/paste text → Generate summary
   - Try different modes and lengths
   - Test copy and download features

2. **Email functionality**:
   - Generate a summary
   - Try sending to your email
   - Check spam folder if not received

3. **Error handling**:
   - Test with invalid email addresses
   - Test without API key (should prompt)
   - Test with very long text

## 🔒 Security Checklist

- [ ] ✅ No API keys in frontend code
- [ ] ✅ Environment variables set in Netlify
- [ ] ✅ `.env` file in `.gitignore`
- [ ] ✅ Gmail app password (not regular password)
- [ ] ✅ CORS properly configured
- [ ] ✅ Input validation in place
- [ ] ✅ Error handling implemented

## 🐛 Troubleshooting

### Common Issues

**Email not sending:**
```bash
# Check environment variables in Netlify
# Verify Gmail app password is correct
# Ensure 2FA is enabled on Gmail account
```

**API key errors:**
```bash
# Verify Groq API key is valid
# Check API key format (starts with gsk_)
# Ensure sufficient API quota
```

**Build failures:**
```bash
# Check netlify.toml configuration
# Verify all files are in correct directories
# Check Node.js version compatibility
```

**Functions not working:**
```bash
# Verify functions are in netlify/functions/ directory
# Check function file names match exactly
# Review function logs in Netlify dashboard
```

### Logs and Debugging

#### Netlify Function Logs:
```bash
# View logs in Netlify dashboard
Site → Functions → View logs

# Or use Netlify CLI
netlify functions:log send-email
```

#### Local Development:
```bash
# Enable debug mode
NODE_ENV=development npm run dev

# Check browser console for errors
# Review network tab for failed requests
```

## 📊 Performance Tips

### Optimization Strategies:
1. **API Usage**: Cache responses when possible
2. **Email Service**: Implement rate limiting
3. **Frontend**: Minimize API calls during development
4. **Error Handling**: Provide clear user feedback

### Monitoring:
- Monitor Netlify function usage
- Check Groq API quota usage
- Set up email delivery monitoring

## 🆙 Updates and Maintenance

### Updating Dependencies:
```bash
# Check for updates
npm outdated

# Update packages
npm update

# Update package.json
npm install package-name@latest
```

### Feature Updates:
- Keep API endpoints backward compatible
- Test thoroughly before deploying
- Monitor error rates after updates

## 📞 Support

If you encounter issues:

1. **Check this guide first**
2. **Review browser console errors**
3. **Verify all credentials are correct**
4. **Test with simple examples**
5. **Check Netlify function logs**

## 🎯 Success Indicators

Your deployment is successful when:
- ✅ App loads without errors
- ✅ Text summarization works
- ✅ Email sending functions properly
- ✅ All UI interactions work smoothly
- ✅ No console errors
- ✅ Responsive design works on mobile

---

**🎉 Congratulations!** Your secure SummarIQ deployment is now ready!