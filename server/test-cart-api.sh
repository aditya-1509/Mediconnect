#!/bin/bash

# Pharmacy Cart API Test Script
# Prerequisites: Server must be running on port 8996, and you must have a valid JWT token

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

API_URL="http://localhost:8996/api/pharmacy"

# Replace this with a valid JWT token after logging in
# To get a token, use the login endpoint: POST http://localhost:8996/api/auth/login
TOKEN="YOUR_JWT_TOKEN_HERE"

echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}  Pharmacy Cart API Test Script${NC}"
echo -e "${BLUE}===========================================${NC}\n"

# Test 1: Get medicines list
echo -e "${BLUE}Test 1: Get medicines list${NC}"
curl -s -X GET "${API_URL}/medicines" | json_pp
echo -e "\n"

# Test 2: Get cart (empty initially)
echo -e "${BLUE}Test 2: Get cart (should be empty)${NC}"
curl -s -X GET "${API_URL}/cart" \
  -H "Authorization: Bearer ${TOKEN}" | json_pp
echo -e "\n"

# Test 3: Add item to cart
echo -e "${BLUE}Test 3: Add item to cart${NC}"
# First, get a product ID from the medicines list
PRODUCT_ID=$(curl -s -X GET "${API_URL}/medicines" | jq -r '.data[0]._id')
echo "Using product ID: ${PRODUCT_ID}"

curl -s -X POST "${API_URL}/cart" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"productId\": \"${PRODUCT_ID}\", \"quantity\": 2}" | json_pp
echo -e "\n"

# Test 4: Get cart (should have 1 item)
echo -e "${BLUE}Test 4: Get cart (should have 1 item)${NC}"
curl -s -X GET "${API_URL}/cart" \
  -H "Authorization: Bearer ${TOKEN}" | json_pp
echo -e "\n"

# Test 5: Update cart item quantity
echo -e "${BLUE}Test 5: Update cart item quantity${NC}"
CART_ITEM_ID=$(curl -s -X GET "${API_URL}/cart" \
  -H "Authorization: Bearer ${TOKEN}" | jq -r '.items[0].cartItemId')
echo "Using cart item ID: ${CART_ITEM_ID}"

curl -s -X PUT "${API_URL}/cart/${CART_ITEM_ID}" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"quantity": 5}' | json_pp
echo -e "\n"

# Test 6: Add same product again (should increment)
echo -e "${BLUE}Test 6: Add same product again (should increment)${NC}"
curl -s -X POST "${API_URL}/cart" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"productId\": \"${PRODUCT_ID}\", \"quantity\": 3}" | json_pp
echo -e "\n"

# Test 7: Try to exceed max quantity (20)
echo -e "${BLUE}Test 7: Try to exceed max quantity (should fail or cap at 20)${NC}"
curl -s -X PUT "${API_URL}/cart/${CART_ITEM_ID}" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"quantity": 25}' | json_pp
echo -e "\n"

# Test 8: Remove cart item
echo -e "${BLUE}Test 8: Remove cart item${NC}"
curl -s -X DELETE "${API_URL}/cart/${CART_ITEM_ID}" \
  -H "Authorization: Bearer ${TOKEN}" | json_pp
echo -e "\n"

# Test 9: Add multiple items
echo -e "${BLUE}Test 9: Add multiple different items${NC}"
PRODUCT_ID_2=$(curl -s -X GET "${API_URL}/medicines" | jq -r '.data[1]._id')
PRODUCT_ID_3=$(curl -s -X GET "${API_URL}/medicines" | jq -r '.data[2]._id')

curl -s -X POST "${API_URL}/cart" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"productId\": \"${PRODUCT_ID_2}\", \"quantity\": 1}" | json_pp

curl -s -X POST "${API_URL}/cart" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"productId\": \"${PRODUCT_ID_3}\", \"quantity\": 2}" | json_pp
echo -e "\n"

# Test 10: Get full cart
echo -e "${BLUE}Test 10: Get full cart${NC}"
curl -s -X GET "${API_URL}/cart" \
  -H "Authorization: Bearer ${TOKEN}" | json_pp
echo -e "\n"

# Test 11: Merge guest cart
echo -e "${BLUE}Test 11: Merge guest cart${NC}"
PRODUCT_ID_4=$(curl -s -X GET "${API_URL}/medicines" | jq -r '.data[3]._id')

curl -s -X POST "${API_URL}/cart/merge" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"items\": [{\"productId\": \"${PRODUCT_ID_4}\", \"quantity\": 1}]}" | json_pp
echo -e "\n"

# Test 12: Clear cart
echo -e "${BLUE}Test 12: Clear cart${NC}"
curl -s -X DELETE "${API_URL}/cart" \
  -H "Authorization: Bearer ${TOKEN}" | json_pp
echo -e "\n"

echo -e "${GREEN}===========================================${NC}"
echo -e "${GREEN}  All tests completed!${NC}"
echo -e "${GREEN}===========================================${NC}"
