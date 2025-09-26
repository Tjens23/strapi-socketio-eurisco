#!/bin/bash

# Strapi Data Population Script
# This script populates all content types with sample data

# Configuration
BASE_URL="http://localhost:1337/api"
TOKEN="your-jwt-token-here"  # Replace with your actual JWT token

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to make POST request and handle response
post_data() {
    local endpoint=$1
    local data=$2
    local description=$3
    
    echo -e "${YELLOW}Creating ${description}...${NC}"
    
    response=$(curl -s -X POST "$BASE_URL/$endpoint" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $TOKEN" \
        -d "$data")
    
    if echo "$response" | grep -q '"data"'; then
        echo -e "${GREEN}✓ Successfully created ${description}${NC}"
        # Extract and return the ID if needed
        echo "$response" | grep -o '"id":[0-9]*' | cut -d':' -f2 | head -1
    else
        echo -e "${RED}✗ Failed to create ${description}${NC}"
        echo "Response: $response"
        return 1
    fi
}

echo "Starting data population for Strapi backend..."
echo "=============================================="

# 1. Create Categories (needed for articles)
echo -e "\n${YELLOW}Step 1: Creating Categories${NC}"
category1_id=$(post_data "categories" '{
    "data": {
        "name": "Technology",
        "description": "Technology related articles and documentation"
    }
}' "Technology Category")

category2_id=$(post_data "categories" '{
    "data": {
        "name": "Operations", 
        "description": "Operational procedures and guidelines"
    }
}' "Operations Category")

# 2. Create Authors (needed for articles)
echo -e "\n${YELLOW}Step 2: Creating Authors${NC}"
author1_id=$(post_data "authors" '{
    "data": {
        "name": "John Doe",
        "email": "john.doe@company.com"
    }
}' "Author: John Doe")

author2_id=$(post_data "authors" '{
    "data": {
        "name": "Jane Smith",
        "email": "jane.smith@company.com"
    }
}' "Author: Jane Smith")

# 3. Create Contacts (needed for runbooks)
echo -e "\n${YELLOW}Step 3: Creating Contacts${NC}"
contact1_id=$(post_data "contacts" '{
    "data": {
        "name": "Emergency Response Team",
        "role": "First Responder",
        "department": "IT Operations",
        "primaryPhone": "+1-555-0123",
        "email": "emergency@company.com",
        "isEmergencyContact": true,
        "availabilityHours": "24/7"
    }
}' "Emergency Contact")

contact2_id=$(post_data "contacts" '{
    "data": {
        "name": "System Administrator",
        "role": "IT Admin",
        "department": "IT Operations",
        "primaryPhone": "+1-555-0456",
        "email": "admin@company.com",
        "isEmergencyContact": false,
        "availabilityHours": "9AM-5PM"
    }
}' "IT Admin Contact")

# 4. Create Articles
echo -e "\n${YELLOW}Step 4: Creating Articles${NC}"
post_data "articles" "{
    \"data\": {
        \"title\": \"Getting Started with Our System\",
        \"description\": \"A comprehensive guide to using our platform\",
        \"content\": \"This article covers the basic concepts and procedures for using our emergency response system effectively.\",
        \"author\": $author1_id,
        \"category\": $category1_id,
        \"publishedAt\": \"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)\"
    }
}" "Article: Getting Started"

post_data "articles" "{
    \"data\": {
        \"title\": \"System Maintenance Procedures\",
        \"description\": \"Guidelines for system maintenance and updates\",
        \"content\": \"This article outlines the standard procedures for maintaining system health and applying updates.\",
        \"author\": $author2_id,
        \"category\": $category2_id,
        \"publishedAt\": \"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)\"
    }
}" "Article: Maintenance Procedures"

# 5. Create Runbooks
echo -e "\n${YELLOW}Step 5: Creating Runbooks${NC}"
post_data "runbooks" "{
    \"data\": {
        \"title\": \"Database Backup Procedure\",
        \"description\": \"Steps for performing database backups\",
        \"content\": \"1. Stop application services\\n2. Create backup using pg_dump\\n3. Verify backup integrity\\n4. Restart services\\n5. Update backup log\",
        \"system\": \"Database Server\",
        \"category\": \"infrastructure\",
        \"prerequisites\": \"Access to database server and backup storage\",
        \"expectedOutcome\": \"Complete database backup created and verified\",
        \"relatedContacts\": [$contact1_id],
        \"isActive\": true,
        \"publishedAt\": \"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)\"
    }
}" "Runbook: Database Backup"

