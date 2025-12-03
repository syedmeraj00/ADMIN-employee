// Test script for KPIs, APIs, and project flow connections
const JsonDatabase = require('./database/json-db.js');

async function testConnections() {
  console.log('🔍 Testing Project Connections...\n');

  // Test 1: Database Connection
  console.log('1. Testing Database Connection:');
  try {
    const db = new JsonDatabase();
    const trips = db.getTrips();
    const expenses = db.getExpenses();
    console.log(`✅ Database: ${trips.length} trips, ${expenses.length} expenses loaded`);
  } catch (error) {
    console.log(`❌ Database Error: ${error.message}`);
  }

  // Test 2: KPI Calculations
  console.log('\n2. Testing KPI Calculations:');
  try {
    const db = new JsonDatabase();
    const trips = db.getTrips();
    const expenses = db.getExpenses();
    
    const kpis = {
      trips: trips.length,
      totalSpend: expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0),
      airfare: expenses.filter(e => e.category === 'airfare').reduce((sum, exp) => sum + (exp.amount || 0), 0),
      hotels: expenses.filter(e => e.category === 'hotel').reduce((sum, exp) => sum + (exp.amount || 0), 0),
      cars: expenses.filter(e => e.category === 'transport').reduce((sum, exp) => sum + (exp.amount || 0), 0),
      travelers: new Set(trips.map(t => t.requester)).size,
      destinations: new Set(trips.map(t => t.destination)).size
    };
    
    console.log('✅ KPIs calculated:');
    console.log(`   - Total Trips: ${kpis.trips}`);
    console.log(`   - Total Spend: $${kpis.totalSpend}`);
    console.log(`   - Airfare: $${kpis.airfare}`);
    console.log(`   - Hotels: $${kpis.hotels}`);
    console.log(`   - Cars: $${kpis.cars}`);
    console.log(`   - Travelers: ${kpis.travelers}`);
    console.log(`   - Destinations: ${kpis.destinations}`);
  } catch (error) {
    console.log(`❌ KPI Error: ${error.message}`);
  }

  // Test 3: Analytics Data
  console.log('\n3. Testing Analytics Data:');
  try {
    const db = new JsonDatabase();
    const trips = db.getTrips();
    
    // Trip frequency
    const months = 6;
    const now = new Date();
    const monthsData = [];
    
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthTrips = trips.filter(trip => {
        const tripDate = new Date(trip.startDate || trip.createdAt);
        return tripDate.getMonth() === date.getMonth();
      });
      
      monthsData.push({
        month: date.toLocaleDateString('en', { month: 'short' }),
        count: monthTrips.length
      });
    }
    
    // Top destinations
    const destinations = {};
    trips.forEach(trip => {
      if (trip.destination) {
        destinations[trip.destination] = (destinations[trip.destination] || 0) + 1;
      }
    });
    
    const topDestinations = Object.entries(destinations)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([label, value]) => ({ label, value }));
    
    console.log('✅ Analytics calculated:');
    console.log(`   - Trip frequency: ${monthsData.length} months of data`);
    console.log(`   - Top destinations: ${topDestinations.length} destinations`);
    console.log(`   - Destinations: ${topDestinations.map(d => `${d.label} (${d.value})`).join(', ')}`);
  } catch (error) {
    console.log(`❌ Analytics Error: ${error.message}`);
  }

  // Test 4: Data Validation
  console.log('\n4. Testing Data Validation:');
  try {
    const db = new JsonDatabase();
    const trips = db.getTrips();
    const expenses = db.getExpenses();
    
    let issues = [];
    
    // Check trip data structure
    trips.forEach((trip, i) => {
      if (!trip.id) issues.push(`Trip ${i}: Missing ID`);
      if (!trip.requester) issues.push(`Trip ${i}: Missing requester`);
      if (!trip.destination) issues.push(`Trip ${i}: Missing destination`);
      if (!trip.startDate) issues.push(`Trip ${i}: Missing start date`);
    });
    
    // Check expense data structure
    expenses.forEach((expense, i) => {
      if (!expense.id) issues.push(`Expense ${i}: Missing ID`);
      if (!expense.category) issues.push(`Expense ${i}: Missing category`);
      if (typeof expense.amount !== 'number') issues.push(`Expense ${i}: Invalid amount`);
    });
    
    if (issues.length === 0) {
      console.log('✅ Data validation passed');
    } else {
      console.log(`⚠️  Data validation issues found:`);
      issues.forEach(issue => console.log(`   - ${issue}`));
    }
  } catch (error) {
    console.log(`❌ Validation Error: ${error.message}`);
  }

  console.log('\n🏁 Connection test completed!');
}

// Run tests
testConnections().catch(console.error);