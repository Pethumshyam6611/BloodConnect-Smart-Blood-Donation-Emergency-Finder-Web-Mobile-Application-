# 📦 BloodConnect - Detailed Installation Guide

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Database Setup](#database-setup)
3. [Backend Installation](#backend-installation)
4. [Frontend Installation](#frontend-installation)
5. [Mobile App Installation](#mobile-app-installation)
6. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Required Software
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher (comes with Node.js)
- **MySQL**: v8.0 or higher
- **Git**: Latest version

### Optional Software
- **Expo CLI**: For mobile development (`npm install -g expo-cli`)
- **MySQL Workbench**: For database management
- **Postman**: For API testing

### Hardware Requirements
- **RAM**: Minimum 8GB (16GB recommended)
- **Storage**: At least 5GB free space
- **Processor**: Multi-core processor recommended

---

## Database Setup

### 1. Install MySQL

#### macOS (using Homebrew)
```bash
brew install mysql@8.0
brew services start mysql@8.0
```

#### Ubuntu/Debian
```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
sudo systemctl enable mysql
```

#### Windows
Download and install from [MySQL Official Website](https://dev.mysql.com/downloads/mysql/)

### 2. Create Database

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE bloodconnect;

# Create user (optional but recommended)
CREATE USER 'bloodconnect_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON bloodconnect.* TO 'bloodconnect_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Verify Database Connection

```bash
mysql -u bloodconnect_user -p bloodconnect
```

---

## Backend Installation

### Step 1: Navigate to Backend Directory

```bash
cd backend
```

### Step 2: Install Dependencies

```bash
npm install
```

If you encounter errors, try:
```bash
npm install --legacy-peer-deps
```

### Step 3: Configure Environment Variables

Create `.env` file:
```bash
cp .env.example .env
```

Edit `.env` file:
```env
# Database URL
DATABASE_URL="mysql://bloodconnect_user:your_secure_password@localhost:3306/bloodconnect"

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=generate_a_random_32_character_string_here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=generate_another_random_string
JWT_REFRESH_EXPIRE=30d

# CORS
FRONTEND_URL=http://localhost:5173
MOBILE_APP_SCHEME=bloodconnect://

# Google Gemini AI API
GEMINI_API_KEY=your_gemini_api_key_from_google_ai_studio

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM="BloodConnect <noreply@bloodconnect.com>"

# Push Notifications
EXPO_ACCESS_TOKEN=your_expo_access_token

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_DIR=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Step 4: Generate Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and paste it in your `.env` file

### Step 5: Generate JWT Secrets

```bash
# Generate random strings for JWT secrets
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run this twice and use the outputs for `JWT_SECRET` and `JWT_REFRESH_SECRET`.

### Step 6: Setup Prisma

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations (create database tables)
npm run prisma:migrate

# (Optional) Open Prisma Studio to view database
npm run prisma:studio
```

### Step 7: Start Backend Server

```bash
# Development mode with hot reload
npm run dev

# Production mode
npm run build
npm start
```

**Backend should now be running on**: `http://localhost:5000`

Test it:
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "BloodConnect API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Frontend Installation

### Step 1: Navigate to Frontend Directory

```bash
cd frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create `.env` file:
```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### Step 4: Start Development Server

```bash
npm run dev
```

**Frontend should now be running on**: `http://localhost:5173`

### Step 5: Build for Production

```bash
npm run build

# Preview production build
npm run preview
```

---

## Mobile App Installation

### Step 1: Install Expo CLI

```bash
npm install -g expo-cli
```

### Step 2: Navigate to Mobile Directory

```bash
cd mobile
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment

Create `.env`:
```env
# Replace YOUR_LOCAL_IP with your computer's IP address
# Find it using: ipconfig (Windows) or ifconfig (Mac/Linux)
API_URL=http://YOUR_LOCAL_IP:5000/api
SOCKET_URL=http://YOUR_LOCAL_IP:5000
```

Example:
```env
API_URL=http://192.168.1.100:5000/api
SOCKET_URL=http://192.168.1.100:5000
```

### Step 5: Start Expo

```bash
npm start
```

### Step 6: Run on Device/Emulator

#### On Physical Device:
1. Install **Expo Go** app from:
   - iOS: App Store
   - Android: Play Store
2. Scan the QR code shown in terminal

#### On iOS Simulator (Mac only):
```bash
npm run ios
```

#### On Android Emulator:
```bash
npm run android
```

---

## Verification Checklist

After installation, verify everything works:

### Backend ✅
- [ ] Server starts without errors
- [ ] Database connection successful
- [ ] `/health` endpoint returns 200 OK
- [ ] Prisma Studio opens successfully
- [ ] No TypeScript compilation errors

### Frontend ✅
- [ ] Development server starts
- [ ] Landing page loads
- [ ] No console errors
- [ ] Can navigate to login/register pages
- [ ] Tailwind CSS styles are applied

### Mobile ✅
- [ ] Expo starts successfully
- [ ] App loads on device/emulator
- [ ] Bottom navigation works
- [ ] No red error screens

---

## Troubleshooting

### Common Issues

#### 1. "Cannot find module" errors

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 2. MySQL connection refused

**Solution:**
```bash
# Check if MySQL is running
sudo systemctl status mysql  # Linux
brew services list           # macOS

# Start MySQL if not running
sudo systemctl start mysql   # Linux
brew services start mysql@8.0 # macOS
```

#### 3. Prisma migration errors

**Solution:**
```bash
# Reset database (⚠️ WARNING: Deletes all data)
npm run prisma:migrate:reset

# Or manually drop and recreate database
mysql -u root -p
DROP DATABASE bloodconnect;
CREATE DATABASE bloodconnect;
EXIT;

# Then run migrations again
npm run prisma:migrate
```

#### 4. Port already in use

**Solution:**
```bash
# Find process using port 5000
lsof -i :5000          # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process or change port in .env
PORT=5001
```

#### 5. Gemini API errors

**Solution:**
- Verify API key is correct
- Check if you have API credits
- Ensure no extra spaces in `.env` file
- Try regenerating the API key

#### 6. Frontend can't connect to backend

**Solution:**
- Ensure backend is running
- Check CORS settings in backend
- Verify `VITE_API_URL` in frontend `.env`
- Check browser console for errors

#### 7. Mobile app can't connect

**Solution:**
- Use your computer's local IP, not `localhost`
- Ensure phone and computer are on same Wi-Fi
- Check firewall settings
- Restart Expo development server

---

## Next Steps

After successful installation:

1. **Create Test User**: Use Postman or frontend to register
2. **Test API Endpoints**: Use Postman collection (see `docs/api.md`)
3. **Explore Prisma Studio**: View and edit database records
4. **Check Real-time Features**: Test Socket.IO connections
5. **Configure AI**: Test Gemini API integration

---

## Getting Help

- **Documentation**: Check `README.md` for features
- **API Docs**: See `docs/API.md` for endpoint details
- **GitHub Issues**: Report bugs and request features
- **Community**: Join our Discord/Slack channel

---

## Production Deployment

For production deployment guides:
- See `docs/DEPLOYMENT.md` (coming soon)
- Consider using:
  - **Backend**: AWS, Google Cloud, DigitalOcean
  - **Frontend**: Vercel, Netlify, AWS S3
  - **Database**: AWS RDS, Google Cloud SQL
  - **Mobile**: Expo EAS Build

---

**Installation complete! 🎉**

Now you're ready to start developing or using BloodConnect!
