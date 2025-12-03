import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Reports from './reports.jsx';
import './index.css';
import './sidebar.css';
import './spline.css';
import TravelDashboard from './dashboard.jsx';
import Analytics from './analytics.jsx';
import PolicyBuilder from './policy.jsx';
import Trips from './trips.jsx';
import Risk from './risk.jsx';
import ExpensePage from './expense.jsx';
import Documents from './documents.jsx';
import Settings from './settings.jsx';
import Profile from './profile.jsx';
import ThemeTest from './theme-test.jsx';
import Login from './Login.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useNavigate } from 'react-router-dom';

// Removed inline Reports function

function AppRoutes(){
	return (
		<Routes>
			<Route path="/login" element={<Login />} />
			<Route path="/" element={<ProtectedRoute><TravelDashboard /></ProtectedRoute>} />
			<Route path="/dashboard" element={<ProtectedRoute><TravelDashboard /></ProtectedRoute>} />
			<Route path="/policy" element={<ProtectedRoute><PolicyBuilder /></ProtectedRoute>} />
			<Route path="/trips" element={<ProtectedRoute><Trips /></ProtectedRoute>} />
			<Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
			<Route path="/risk" element={<ProtectedRoute><Risk /></ProtectedRoute>} />
			<Route path="/expense" element={<ProtectedRoute><ExpensePage /></ProtectedRoute>} />
			<Route path="/documents" element={<ProtectedRoute><Documents /></ProtectedRoute>} />
			<Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
			<Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
			<Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
			<Route path="/theme-test" element={<ProtectedRoute><ThemeTest /></ProtectedRoute>} />
		</Routes>
	);
}

// Initialize theme on app startup
try {
	const savedTheme = localStorage.getItem('siteTheme') || 'light';
	document.documentElement.setAttribute('data-theme', savedTheme);
	document.body.setAttribute('data-theme', savedTheme);
} catch (e) {
	document.documentElement.setAttribute('data-theme', 'light');
	document.body.setAttribute('data-theme', 'light');
}

const el = document.getElementById('root');
if (el) {
	const root = createRoot(el);
	root.render(
		<React.StrictMode>
			<BrowserRouter>
				<AppRoutes />
			</BrowserRouter>
		</React.StrictMode>
	);
}
