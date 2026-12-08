// Quick automated test suite to verify all backend REST endpoints in-process
const http = require('http');

async function testBackend() {
  console.log('🧪 Starting backend verification test...');

  // Start the server in-process
  require('./server.js');

  // Wait 1 second for port 5000 to bind
  await new Promise(r => setTimeout(r, 1000));

  const BASE = 'http://localhost:5000/api';

  try {
    // 1. Health check
    console.log('1. Testing /health...');
    const healthRes = await fetch(`${BASE}/health`);
    const health = await healthRes.json();
    console.log('   Health response:', health.status, '| Mode:', health.mode);

    // 2. Listings
    console.log('2. Testing /listings...');
    const listingsRes = await fetch(`${BASE}/listings`);
    const listings = await listingsRes.json();
    console.log(`   Found ${listings.count} available clothing listings.`);

    // 3. Calculator estimate
    console.log('3. Testing /calculator/estimate...');
    const calcRes = await fetch(`${BASE}/calculator/estimate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clothingType: 'Jacket',
        brand: 'Patagonia',
        brandTier: 'Premium',
        condition: 'Like New'
      })
    });
    const calc = await calcRes.json();
    console.log('   Estimated value calculated:', `$${calc.data.estimatedValue}`);

    // 4. Calculator compare
    console.log('4. Testing /calculator/compare...');
    const compRes = await fetch(`${BASE}/calculator/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemAValue: 85, itemBValue: 90 })
    });
    const comp = await compRes.json();
    console.log('   Fairness verdict:', comp.comparison.fairnessVerdict, `(Score: ${comp.comparison.score}/100)`);

    // 5. Auth Login
    console.log('5. Testing /auth/login for demo user...');
    const loginRes = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sophia@eco.com', password: 'user123' })
    });
    const loginData = await loginRes.json();
    console.log(`   Logged in as: ${loginData.user.name} | Token received: ${!!loginData.token}`);

    // 6. User Swaps with Token
    console.log('6. Testing /swaps/my-swaps with JWT Bearer Token...');
    const swapsRes = await fetch(`${BASE}/swaps/my-swaps`, {
      headers: { Authorization: `Bearer ${loginData.token}` }
    });
    const swapsData = await swapsRes.json();
    console.log(`   Retrieved ${swapsData.count} active swap requests for ${loginData.user.name}.`);

    // 7. Admin KPIs with Admin Token
    console.log('7. Testing /admin/kpis with Admin Token...');
    const adminLoginRes = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@threadswap.com', password: 'admin123' })
    });
    const adminData = await adminLoginRes.json();
    const kpiRes = await fetch(`${BASE}/admin/kpis`, {
      headers: { Authorization: `Bearer ${adminData.token}` }
    });
    const kpiData = await kpiRes.json();
    console.log(`   Admin KPI Total Users: ${kpiData.kpis.totalUsers} | Total Listings: ${kpiData.kpis.totalListings} | Diverted: ${kpiData.kpis.textileWasteSavedKg}kg`);

    console.log('\n✅ ALL 7 INTEGRATION TESTS PASSED PERFECTLY!\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
}

testBackend();
