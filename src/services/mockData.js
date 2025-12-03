// Empty data functions for clean start
export function generateMockTrips() {
  return [];
}

export function generateMockExpenses() {
  return [];
}

export function initializeMockData() {
  try {
    if (!localStorage.getItem('trips_data')) {
      localStorage.setItem('trips_data', JSON.stringify([]));
    }
    if (!localStorage.getItem('expenses_data')) {
      localStorage.setItem('expenses_data', JSON.stringify([]));
    }
  } catch (error) {
    console.error('Failed to initialize empty data:', error);
  }
}