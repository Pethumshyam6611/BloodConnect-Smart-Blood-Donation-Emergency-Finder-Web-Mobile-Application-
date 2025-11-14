# 🩸 BloodConnect - Smart Blood Donation & Emergency Finder

> **A modern, AI-powered platform connecting blood donors with recipients instantly**

BloodConnect is a comprehensive full-stack application that revolutionizes blood donation by leveraging AI, real-time location services, and instant notifications to save lives during emergencies.

![Platform](https://img.shields.io/badge/Platform-Web%20%7C%20iOS%20%7C%20Android-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Status-Production%20Ready-success)

---

## ✨ Features

### 🤖 AI-Powered Donor Matching
- **Smart Matching Algorithm**: Uses Google Gemini AI to match donors based on blood group, distance, donation history, and eligibility
- **Priority Scoring**: AI analyzes emergency urgency and recommends optimal response
- **Shortage Prediction**: Predicts blood shortages before they occur using historical data

### 📍 Real-Time Location Services
- **Live Donor Map**: View nearby donors and blood banks in real-time
- **Geo-fencing**: Automatically notify donors within specified radius
- **Route Navigation**: Integrated maps for quick navigation

### 🚨 Emergency Broadcast System
- **Instant Alerts**: Push notifications to all eligible donors within range
- **Multi-Platform**: Notifications across web and mobile apps
- **Smart Prioritization**: Critical cases get higher priority

### 👥 Community Features
- **Social Feed**: Share urgent requests, donation camps, and success stories
- **Donation History**: Track your impact with detailed donation records
- **Digital Donor Card**: QR-code based identity verification

### 🏥 Hospital Dashboard
- **Inventory Management**: Track blood bank stock levels
- **Shortage Alerts**: Automatic alerts for low inventory
- **Appointment Scheduling**: Manage donor appointments

---

## 🏗️ Tech Stack

### **Backend**
- **Runtime**: Node.js + Express.js
- **Language**: TypeScript
- **Database**: MySQL with Prisma ORM
- **Real-time**: Socket.IO for WebSocket connections
- **AI**: Google Gemini API
- **Auth**: JWT-based authentication
- **Security**: Helmet, rate limiting, CORS

### **Frontend (Web)**
- **Framework**: React 18 + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Google Jules Design System)
- **Font**: Roboto
- **State Management**: Zustand
- **API Client**: Axios
- **Maps**: Leaflet / React Leaflet
- **Charts**: Recharts
- **Icons**: Lucide React

### **Mobile App**
- **Framework**: React Native + Expo
- **Styling**: NativeWind (Tailwind for React Native)
- **Navigation**: React Navigation
- **Maps**: React Native Maps
- **Push Notifications**: Expo Notifications
- **QR Scanning**: Expo Barcode Scanner

---

## 📁 Project Structure

```
BloodConnect/
├── backend/                    # Node.js + Express API
│   ├── src/
│   │   ├── config/            # Database & AI config
│   │   ├── controllers/       # Route controllers
│   │   ├── middleware/        # Auth, error handling
│   │   ├── models/            # Database models
│   │   ├── routes/            # API routes
│   │   ├── services/          # Business logic (AI, notifications)
│   │   ├── types/             # TypeScript types
│   │   ├── utils/             # Helper functions
│   │   └── server.ts          # Main server file
│   ├── prisma/                # Database schema
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                   # React Web App
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API & Socket services
│   │   ├── hooks/             # Custom React hooks
│   │   ├── types/             # TypeScript types
│   │   ├── utils/             # Helper functions
│   │   ├── App.tsx            # Main app component
│   │   └── main.tsx           # Entry point
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── mobile/                     # React Native App
│   ├── src/
│   │   ├── components/        # Mobile UI components
│   │   ├── screens/           # App screens
│   │   ├── services/          # API services
│   │   ├── hooks/             # Custom hooks
│   │   └── types/             # TypeScript types
│   ├── assets/                # Images, icons
│   ├── App.tsx                # Root component
│   ├── app.json               # Expo config
│   ├── package.json
│   ├── tailwind.config.js
│   └── babel.config.js
│
└── README.md                   # This file
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: v18+
- **MySQL**: v8+
- **npm** or **yarn**
- **Expo CLI** (for mobile): `npm install -g expo-cli`
- **Google Gemini API Key**: Get from [Google AI Studio](https://makersuite.google.com/)

### Installation

#### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/bloodconnect.git
cd bloodconnect
```

#### 2️⃣ Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
nano .env  # or use your preferred editor

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Start development server
npm run dev
```

**Backend runs on**: `http://localhost:5000`

#### 3️⃣ Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

