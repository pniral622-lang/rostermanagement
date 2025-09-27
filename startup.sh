#!/bin/bash

# Roster Management System - Full-Stack Startup Script
# This script sets up and starts the complete Node.js + Express + MongoDB + React application

echo "🚀 Starting Roster Management System (Full-Stack)..."
echo "================================================"

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if a port is in use
port_in_use() {
    lsof -i:$1 >/dev/null 2>&1
}

# Check Node.js installation
if ! command_exists node; then
    echo "❌ Error: Node.js is not installed."
    echo "Please install Node.js v18 or later from https://nodejs.org/"
    exit 1
fi

# Check npm installation
if ! command_exists npm; then
    echo "❌ Error: npm is not installed."
    echo "Please install npm (usually comes with Node.js)"
    exit 1
fi

# Check MongoDB installation
if ! command_exists mongod && ! command_exists mongo; then
    echo "⚠️  Warning: MongoDB is not installed or not in PATH."
    echo "The application will attempt to connect to MongoDB at mongodb://localhost:27017"
    echo "Please ensure MongoDB is running, or install it from https://www.mongodb.com/"
fi

echo "✅ Dependencies check completed"
echo ""

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "⚠️  Warning: Node.js version is $NODE_VERSION. Recommended version is 18 or higher."
fi

echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies. Please check your npm configuration."
    exit 1
fi

echo "✅ Dependencies installed successfully"
echo ""

# Check if MongoDB is running
echo "🔍 Checking MongoDB connection..."
if command_exists mongosh; then
    mongosh --eval "db.adminCommand('ping')" --quiet >/dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "✅ MongoDB is running and accessible"
    else
        echo "⚠️  MongoDB connection failed. Starting MongoDB..."
        if command_exists brew; then
            brew services start mongodb-community >/dev/null 2>&1
        elif command_exists systemctl; then
            sudo systemctl start mongod >/dev/null 2>&1
        fi
    fi
elif command_exists mongo; then
    mongo --eval "db.adminCommand('ping')" --quiet >/dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "✅ MongoDB is running and accessible"
    else
        echo "⚠️  MongoDB connection failed. Please start MongoDB manually."
    fi
else
    echo "⚠️  MongoDB client not found. Please ensure MongoDB is installed and running."
fi

echo ""

# Check for port conflicts
echo "🔍 Checking port availability..."
if port_in_use 5000; then
    echo "⚠️  Port 5000 is already in use. The backend server may not start properly."
fi

if port_in_use 3000; then
    echo "⚠️  Port 3000 is already in use. The frontend server may not start properly."
fi

echo ""

# Display startup information
echo "📋 Application Information:"
echo "   • Frontend (React): http://localhost:3000"
echo "   • Backend API (Express): http://localhost:5000"
echo "   • Database: MongoDB (localhost:27017)"
echo "   • Technology Stack: React 19 + TypeScript + Node.js + Express + MongoDB + Mongoose"
echo "   • PDF Generation: Puppeteer (server-side)"
echo "   • Email Service: Nodemailer"
echo "   • SMS Service: Dummy implementation"
echo ""

echo "🚀 Starting the full-stack application..."
echo "   This will start both the backend server and frontend development server"
echo "   Press Ctrl+C to stop both servers"
echo ""

# Start the application using concurrently
npm run dev

echo ""
echo "👋 Roster Management System has been stopped."
echo "   Thank you for using our application!"