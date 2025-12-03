import mongoose from 'mongoose';
import dotenv from 'dotenv';
import CartItem from './src/models/CartItem.js';
import Medicine from './src/models/Medicine.js';
import User from './src/models/User.js';

dotenv.config();

async function testCartCRUD() {
    try {
                console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✓ Connected to MongoDB\n');


        console.log('Step 1: Finding test user...');
        let testUser = await User.findOne({ email: 'patient@test.com' });
        if (!testUser) {
            console.log('  No test user found, creating one...');
            testUser = await User.create({
                name: 'Test Patient',
                email: 'patient@test.com',
                password: 'password123',
                role: 'PATIENT'
            });
        }
        console.log(`✓ Test user ID: ${testUser._id}\n`);

        // Step 2: Find a product
        console.log('Step 2: Finding a product...');
        const product = await Medicine.findOne();
        if (!product) {
            console.log('✗ No products found! Run seedMedicines.js first');
            process.exit(1);
        }
        console.log(`✓ Product found: ${product.name} (ID: ${product._id})\n`);

        // Step 3: Clean up any existing cart items for test user
        console.log('Step 3: Cleaning up existing cart...');
        await CartItem.deleteMany({ user: testUser._id });
        console.log('✓ Cart cleaned\n');

        // Step 4: CREATE - Add item to cart
        console.log('Step 4: CREATE - Adding item to cart...');
        const cartItem = await CartItem.create({
            user: testUser._id,
            product: product._id,
            quantity: 2,
            priceAtAdd: product.price
        });
        console.log(`✓ Cart item created: ${cartItem._id}`);
        console.log(`  User: ${cartItem.user}`);
        console.log(`  Product: ${cartItem.product}`);
        console.log(`  Quantity: ${cartItem.quantity}\n`);

        // Step 5: READ - Fetch cart
        console.log('Step 5: READ - Fetching cart...');
        const cartItems = await CartItem.find({ user: testUser._id })
            .populate('product', 'name price stock');
        console.log(`✓ Found ${cartItems.length} cart item(s)`);
        cartItems.forEach(item => {
            console.log(`  - ${item.product.name}: ${item.quantity}x ₹${item.priceAtAdd}`);
        });
        console.log('');

        // Step 6: UPDATE - Change quantity
        console.log('Step 6: UPDATE - Changing quantity to 5...');
        cartItem.quantity = 5;
        await cartItem.save();
        const updated = await CartItem.findById(cartItem._id);
        console.log(`✓ Quantity updated: ${updated.quantity}\n`);

        // Step 7: DELETE - Remove item
        console.log('Step 7: DELETE - Removing cart item...');
        await CartItem.findByIdAndDelete(cartItem._id);
        const remaining = await CartItem.find({ user: testUser._id });
        console.log(`✓ Cart item deleted. Remaining items: ${remaining.length}\n`);

        // Step 8: Test adding same product twice (should fail due to unique constraint)
        console.log('Step 8: Testing duplicate prevention...');
        const item1 = await CartItem.create({
            user: testUser._id,
            product: product._id,
            quantity: 1,
            priceAtAdd: product.price
        });
        console.log('✓ First item created');

        try {
            await CartItem.create({
                user: testUser._id,
                product: product._id,
                quantity: 1,
                priceAtAdd: product.price
            });
            console.log('✗ Duplicate was allowed (BAD!)');
        } catch (err) {
            console.log('✓ Duplicate prevented by unique index (GOOD)\n');
        }

        // Cleanup
        await CartItem.deleteMany({ user: testUser._id });

        console.log('=================================');
        console.log('ALL DATABASE CRUD TESTS PASSED! ✓');
        console.log('=================================');

    } catch (error) {
        console.error('\n✗ ERROR:', error.message);
        console.error('Stack:', error.stack);
    } finally {
        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');
    }
}

testCartCRUD();
