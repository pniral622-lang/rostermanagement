# Roster Management System - Full-Stack Startup Script (PowerShell)
# This script sets up and starts the complete Node.js + Express + MongoDB + React application

Write-Host "🚀 Starting Roster Management System (Full-Stack)..." -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green

# Function to check if a command exists
function Test-CommandExists {
    param($CommandName)
    $command = Get-Command $CommandName -ErrorAction SilentlyContinue
    return $command -ne $null
}

# Function to check if a port is in use
function Test-PortInUse {
    param($Port)
    $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    return $connection -ne $null
}

# Check Node.js installation
if (-Not (Test-CommandExists "node")) {
    Write-Host "❌ Error: Node.js is not installed." -ForegroundColor Red
    Write-Host "Please install Node.js v18 or later from https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press any key to exit"
    exit 1
}

# Check npm installation
if (-Not (Test-CommandExists "npm")) {
    Write-Host "❌ Error: npm is not installed." -ForegroundColor Red
    Write-Host "Please install npm (usually comes with Node.js)" -ForegroundColor Yellow
    Read-Host "Press any key to exit"
    exit 1
}

# Check MongoDB installation
if (-Not (Test-CommandExists "mongod") -and -Not (Test-CommandExists "mongo")) {
    Write-Host "⚠️  Warning: MongoDB is not installed or not in PATH." -ForegroundColor Yellow
    Write-Host "The application will attempt to connect to MongoDB at mongodb://localhost:27017" -ForegroundColor Yellow
    Write-Host "Please ensure MongoDB is running, or install it from https://www.mongodb.com/" -ForegroundColor Yellow
}

Write-Host "✅ Dependencies check completed" -ForegroundColor Green
Write-Host ""

# Check Node.js version
try {
    $nodeVersion = node --version
    $versionNumber = [int]($nodeVersion -replace "v(\d+)\..*", '$1')
    if ($versionNumber -lt 18) {
        Write-Host "⚠️  Warning: Node.js version is $versionNumber. Recommended version is 18 or higher." -ForegroundColor Yellow
    }
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Error checking Node.js version" -ForegroundColor Red
}

Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies. Please check your npm configuration." -ForegroundColor Red
    Read-Host "Press any key to exit"
    exit 1
}

Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green
Write-Host ""

# Check if MongoDB is running
Write-Host "🔍 Checking MongoDB connection..." -ForegroundColor Cyan
try {
    if (Test-CommandExists "mongosh") {
        $mongoTest = mongosh --eval "db.adminCommand('ping')" --quiet 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ MongoDB is running and accessible" -ForegroundColor Green
        } else {
            Write-Host "⚠️  MongoDB connection failed. Please start MongoDB manually." -ForegroundColor Yellow
        }
    } elseif (Test-CommandExists "mongo") {
        $mongoTest = mongo --eval "db.adminCommand('ping')" --quiet 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ MongoDB is running and accessible" -ForegroundColor Green
        } else {
            Write-Host "⚠️  MongoDB connection failed. Please start MongoDB manually." -ForegroundColor Yellow
        }
    } else {
        Write-Host "⚠️  MongoDB client not found. Please ensure MongoDB is installed and running." -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Unable to check MongoDB status. Please ensure it's running." -ForegroundColor Yellow
}

Write-Host ""

# Check for port conflicts
Write-Host "🔍 Checking port availability..." -ForegroundColor Cyan
if (Test-PortInUse 5000) {
    Write-Host "⚠️  Port 5000 is already in use. The backend server may not start properly." -ForegroundColor Yellow
}

if (Test-PortInUse 3000) {
    Write-Host "⚠️  Port 3000 is already in use. The frontend server may not start properly." -ForegroundColor Yellow
}

Write-Host ""

# Display startup information
Write-Host "📋 Application Information:" -ForegroundColor Cyan
Write-Host "   • Frontend (React): http://localhost:3000" -ForegroundColor White
Write-Host "   • Backend API (Express): http://localhost:5000" -ForegroundColor White
Write-Host "   • Database: MongoDB (localhost:27017)" -ForegroundColor White
Write-Host "   • Technology Stack: React 19 + TypeScript + Node.js + Express + MongoDB + Mongoose" -ForegroundColor White
Write-Host "   • PDF Generation: Puppeteer (server-side)" -ForegroundColor White
Write-Host "   • Email Service: Nodemailer" -ForegroundColor White
Write-Host "   • SMS Service: Dummy implementation" -ForegroundColor White
Write-Host ""

Write-Host "🚀 Starting the full-stack application..." -ForegroundColor Green
Write-Host "   This will start both the backend server and frontend development server" -ForegroundColor Yellow
Write-Host "   Press Ctrl+C to stop both servers" -ForegroundColor Yellow
Write-Host ""

# Start the application using concurrently
npm run dev

Write-Host ""
Write-Host "👋 Roster Management System has been stopped." -ForegroundColor Green
Write-Host "   Thank you for using our application!" -ForegroundColor Green