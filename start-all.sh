#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Revision Notes - Starting All Services     ║${NC}"
echo -e "${BLUE}╔═══════════════════════════════════════════════╗${NC}"
echo ""

# Check if node_modules exists in each project
echo -e "${YELLOW}Checking dependencies...${NC}"

if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing Admin Portal dependencies...${NC}"
    npm install
fi

if [ ! -d "backend/node_modules" ]; then
    echo -e "${YELLOW}Installing Backend dependencies...${NC}"
    cd backend && npm install && cd ..
fi

if [ ! -d "student-app/node_modules" ]; then
    echo -e "${YELLOW}Installing Student Portal dependencies...${NC}"
    cd student-app && npm install && cd ..
fi

echo ""
echo -e "${GREEN}✓ All dependencies installed${NC}"
echo ""

# Start all services
echo -e "${BLUE}Starting services...${NC}"
echo ""

# Start Backend
echo -e "${GREEN}[1/3] Starting Backend API (Port 3001)...${NC}"
cd backend && npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..

sleep 2

# Start Admin Portal
echo -e "${GREEN}[2/3] Starting Admin Portal (Port 5173)...${NC}"
npm run dev > logs/admin.log 2>&1 &
ADMIN_PID=$!

sleep 2

# Start Student Portal
echo -e "${GREEN}[3/3] Starting Student Portal (Port 3000)...${NC}"
cd student-app && npm run dev > ../logs/student.log 2>&1 &
STUDENT_PID=$!
cd ..

sleep 3

echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║          All Services Started! 🚀             ║${NC}"
echo -e "${GREEN}╔═══════════════════════════════════════════════╗${NC}"
echo ""
echo -e "${BLUE}📊 Backend API:      ${NC}http://localhost:3001"
echo -e "${BLUE}👨‍💼 Admin Portal:    ${NC}http://localhost:5173"
echo -e "${BLUE}👨‍🎓 Student Portal:  ${NC}http://localhost:3000"
echo ""
echo -e "${YELLOW}Process IDs:${NC}"
echo -e "  Backend:  $BACKEND_PID"
echo -e "  Admin:    $ADMIN_PID"
echo -e "  Student:  $STUDENT_PID"
echo ""
echo -e "${YELLOW}Logs are saved in:${NC} logs/"
echo ""
echo -e "${GREEN}Press Ctrl+C to stop all services${NC}"
echo ""

# Save PIDs to file for stop script
mkdir -p logs
echo "$BACKEND_PID" > logs/pids.txt
echo "$ADMIN_PID" >> logs/pids.txt
echo "$STUDENT_PID" >> logs/pids.txt

# Wait for all background processes
wait
