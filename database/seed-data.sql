-- Seed data for Admin Employee Dashboard
-- Sample data to populate the database for testing and demo purposes

-- Insert sample users
INSERT INTO users (id, name, email, role, department) VALUES
('u1', 'Alice Johnson', 'alice.johnson@example.com', 'employee', 'Sales'),
('u2', 'Bob Smith', 'bob.smith@example.com', 'employee', 'Engineering'),
('u3', 'Manager One', 'manager@example.com', 'manager', 'Management'),
('u4', 'Finance Admin', 'finance@example.com', 'finance', 'Finance'),
('u5', 'Carlos Rodriguez', 'carlos.rodriguez@example.com', 'employee', 'Finance');

-- Insert sample employees
INSERT INTO employees (id, name, budget, user_id) VALUES
('e1', 'Alice Johnson', 5000.00, 'u1'),
('e2', 'Bob Smith', 3000.00, 'u2'),
('e3', 'Carlos Rodriguez', 4000.00, 'u5');

-- Insert sample travel policy
INSERT INTO policies (id, name, department, region, groups, cost_centers, rules, versions) VALUES
('p1', 'Global Travel Policy', 'All', 'Global', '["All Employees", "Managers"]', '["CC001", "CC002"]', 
'{"booking": {"airfareClass": "economy", "advanceDays": 14, "preferDirect": true}, "accommodation": {"nightlyLimit": 150, "preferredTypes": ["Hotel"]}, "transport": {"taxiAllowed": true, "ridesharePreferred": true, "carClass": "standard"}, "insurance": {"required": true, "provider": ""}, "riskApproval": {"type": "manual", "autoThreshold": 0}}',
'[{"id": "v1", "ts": 1704067200000, "note": "Initial policy", "snapshot": null}]');

-- Insert sample trips
INSERT INTO trips (id, requester, requester_email, department, destination, start_date, end_date, purpose, cost_estimate, risk_level, status, policy_id, attachments, timeline, comments) VALUES
('trip_1704067200000_1234', 'Alice Johnson', 'alice.johnson@example.com', 'Sales', 'London, UK', '2025-10-20', '2025-10-24', 'Client meeting', 2800.00, 'Medium', 'pending', 'p1', '[]', 
'[{"ts": "2024-01-01T10:00:00.000Z", "status": "requested", "user": "Alice Johnson"}]', '[]'),
('trip_1704067300000_5678', 'Bob Smith', 'bob.smith@example.com', 'Engineering', 'San Francisco, USA', '2025-11-02', '2025-11-06', 'Conference', 4200.00, 'Low', 'approved', 'p1', '[]',
'[{"ts": "2024-01-01T11:00:00.000Z", "status": "requested", "user": "Bob Smith"}, {"ts": "2024-01-01T12:00:00.000Z", "status": "approved", "user": "Manager"}]', 
'[{"by": "Manager", "ts": "2024-01-01T12:00:00.000Z", "text": "Approved for conference."}]');

-- Insert sample expenses
INSERT INTO expenses (id, employee_id, trip_id, date, amount, category, submitted, flagged, vendor) VALUES
('exp_1', 'e1', 'trip_1704067200000_1234', '2025-10-20', 1200.00, 'Airline', true, false, 'Airways'),
('exp_2', 'e1', 'trip_1704067200000_1234', '2025-10-21', 150.00, 'Hotel', true, false, 'Grand Inn'),
('exp_3', 'e2', 'trip_1704067300000_5678', '2025-11-02', 2200.00, 'Airline', true, false, 'NipponAir'),
('exp_4', 'e2', 'trip_1704067300000_5678', '2025-11-03', 180.00, 'Hotel', false, true, 'SF Suites'),
('exp_5', 'e2', null, '2025-01-15', 45.00, 'Taxi', true, false, 'City Cab');

-- Insert sample documents
INSERT INTO documents (id, employee_id, type, filename, uploaded_at, expiry_date, signed, verified, notes) VALUES
('doc_1', 'e1', 'passport', 'alice_passport.pdf', '2024-01-01 10:00:00', '2030-05-15', false, true, 'Valid passport'),
('doc_2', 'e1', 'visa', 'alice_uk_visa.pdf', '2024-01-01 11:00:00', '2025-12-31', false, false, 'UK business visa'),
('doc_3', 'e2', 'passport', 'bob_passport.pdf', '2024-01-01 12:00:00', '2029-08-20', false, true, 'Valid passport'),
('doc_4', 'e2', 'vaccine', 'bob_covid_cert.pdf', '2024-01-01 13:00:00', '2025-06-30', true, true, 'COVID vaccination certificate');

-- Insert sample document policies
INSERT INTO document_policies (id, destination, required_types) VALUES
('dp1', 'London, UK', '["passport", "visa"]'),
('dp2', 'India', '["passport", "visa", "vaccine"]'),
('dp3', 'Germany', '["passport"]');

-- Insert sample notifications
INSERT INTO notifications (id, trip_id, recipient, subject, body, sent_at) VALUES
('notif_1', 'trip_1704067200000_1234', 'alice.johnson@example.com', 'Trip Request Submitted', 'Your trip request to London, UK has been submitted for approval.', '2024-01-01 10:00:00'),
('notif_2', 'trip_1704067300000_5678', 'bob.smith@example.com', 'Trip Request Approved', 'Your trip request to San Francisco, USA has been approved.', '2024-01-01 12:00:00'),
('notif_3', null, 'manager@example.com', 'New Trip Request', 'A new trip request requires your approval.', '2024-01-01 10:05:00');

-- Insert sample incidents
INSERT INTO incidents (id, trip_id, date, severity, description) VALUES
('inc_1', 'trip_1704067200000_1234', '2025-10-21', 'Low', 'Flight delayed by 2 hours due to weather'),
('inc_2', 'trip_1704067300000_5678', '2025-11-03', 'Medium', 'Hotel booking issue - had to find alternative accommodation');

-- Insert sample analytics data
INSERT INTO analytics_data (id, data_type, data_value, date_range_start, date_range_end) VALUES
('analytics_1', 'trip_frequency', '{"Sales": 15, "Engineering": 12, "Finance": 8, "Marketing": 5}', '2024-01-01', '2024-12-31'),
('analytics_2', 'spend_category', '{"Airline": 45000, "Hotel": 28000, "Car": 12000, "Meals": 8000}', '2024-01-01', '2024-12-31'),
('analytics_3', 'compliance', '{"Approved": 85, "Pending": 12, "Rejected": 8, "Completed": 65}', '2024-01-01', '2024-12-31');

-- Insert sample settings
INSERT INTO settings (key, value, description) VALUES
('app_name', 'Admin Employee Dashboard', 'Application name'),
('default_currency', 'USD', 'Default currency for expenses and budgets'),
('expense_approval_threshold', '500', 'Automatic approval threshold for expenses'),
('notification_email', 'admin@example.com', 'Default notification email address'),
('max_file_size', '10485760', 'Maximum file upload size in bytes (10MB)'),
('session_timeout', '3600', 'Session timeout in seconds'),
('backup_frequency', 'daily', 'Database backup frequency');