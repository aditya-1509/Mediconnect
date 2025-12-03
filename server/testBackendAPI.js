import axios from 'axios';

const API_URL = 'http://localhost:8996/api';

async function testBackendAPI() {
    try {
        console.log('========================================');
        console.log('TESTING BACKEND API ENDPOINTS');
        console.log('========================================\n');

        // Step 1: Login to get real token
        console.log('Step 1: Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            identifier: 'patient@test.com',
            password: 'password123'
        });
        
        const token = loginRes.data.accessToken;
        const userId = loginRes.data.user.id;
        console.log(`✓ Login successful`);
        console.log(`  User ID: ${userId}`);
        console.log(`  Token: ${token.substring(0, 30)}...\n`);
        
        // Step 2: Get medicines
        console.log('Step 2: Getting available medicines...');
        const medicinesRes = await axios.get(`${API_URL}/pharmacy/medicines`);
        const product1 = medicinesRes.data.data[0];
        const product2 = medicinesRes.data.data[1];
        console.log(`✓ Got ${medicinesRes.data.data.length} medicines`);
        console.log(`  Product 1: ${product1.name} (ID: ${product1._id})`);
        console.log(`  Product 2: ${product2.name} (ID: ${product2._id})\n`);
        
        // Step 3: Clear cart first
        console.log('Step 3: Clearing cart...');
        await axios.delete(`${API_URL}/pharmacy/cart`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✓ Cart cleared\n');

        // Step 4: ADD to cart
        console.log('Step 4: Adding product 1 to cart...');
        const addRes = await axios.post(
            `${API_URL}/pharmacy/cart`,
            { productId: product1._id, quantity: 2 },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('✓ Product added to cart');
        console.log(`  Cart items: ${addRes.data.itemCount}`);
        console.log(`  Subtotal: ₹${addRes.data.subtotal}`);
        console.log(`  Total: ₹${addRes.data.total}\n`);

        // Step 5: ADD second product
        console.log('Step 5: Adding product 2 to cart...');
        const addRes2 = await axios.post(
            `${API_URL}/pharmacy/cart`,
            { productId: product2._id, quantity: 1 },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('✓ Second product added');
        console.log(`  Cart items: ${addRes2.data.itemCount}`);
        console.log(`  Total: ₹${addRes2.data.total}\n`);

        // Step 6: GET cart
        console.log('Step 6: Fetching cart...');
        const cartRes = await axios.get(`${API_URL}/pharmacy/cart`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✓ Cart fetched successfully');
        console.log(`  Items in cart: ${cartRes.data.items.length}`);
        cartRes.data.items.forEach((item, i) => {
            console.log(`  ${i + 1}. ${item.name}: ${item.quantity}x ₹${item.price} = ₹${item.subtotal}`);
        });
        console.log('');

        // Step 7: UPDATE quantity
        const cartItemId = cartRes.data.items[0].cartItemId;
        console.log(`Step 7: Updating quantity of first item (ID: ${cartItemId})...`);
        const updateRes = await axios.put(
            `${API_URL}/pharmacy/cart/${cartItemId}`,
            { quantity: 5 },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('✓ Quantity updated');
        const updatedItem = updateRes.data.items.find(i => i.cartItemId === cartItemId);
        console.log(`  New quantity: ${updatedItem.quantity}`);
        console.log(`  New subtotal: ₹${updatedItem.subtotal}\n`);

        // Step 8: DELETE one item
        console.log('Step 8: Removing first item...');
        const deleteRes = await axios.delete(
            `${API_URL}/pharmacy/cart/${cartItemId}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('✓ Item removed');
        console.log(`  Remaining items: ${deleteRes.data.itemCount}\n`);

        // Step 9: CLEAR cart
        console.log('Step 9: Clearing entire cart...');
        const clearRes = await axios.delete(`${API_URL}/pharmacy/cart`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✓ Cart cleared');
        console.log(`  Items: ${clearRes.data.itemCount}`);
        console.log(`  Total: ₹${clearRes.data.total}\n`);

        console.log('========================================');
        console.log('ALL BACKEND API TESTS PASSED! ✓');
        console.log('========================================');

    } catch (error) {
        console.error('\n✗ API ERROR:', error.response?.data || error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Headers:', error.response.headers);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        }
        console.error('\nFull error:', error);
    }
}

testBackendAPI();
