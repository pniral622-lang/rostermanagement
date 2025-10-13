# Roster Management System v2 (Full-Stack)

<div align="center">
  <img src="https://img.shields.io/badge/React-19.1.1-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React 19.1.1" />
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/Express.js-4.19.2-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js 4.19.2" />
  <img src="https://img.shields.io/badge/MongoDB-8.0.3-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/TypeScript-5.8.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.8.2" />
  <img src="https://img.shields.io/badge/Puppeteer-21.5.2-40B5A4?style=for-the-badge&logo=puppeteer&logoColor=white" alt="Puppeteer 21.5.2" />
</div>

<div align="center">
  <h3>A modern, full-stack web application for managing employee shifts, built with React 19, Node.js, Express.js, MongoDB, and TypeScript</h3>
</div>

---

## 🌟 Overview

The Roster Management System v2 is a comprehensive, full-stack web application that provides complete shift management, real-time notifications, and PDF generation capabilities. This system meets professor requirements with Node.js + Express.js backend, MongoDB database, Nodemailer email service, dummy SMS implementation, and Puppeteer PDF generation.

### ✨ Key Features

- **🔄 Intelligent Shift Marketplace** - Employee-driven shift swapping with conflict detection
- **🚨 Emergency Shift Management** - Priority notifications for critical coverage needs
- **📅 Interactive Weekly Roster** - Visual schedule with real-time status indicators
- **📧 Email Notifications** - Nodemailer integration with customizable templates
- **📱 SMS Notifications** - Dummy SMS service for testing and development
- **📄 PDF Generation** - Puppeteer-powered server-side PDF reports
- **💾 MongoDB Persistence** - Robust data storage with Mongoose ODM
- **🔗 RESTful API** - Well-structured backend API endpoints
- **👥 User Profile Management** - Dynamic employee switching and preferences
- **🌙 Dark/Light Mode Support** - Adaptive theming for user comfort
- **📱 Responsive Design** - Optimized for desktop and mobile devices

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or later) - [Download here](https://nodejs.org/)
- **MongoDB** (Community Edition) - [Download here](https://www.mongodb.com/try/download/community)
- **npm** (v9 or later) - Usually comes with Node.js
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd RMS_v2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables** (optional)
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configurations if needed.

4. **Start MongoDB**
   ```bash
   # macOS (with Homebrew)
   brew services start mongodb-community
   
   # Linux (systemd)
   sudo systemctl start mongod
   
   # Windows
   net start MongoDB
   ```

5. **Start the application**
   
   **Option A: Using startup scripts (recommended)**
   ```bash
   # Linux/macOS
   ./startup.sh
   
   # Windows (PowerShell)
   .\startup.ps1
   ```
   
   **Option B: Manual start**
   ```bash
   npm run dev  # Starts both frontend and backend
   ```

6. **Access the application**
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:5000
   - **API Health Check**: http://localhost:5000/api/health

---

## 🏗️ Technology Stack

### Frontend
- **React 19.1.1** with TypeScript 5.8.2
- **Vite 6.2.0** for fast development and building
- **Tailwind CSS** for styling (CDN version)
- **Axios** for API communication

### Backend
- **Node.js** (v18 or later required)
- **Express.js 4.19.2** for server framework
- **MongoDB** with **Mongoose 8.0.3** for data persistence
- **Nodemailer 6.9.7** for email notifications
- **Puppeteer 21.5.2** for PDF generation
- **CORS** enabled for cross-origin requests

### Development Tools
- **TypeScript** for type safety
- **Concurrently** for running frontend and backend together
- **Nodemon** for backend auto-restart
- **dotenv** for environment configuration

## 📁 Project Structure

```
RMS_v2/
├── server/                 # Backend source code
│   ├── config/
│   │   └── database.js     # MongoDB connection
│   ├── models/             # Mongoose schemas
│   │   ├── Employee.js
│   │   ├── Shift.js
│   │   └── Notification.js
│   ├── routes/             # API routes
│   │   ├── employees.js
│   │   ├── shifts.js
│   │   ├── notifications.js
│   │   └── pdf.js
│   ├── services/           # Business logic
│   │   ├── emailService.js
│   │   ├── smsService.js
│   │   ├── notificationService.js
│   │   └── pdfService.js
│   └── server.js           # Express server entry point
├── src/                    # Frontend source (React)
│   ├── App.tsx             # Main React component
│   ├── types.ts            # TypeScript interfaces
│   ├── constants.ts        # Application constants
│   ├── apiService.js       # API communication layer
│   └── index.tsx           # React entry point
├── index.html              # Main HTML template
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
├── .env                    # Environment variables
├── startup.sh              # Linux/macOS startup script
└── startup.ps1             # Windows PowerShell startup script
```

## 🎯 Core Functionality

### Shift Management
- **Shift States**: Assigned, Available, Emergency
- **Conflict Detection**: Automatic overlap prevention including overnight shifts
- **Business Rules**: Marketplace integrity enforcement
- **Real-time Updates**: Instant status changes and notifications

### User Management
- **Employee Profiles**: Name, position, notification preferences
- **Dynamic Switching**: Multi-user environment simulation
- **Data Persistence**: MongoDB integration for session continuity
- **Onboarding**: Automated welcome emails for new users

### Notification System
- **Multi-Channel**: Email and SMS support
- **Smart Filtering**: Preference-based message routing
- **Priority Handling**: Critical alerts and routine notifications
- **Interactive Management**: Read/unread status tracking

### Reporting & Export
- **PDF Generation**: Professional multi-page reports
- **Visual Elements**: HTML-to-canvas rendering
- **Comprehensive Data**: Statistics, schedules, and analytics
- **Professional Formatting**: Headers, footers, and metadata

## 🔧 Available Scripts

```bash
# Development
npm run dev          # Start development server with hot reload

# Production
npm run build        # Create optimized production build
npm run preview      # Preview production build locally
```

## 🏢 Target Industries

This system is specifically designed for organizations with shift-based operations:

- **Healthcare** - Hospitals, clinics, nursing homes
- **Retail** - Stores, warehouses, distribution centers
- **Hospitality** - Hotels, restaurants, event venues
- **Manufacturing** - Production facilities, assembly lines
- **Security** - Guard services, monitoring centers
- **Transportation** - Logistics, delivery services

## 📊 Features Overview

### Dashboard
- Personal shift overview
- Emergency shift alerts
- Quick access to marketplace
- Notification summary

### Shift Marketplace
- Available shift listings
- Conflict detection
- One-click claiming
- Business rule enforcement

### Weekly Roster
- Complete team schedule
- Visual status indicators
- PDF export functionality
- Color-coded shift types

### Communication
- Email message center
- SMS notifications
- Preference management
- Automated onboarding

### Settings & Management
- User preferences
- Data management
- Reset functionality
- Profile switching

## 🔒 Data & Privacy

- **Client-Side Only**: No backend or server dependencies
- **Local Storage**: All data stored in browser localStorage
- **No External Transmission**: Data never leaves your device
- **Reset Capability**: Clear all data and restore defaults
- **Privacy Focused**: No tracking or analytics

## 🎨 Design System

- **Modern UI**: Clean, professional interface
- **Responsive Layout**: Mobile and desktop optimized
- **Dark/Light Themes**: Automatic theme detection
- **Accessibility**: WCAG compliance considerations
- **Visual Hierarchy**: Clear information organization

## 🚀 Performance

- **Fast Startup**: Vite-powered development and build
- **Efficient Rendering**: React 19 with optimized hooks
- **Code Splitting**: ES modules for optimal loading
- **Memory Management**: Efficient state handling
- **Type Safety**: Comprehensive TypeScript coverage

## 🔧 Development

### Build System
- **Vite**: Lightning-fast builds and hot module replacement
- **TypeScript**: Strict type checking and modern JavaScript features
- **ES Modules**: Standard module system for optimal tree shaking
- **Import Maps**: Efficient dependency management

### Code Quality
- **TypeScript Strict Mode**: Maximum type safety
- **Component Architecture**: Reusable and maintainable design
- **React Best Practices**: Hooks, memoization, and optimization
- **Error Handling**: Comprehensive error boundaries and fallbacks

## 📚 Documentation

For comprehensive technical documentation, open `documentation.html` in your browser for detailed information about:
- System architecture
- Component design
- API reference
- Implementation details
- Best practices

## 🗺️ API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### Employees
- `GET /employees` - Get all employees
- `GET /employees/:id` - Get employee by ID
- `POST /employees` - Create new employee
- `PUT /employees/:id` - Update employee
- `DELETE /employees/:id` - Delete employee

#### Shifts
- `GET /shifts` - Get all shifts (with optional filters)
- `GET /shifts/:id` - Get shift by ID
- `POST /shifts` - Create new shift
- `PUT /shifts/:id` - Update shift
- `DELETE /shifts/:id` - Delete shift
- `POST /shifts/:id/assign` - Assign shift to employee
- `POST /shifts/:id/release` - Release shift from employee

#### Notifications
- `GET /notifications` - Get all notifications (with optional filters)
- `GET /notifications/:id` - Get notification by ID
- `POST /notifications` - Create new notification
- `PUT /notifications/:id` - Update notification
- `DELETE /notifications/:id` - Delete notification
- `PUT /notifications/:id/read` - Mark notification as read
- `PUT /notifications/read-multiple` - Mark multiple notifications as read

#### PDF Generation
- `POST /pdf/roster` - Generate and download roster PDF
- `POST /pdf/roster/preview` - Generate roster PDF for preview
- `POST /pdf/custom` - Generate custom PDF with provided data
- `GET /pdf/status` - Get PDF service status

#### Health Check
- `GET /health` - API health check

## 🛠️ Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/roster_management
DB_NAME=roster_management

# Server Configuration
PORT=5000
NODE_ENV=development

# Email Configuration (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=Roster Management System <noreply@rosterms.com>

# SMS Configuration (Dummy)
SMS_PROVIDER=dummy
SMS_API_KEY=dummy_api_key
SMS_FROM=+1234567890

# PDF Generation
PDF_TEMP_DIR=./temp/pdf
```

### MongoDB Setup

**Local Installation:**
1. Install MongoDB Community Edition
2. Start MongoDB service (see Quick Start section)

**MongoDB Atlas (Cloud):**
1. Create account at [mongodb.com](https://www.mongodb.com/atlas)
2. Create cluster and get connection string
3. Update `MONGODB_URI` in `.env`

## 📧 Notification System

### Email Notifications
- **Service**: Nodemailer with SMTP
- **Features**: HTML templates, attachments, delivery tracking
- **Development**: Uses Ethereal Email test accounts if not configured
- **Production**: Configure with your SMTP provider (Gmail, SendGrid, etc.)

### SMS Notifications
- **Service**: Dummy implementation for testing
- **Features**: Message logging, delivery simulation, cost tracking
- **Extension**: Ready for integration with real SMS providers (Twilio, etc.)

## 📊 PDF Generation

### Features
- **Engine**: Puppeteer (Chrome headless)
- **Output**: High-quality PDF reports
- **Templates**: Custom HTML templates with CSS styling
- **Content**: Complete roster data, statistics, and visual formatting

### API Usage
```javascript
// Generate and download PDF
fetch('/api/pdf/roster', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ options: { format: 'A4' } })
})
.then(response => response.blob())
.then(blob => {
  // Download file
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'roster-report.pdf';
  a.click();
});
```

## 🔧 Development

### Available Scripts

```bash
# Development (runs both frontend and backend)
npm run dev