post_data "runbooks" "{
    \"data\": {
        \"title\": \"Server Restart Procedure\",
        \"description\": \"Safe procedure for restarting production servers\",
        \"content\": \"1. Notify stakeholders\\n2. Drain connections\\n3. Stop services gracefully\\n4. Restart server\\n5. Verify services\\n6. Monitor performance\",
        \"system\": \"Production Servers\",
        \"category\": \"infrastructure\",
        \"prerequisites\": \"Administrative access and stakeholder notification\",
        \"expectedOutcome\": \"Server restarted with all services operational\",
        \"relatedContacts\": [$contact2_id],
        \"isActive\": true,
        \"publishedAt\": \"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)\"
    }
}" "Runbook: Server Restart"

# 6. Create Procedures
echo -e "\n${YELLOW}Step 6: Creating Procedures${NC}"
post_data "procedures" '{
    "data": {
        "title": "Incident Response Procedure",
        "description": "Standard procedure for handling security incidents",
        "content": "1. Detect and analyze the incident\n2. Contain the threat\n3. Eradicate the threat\n4. Recover systems\n5. Document lessons learned",
        "category": "security",
        "priority": "high",
        "estimatedDuration": "30-60 minutes",
        "isActive": true,
        "publishedAt": "'"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"'"
    }
}' "Procedure: Incident Response"

post_data "procedures" '{
    "data": {
        "title": "User Account Management",
        "description": "Procedures for managing user accounts and permissions",
        "content": "1. Verify request authorization\n2. Create/modify account\n3. Assign appropriate permissions\n4. Test access\n5. Notify user\n6. Update documentation",
        "category": "administration",
        "priority": "medium",
        "estimatedDuration": "15-30 minutes",
        "isActive": true,
        "publishedAt": "'"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"'"
    }
}' "Procedure: User Management"

# 7. Create Documents
echo -e "\n${YELLOW}Step 7: Creating Documents${NC}"
post_data "documents" '{
    "data": {
        "title": "System Architecture Documentation",
        "description": "Overview of system architecture and components",
        "content": "This document describes the overall system architecture, including network topology, server configurations, and data flow patterns.",
        "category": "technical",
        "documentType": "specification",
        "version": "1.0",
        "isActive": true,
        "publishedAt": "'"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"'"
    }
}' "Document: System Architecture"

post_data "documents" '{
    "data": {
        "title": "Security Policy Document",
        "description": "Company security policies and guidelines",
        "content": "This document outlines the security policies, procedures, and guidelines that all employees must follow.",
        "category": "policy",
        "documentType": "policy",
        "version": "2.1",
        "isActive": true,
        "publishedAt": "'"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"'"
    }
}' "Document: Security Policy"

# 8. Create Emergency Status
echo -e "\n${YELLOW}Step 8: Creating Emergency Status${NC}"
post_data "emergency-statuses" '{
    "data": {
        "status": "Normal",
        "level": "low",
        "description": "All systems operational, no active incidents",
        "isActive": true,
        "publishedAt": "'"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"'"
    }
}' "Emergency Status: Normal"

# 9. Create Global Settings
echo -e "\n${YELLOW}Step 9: Creating Global Settings${NC}"
post_data "globals" '{
    "data": {
        "siteName": "Emergency Response System",
        "siteDescription": "Internal emergency response and documentation system for operational excellence",
        "publishedAt": "'"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"'"
    }
}' "Global Settings"

# 10. Create About Page
echo -e "\n${YELLOW}Step 10: Creating About Page${NC}"
post_data "abouts" '{
    "data": {
        "title": "About Our Emergency Response System",
        "description": "Information about our emergency response capabilities and procedures",
        "content": "This system provides comprehensive emergency response documentation, runbooks, and procedures to ensure rapid and effective incident resolution.",
        "publishedAt": "'"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"'"
    }
}' "About Page"

# 11. Create Search Entry (if applicable)
echo -e "\n${YELLOW}Step 11: Creating Search Entry${NC}"
post_data "searches" '{
    "data": {
        "query": "database backup procedures",
        "results": "Found 3 related documents including runbooks and procedures",
        "publishedAt": "'"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"'"
    }
}' "Search Entry"

echo -e "\n${GREEN}=============================================="
echo "Data population completed!"
echo "=============================================="
echo -e "${NC}"

echo -e "\n${YELLOW}You can now verify the data by running:${NC}"
echo "curl -X GET $BASE_URL/categories"
echo "curl -X GET $BASE_URL/authors" 
echo "curl -X GET $BASE_URL/articles"
echo "curl -X GET $BASE_URL/runbooks"
echo "curl -X GET $BASE_URL/procedures"
echo "curl -X GET $BASE_URL/documents"