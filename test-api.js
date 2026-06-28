/**
 * API Automated Test & Verification Script
 * Reruns the backend endpoints to verify all functionalities.
 */

const http = require('http');

const request = (method, path, body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5001,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('--- STARTING BACKEND INTEGRATION TESTS ---');

  try {
    // 1. Health Check
    console.log('\nChecking API Health...');
    const health = await request('GET', '/api/health');
    console.log(`Status: ${health.status}, Response:`, health.body);
    if (health.status !== 200 || health.body.status !== 'ok') {
      throw new Error('Health check failed!');
    }

    // 2. Register a new user
    console.log('\nTesting User Registration...');
    const testEmail = `testuser_${Date.now()}@gmail.com`;
    const regRes = await request('POST', '/api/auth/register', {
      name: 'Integration Test User',
      email: testEmail,
      password: 'testpassword123'
    });
    console.log(`Status: ${regRes.status}, Message: ${regRes.body.message}`);
    if (regRes.status !== 201 || !regRes.body.token) {
      throw new Error('User registration failed!');
    }
    const userToken = regRes.body.token;

    // 3. Login Admin User
    console.log('\nTesting Admin Login...');
    const loginRes = await request('POST', '/api/auth/login', {
      email: 'admin@gmail.com',
      password: 'adminpassword'
    });
    console.log(`Status: ${loginRes.status}, Message: ${loginRes.body.message}`);
    if (loginRes.status !== 200 || !loginRes.body.token) {
      throw new Error('Admin login failed!');
    }
    const adminToken = loginRes.body.token;

    // 4. Public - Fetch all products
    console.log('\nFetching Catalog Products...');
    const getProds = await request('GET', '/api/products');
    console.log(`Status: ${getProds.status}, Products Found: ${getProds.body.length}`);
    if (getProds.status !== 200 || getProds.body.length === 0) {
      throw new Error('Failed to fetch products!');
    }
    const firstProduct = getProds.body[0];
    console.log(`First Product: ${firstProduct.name} - Price: $${firstProduct.price} (Stock: ${firstProduct.stock})`);

    // 5. Admin - Create a new product
    console.log('\nTesting Product Creation (Admin)...');
    const newProdRes = await request('POST', '/api/products', {
      name: 'Super-Fast Integration SSD',
      description: 'Ultra high-speed NVMe PCIe 4.0 SSD for testing purposes.',
      price: 129.99,
      stock: 15,
      category: 'Electronics'
    }, adminToken);
    console.log(`Status: ${newProdRes.status}, Product Created ID: ${newProdRes.body.product?.id}`);
    if (newProdRes.status !== 201) {
      throw new Error('Admin product creation failed!');
    }
    const createdProductId = newProdRes.body.product.id;

    // 6. Regular User - Place an order for the newly created product
    console.log('\nTesting Order Placement (User)...');
    const orderRes = await request('POST', '/api/orders', {
      cartItems: [
        { productId: createdProductId, quantity: 2 }
      ],
      shippingAddress: '1600 Amphitheatre Parkway, Mountain View, CA'
    }, userToken);
    console.log(`Status: ${orderRes.status}, Order Placed ID: ${orderRes.body.orderId}`);
    if (orderRes.status !== 201) {
      throw new Error('Order placement failed!');
    }
    const orderId = orderRes.body.orderId;

    // 7. Verify stock deduction
    console.log('\nVerifying Stock Deduction...');
    const updatedProd = await request('GET', `/api/products/${createdProductId}`);
    console.log(`Updated Product Stock: ${updatedProd.body.stock} (Should be 13 since original stock was 15 and user bought 2)`);
    if (updatedProd.body.stock !== 13) {
      throw new Error('Stock deduction validation failed!');
    }

    // 8. Admin - Update order status to Completed
    console.log('\nTesting Order Status Update (Admin)...');
    const updateStatusRes = await request('PUT', `/api/orders/${orderId}/status`, {
      status: 'Completed'
    }, adminToken);
    console.log(`Status: ${updateStatusRes.status}, Updated Status: ${updateStatusRes.body.order?.status}`);
    if (updateStatusRes.status !== 200 || updateStatusRes.body.order?.status !== 'Completed') {
      throw new Error('Order status update failed!');
    }

    console.log('\n--- ALL API INTEGRATION TESTS PASSED SUCCESSFULLY! ---');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ TEST SUITE FAILED WITH ERROR:', error.message);
    process.exit(1);
  }
};

runTests();
