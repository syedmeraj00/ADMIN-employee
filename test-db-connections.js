// Test database API connections
async function testDatabaseConnections() {
  console.log('🔍 Testing Database API Connections...\n');

  const baseUrl = 'http://localhost:3001/api';

  // Test 1: Server Health
  console.log('1. Testing Server Connection:');
  try {
    const response = await fetch(`${baseUrl}/kpis`);
    if (response.ok) {
      console.log('✅ Server is running and responding');
    } else {
      console.log(`❌ Server responded with status: ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ Server connection failed: ${error.message}`);
    console.log('   Make sure to run: node server.js');
    return;
  }

  // Test 2: KPIs Endpoint
  console.log('\n2. Testing KPIs Endpoint:');
  try {
    const response = await fetch(`${baseUrl}/kpis`);
    const kpis = await response.json();
    console.log('✅ KPIs loaded:');
    console.log(`   - Trips: ${kpis.trips}`);
    console.log(`   - Total Spend: $${kpis.totalSpend}`);
    console.log(`   - Airfare: $${kpis.airfare}`);
    console.log(`   - Hotels: $${kpis.hotels}`);
    console.log(`   - Cars: $${kpis.cars}`);
    console.log(`   - Travelers: ${kpis.travelers}`);
    console.log(`   - Destinations: ${kpis.destinations}`);
  } catch (error) {
    console.log(`❌ KPIs Error: ${error.message}`);
  }

  // Test 3: Trips Endpoint
  console.log('\n3. Testing Trips Endpoint:');
  try {
    const response = await fetch(`${baseUrl}/trips`);
    const trips = await response.json();
    console.log(`✅ Trips loaded: ${trips.length} records`);
    if (trips.length > 0) {
      console.log(`   - Sample: ${trips[0].requester} → ${trips[0].destination}`);
    }
  } catch (error) {
    console.log(`❌ Trips Error: ${error.message}`);
  }

  // Test 4: Expenses Endpoint
  console.log('\n4. Testing Expenses Endpoint:');
  try {
    const response = await fetch(`${baseUrl}/expenses`);
    const expenses = await response.json();
    console.log(`✅ Expenses loaded: ${expenses.length} records`);
    if (expenses.length > 0) {
      console.log(`   - Sample: ${expenses[0].category} $${expenses[0].amount}`);
    }
  } catch (error) {
    console.log(`❌ Expenses Error: ${error.message}`);
  }

  // Test 5: Analytics Endpoints
  console.log('\n5. Testing Analytics Endpoints:');
  try {
    const [tripFreq, topDest] = await Promise.all([
      fetch(`${baseUrl}/analytics/trip-frequency`).then(r => r.json()),
      fetch(`${baseUrl}/analytics/top-destinations`).then(r => r.json())
    ]);
    
    console.log(`✅ Trip frequency: ${tripFreq.length} months`);
    console.log(`✅ Top destinations: ${topDest.length} locations`);
    if (topDest.length > 0) {
      console.log(`   - Top: ${topDest[0].label} (${topDest[0].value} trips)`);
    }
  } catch (error) {
    console.log(`❌ Analytics Error: ${error.message}`);
  }

  console.log('\n🏁 Database connection test completed!');
}

testDatabaseConnections().catch(console.error);