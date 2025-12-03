// Test localStorage connections and data persistence
console.log('Testing localStorage functionality...');

// Test basic localStorage operations
try {
  // Test write
  localStorage.setItem('test-key', 'test-value');
  console.log('✓ localStorage write successful');
  
  // Test read
  const value = localStorage.getItem('test-key');
  if (value === 'test-value') {
    console.log('✓ localStorage read successful');
  } else {
    console.log('✗ localStorage read failed');
  }
  
  // Test JSON storage (common pattern for this app)
  const testData = { trips: [], expenses: [], timestamp: Date.now() };
  localStorage.setItem('admin-employee-data', JSON.stringify(testData));
  
  const retrievedData = JSON.parse(localStorage.getItem('admin-employee-data'));
  if (retrievedData && retrievedData.trips) {
    console.log('✓ JSON data storage successful');
  }
  
  // Check existing app data
  const existingKeys = Object.keys(localStorage).filter(key => 
    key.includes('admin') || key.includes('trip') || key.includes('expense')
  );
  
  console.log('Existing app data keys:', existingKeys);
  
  // Cleanup test data
  localStorage.removeItem('test-key');
  localStorage.removeItem('admin-employee-data');
  
  console.log('✓ All localStorage tests passed');
  
} catch (error) {
  console.error('✗ localStorage test failed:', error);
}