// Quick diagnostic script to test cart API
// Run with: node diagnost-cart.js

import axios from 'axios';

const API_URL = 'http://localhost:8996/api';

async function testCart() {
    try {
        // Step 1: Login to get a real token
        console.log('1. Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'patient@test.com', // Replace with actual test user
            password: 'password123'     // Replace with actual password
        });
        
        const token = loginRes.data.accessToken;
        console.log('✓ Login successful, token:', token.substring(0, 20) + '...');
        
        // Step 2: Get medicines
        console.log('\n2. Getting medicines...');
        const medicinesRes = await axios.get(`${API_URL}/pharmacy/medicines`);
        const firstProduct = medicinesRes.data.data[0];
        console.log('✓ Got product:', firstProduct.name, '- ID:', firstProduct._id);
        
        // Step 3: Try to add to cart
        console.log('\n3. Adding to cart...');
        const cartRes = await axios.post(
            `${API_URL}/pharmacy/cart`,
            {
                productId: firstProduct._id,
                quantity: 1
            },
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );
        
        console.log('✓ Cart updated successfully!');
        console.log('Cart:', JSON.stringify(cartRes.data, null, 2));
        
    } catch (error) {
        console.error('\n✗ Error:', error.response?.data || error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        }
    }
}

testCart();
