#!/bin/bash

# Colors for output
RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Stopping all services...${NC}"
echo ""

# Method 1: Kill by PIDs from file
if [ -f "logs/pids.txt" ]; then
    echo -e "${YELLOW}Stopping services by PID...${NC}"
    while read pid; do
        if ps -p $pid > /dev/null 2>&1; then
            kill $pid 2>/dev/null
            echo -e "${GREEN}✓ Stopped process $pid${NC}"
        fi
    done < logs/pids.txt
    rm logs/pids.txt
fi

# Method 2: Kill by port (fallback)
echo -e "${YELLOW}Checking for remaining processes on ports...${NC}"

# Kill Backend (port 3001)
BACKEND_PID=$(lsof -ti:3001)
if [ ! -z "$BACKEND_PID" ]; then
    kill -9 $BACKEND_PID 2>/dev/null
    echo -e "${GREEN}✓ Stopped Backend (port 3001)${NC}"
fi

# Kill Admin Portal (port 5173)
ADMIN_PID=$(lsof -ti:5173)
if [ ! -z "$ADMIN_PID" ]; then
    kill -9 $ADMIN_PID 2>/dev/null
    echo -e "${GREEN}✓ Stopped Admin Portal (port 5173)${NC}"
fi

# Kill Student Portal (port 3000)
STUDENT_PID=$(lsof -ti:3000)
if [ ! -z "$STUDENT_PID" ]; then
    kill -9 $STUDENT_PID 2>/dev/null
    echo -e "${GREEN}✓ Stopped Student Portal (port 3000)${NC}"
fi

echo ""
echo -e "${GREEN}All services stopped!${NC}"