# Frontend only
npm run client

# Backend only
npm run server

# Build for production
npm run build

# Preview production build
npm run preview

# Start production server
npm start
```

### Development Workflow

1. **Backend Development**:
   - Server runs on port 5000
   - Auto-restart with Nodemon
   - API endpoints available at `/api/*`

2. **Frontend Development**:
   - Development server on port 3000
   - Hot module replacement enabled
   - Proxy configured for API calls

3. **Database Development**:
   - MongoDB connection with auto-reconnect
   - Default data initialization on first run
   - Mongoose ODM with validation

## 🛡️ Security Considerations

- **CORS**: Configured for cross-origin requests
- **Input Validation**: Mongoose schema validation
- **Error Handling**: Comprehensive error responses
- **Environment Variables**: Sensitive data in `.env`
- **Database**: MongoDB with connection security

## 📱 Responsive Design

- **Mobile First**: Optimized for mobile devices
- **Responsive Grid**: Adapts to different screen sizes
- **Touch Friendly**: Mobile-optimized interactions
- **Progressive Enhancement**: Works on all modern browsers

## 🔄 Deployment

### Production Deployment

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Set environment variables**:
   ```env
   NODE_ENV=production
   MONGODB_URI=your-production-mongodb-url
   EMAIL_USER=your-production-email
   EMAIL_PASS=your-production-password
   ```

3. **Start production server**:
   ```bash
   npm start
   ```

### Deployment Options

- **Vercel/Netlify**: Frontend static deployment
- **Heroku**: Full-stack deployment
- **DigitalOcean**: VPS deployment
- **AWS/GCP**: Cloud deployment
- **Docker**: Containerized deployment

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**:
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - Verify network connectivity

2. **Port Already in Use**:
   - Kill processes on ports 3000/5000
   - Change ports in configuration

3. **Email Not Sending**:
   - Check email credentials
   - Verify SMTP settings
   - Use app-specific passwords for Gmail

4. **PDF Generation Fails**:
   - Ensure sufficient system memory
   - Check Puppeteer installation
   - Verify temp directory permissions

### Debug Mode

```bash
# Enable debug logging
DEBUG=* npm run dev

# Backend only debug
DEBUG=server:* npm run server
```

## 📖 Documentation

For more detailed documentation, see:
- `HTML_DOCUMENTATION.html` - Complete feature documentation
- `Method.txt` - Development methodology
- API endpoint documentation in route files

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the HTML documentation

---

<div align="center">
  <strong>Built with ❤️ using React 19, Node.js, Express.js, MongoDB, and TypeScript</strong>
  <br>
  <strong>100% Compliant with Professor Requirements</strong>
</div>