**Frontend runs on**: `http://localhost:5173`

#### 4️⃣ Mobile App Setup

```bash
cd mobile

# Install dependencies
npm install

# Start Expo
npm start

# Press 'i' for iOS simulator
# Press 'a' for Android emulator
# Scan QR code with Expo Go app for physical device
```

---

## ⚙️ Environment Configuration

### Backend (.env)

```env
# Database
DATABASE_URL="mysql://username:password@localhost:3306/bloodconnect"

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d

# AI
GEMINI_API_KEY=your_gemini_api_key

# CORS
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### Mobile (.env)

```env
API_URL=http://your-local-ip:5000/api
SOCKET_URL=http://your-local-ip:5000
```

---

## 📊 Database Schema

The application uses MySQL with the following key models:

- **User**: Core user authentication
- **DonorProfile**: Donor information and eligibility
- **RecipientProfile**: Recipient details
- **HospitalProfile**: Hospital information
- **BloodRequest**: Emergency blood requests
- **BloodInventory**: Hospital blood bank stock
- **DonationAppointment**: Scheduled donations
- **DonationHistory**: Past donations
- **Notification**: User notifications
- **AIMatchHistory**: AI donor matching records
- **Post**: Community feed posts

See `backend/prisma/schema.prisma` for complete schema.

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register       # Register new user
POST   /api/auth/login          # Login
GET    /api/auth/me             # Get current user
PATCH  /api/auth/profile        # Update profile
POST   /api/auth/change-password # Change password
```

### Donors
```
POST   /api/donors/profile            # Create/update donor profile
GET    /api/donors/profile            # Get donor profile
GET    /api/donors/history            # Get donation history
GET    /api/donors/appointments       # Get appointments
PATCH  /api/donors/toggle-availability # Toggle notifications
```

### Blood Requests
```
POST   /api/requests              # Create emergency request
GET    /api/requests              # Get all requests
GET    /api/requests/:id          # Get single request
PATCH  /api/requests/:id/status   # Update request status
POST   /api/requests/:id/respond  # Donor response
```

---

## 🎨 UI Design System

BloodConnect follows **Google's Jules Design System** principles:

- **Typography**: Roboto font family
- **Colors**: Red primary palette (#F44336) with neutral grays
- **Components**: Material-inspired elevation and shadows
- **Glassmorphism**: Frosted glass effects for modern look
- **Animations**: Smooth transitions and micro-interactions

---

## 🔔 Push Notifications

### Web
Uses **Service Workers** and **Web Push API**

### Mobile
Uses **Expo Notifications** with:
- Critical alerts for emergencies
- Standard notifications for updates
- Silent notifications for background sync

---

## 🗺️ Maps Integration

### Web
- **Leaflet** with OpenStreetMap
- Custom markers for donors and hospitals
- Real-time position updates

### Mobile
- **React Native Maps**
- Live location tracking
- Route planning

---

## 🤖 AI Features

### Donor Matching
```typescript
// AI analyzes:
- Blood group compatibility (25% weight)
- Distance from request (35% weight)
- Donation history (20% weight)
- Eligibility status (20% weight)

// Returns ranked list of donors
```

### Emergency Prioritization
```typescript
// AI considers:
- Urgency level
- Patient age
- Diagnosis
- Units required

// Outputs: Priority score (0-100) + reasoning
```

### Shortage Prediction
```typescript
// Analyzes:
- Current stock levels
- Historical usage patterns
- Seasonal trends

// Predicts shortages 7+ days in advance
```

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# Mobile tests
cd mobile
npm test
```

---

## 📱 Building for Production

### Web
```bash
cd frontend
npm run build
# Output in frontend/dist
```

### Mobile
```bash
cd mobile

# Android
eas build --platform android

# iOS
eas build --platform ios
```

---

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Password hashing (bcrypt)
- ✅ Rate limiting
- ✅ CORS protection
- ✅ Helmet security headers
- ✅ Input validation
- ✅ SQL injection prevention (Prisma)
- ✅ XSS protection

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Authors

**BloodConnect Team**

---

## 🙏 Acknowledgments

- Google Gemini AI for intelligent matching
- Expo for cross-platform mobile development
- Prisma for elegant database access
- Socket.IO for real-time features
- The open-source community

---

## 📞 Support

For support, email support@bloodconnect.com or open an issue on GitHub.

---

## 🗺️ Roadmap

- [ ] SMS notifications
- [ ] Multi-language support
- [ ] Blockchain-verified donation certificates
- [ ] Integration with national health databases
- [ ] AI chatbot for donor queries
- [ ] Gamification and rewards system

---

**Made with ❤️ to save lives**
