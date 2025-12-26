#!/bin/bash

# Colors
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔═══════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║      MongoDB Setup for Revision Notes        ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════╝${NC}"
echo ""

echo -e "${YELLOW}Choose your MongoDB setup:${NC}"
echo ""
echo "1. Install MongoDB locally (recommended for development)"
echo "2. Use MongoDB Atlas (free cloud, easier setup)"
echo "3. I already have MongoDB configured"
echo ""
read -p "Enter your choice (1-3): " choice

case $choice in
  1)
    echo ""
    echo -e "${YELLOW}Installing MongoDB locally...${NC}"
    echo ""
    
    # Check if Homebrew is installed
    if ! command -v brew &> /dev/null; then
      echo -e "${RED}Homebrew is not installed. Please install it first:${NC}"
      echo "Visit: https://brew.sh"
      exit 1
    fi
    
    # Install MongoDB
    echo -e "${GREEN}Adding MongoDB tap...${NC}"
    brew tap mongodb/brew
    
    echo -e "${GREEN}Installing MongoDB Community...${NC}"
    brew install mongodb-community
    
    echo -e "${GREEN}Starting MongoDB service...${NC}"
    brew services start mongodb-community
    
    # Update .env file
    echo -e "${GREEN}Updating backend/.env file...${NC}"
    sed -i '' 's|^MONGODB_URI=.*|MONGODB_URI=mongodb://localhost:27017/revision-notes|' backend/.env
    sed -i '' 's|^# MONGODB_URI=mongodb://localhost.*||' backend/.env
    
    echo ""
    echo -e "${GREEN}✓ MongoDB installed and started!${NC}"
    echo -e "${GREEN}✓ Backend .env configured${NC}"
    ;;
    
  2)
    echo ""
    echo -e "${YELLOW}Setting up MongoDB Atlas...${NC}"
    echo ""
    echo "1. Go to: https://www.mongodb.com/cloud/atlas"
    echo "2. Sign up for free account"
    echo "3. Create a new cluster (Free M0 tier)"
    echo "4. Click 'Connect' on your cluster"
    echo "5. Choose 'Connect your application'"
    echo "6. Copy the connection string"
    echo ""
    read -p "Paste your MongoDB Atlas connection string: " atlas_uri
    
    # Update .env file
    echo -e "${GREEN}Updating backend/.env file...${NC}"
    sed -i '' "s|^MONGODB_URI=.*|MONGODB_URI=${atlas_uri}|" backend/.env
    
    echo ""
    echo -e "${GREEN}✓ MongoDB Atlas configured!${NC}"
    echo -e "${YELLOW}Note: Make sure to whitelist your IP in Atlas Network Access${NC}"
    ;;
    
  3)
    echo ""
    echo -e "${GREEN}Great! Make sure backend/.env has the correct MONGODB_URI${NC}"
    ;;
    
  *)
    echo -e "${RED}Invalid choice${NC}"
    exit 1
    ;;
esac

echo ""
echo -e "${BLUE}╔═══════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║           Setup Complete! 🎉                  ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${GREEN}Next steps:${NC}"
echo "1. Run: ${BLUE}npm run start:all${NC}"
echo "2. Or: ${BLUE}./start-all.sh${NC}"
echo ""
