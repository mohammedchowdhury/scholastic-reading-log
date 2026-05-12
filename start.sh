#!/bin/bash

# Kill background processes on exit
trap 'kill $BACKEND_PID $FRONTEND_PID' EXIT

echo "🚀 Starting Scholastic Application..."

# Start Backend
echo "📡 Starting Backend..."
cd backend
./mvnw spring-boot:run > /dev/null 2>&1 &
BACKEND_PID=$!
cd ..

# Start Frontend
echo "💻 Starting Frontend..."
cd frontend
npm run dev > /dev/null 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait for a few seconds for servers to start
echo "⏳ Waiting for servers to initialize..."
sleep 5

# Open browser
echo "🌐 Opening application at http://localhost:5173"
open http://localhost:5173

echo "✅ App is running! Press Ctrl+C to stop both servers."
wait
