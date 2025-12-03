-- Admin Employee Dashboard Database Schema
-- SQLite database for travel management system

-- Enable foreign key constraints
PRAGMA foreign_keys = ON;

-- Users table for authentication and user management
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'manager', 'finance', 'admin')),
    department TEXT,
    avatar TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Employees table for budget and expense tracking
CREATE TABLE employees (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    budget DECIMAL(10,2) DEFAULT 0,
    user_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Travel policies table
CREATE TABLE policies (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    department TEXT,
    region TEXT,
    groups TEXT, -- JSON array of groups
    cost_centers TEXT, -- JSON array of cost centers
    rules TEXT NOT NULL, -- JSON object containing all policy rules
    versions TEXT, -- JSON array of version history
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Trips table for travel requests and management
CREATE TABLE trips (
    id TEXT PRIMARY KEY,
    requester TEXT NOT NULL,
    requester_email TEXT,
    department TEXT,
    destination TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    purpose TEXT,
    cost_estimate DECIMAL(10,2),
    risk_level TEXT DEFAULT 'Low' CHECK (risk_level IN ('Low', 'Medium', 'High')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'active', 'completed')),
    policy_id TEXT,
    risk_analysis TEXT, -- JSON object with risk analysis data
    attachments TEXT, -- JSON array of file attachments
    timeline TEXT, -- JSON array of status timeline
    comments TEXT, -- JSON array of comments
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (policy_id) REFERENCES policies(id) ON DELETE SET NULL
);

-- Expenses table for expense tracking and management
CREATE TABLE expenses (
    id TEXT PRIMARY KEY,
    employee_id TEXT NOT NULL,
    trip_id TEXT,
    date DATE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    category TEXT NOT NULL,
    receipt_url TEXT,
    submitted BOOLEAN DEFAULT FALSE,
    flagged BOOLEAN DEFAULT FALSE,
    vendor TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL
);

-- Documents table for document management and compliance
CREATE TABLE documents (
    id TEXT PRIMARY KEY,
    employee_id TEXT NOT NULL,
    trip_id TEXT,
    type TEXT NOT NULL CHECK (type IN ('passport', 'visa', 'vaccine', 'insurance', 'other')),
    filename TEXT NOT NULL,
    data_url TEXT, -- Base64 encoded file data for demo purposes
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expiry_date DATE,
    signed BOOLEAN DEFAULT FALSE,
    signature TEXT, -- Base64 encoded signature image
    signed_at DATETIME,
    verified BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL
);

-- Document policies table for destination-based document requirements
CREATE TABLE document_policies (
    id TEXT PRIMARY KEY,
    destination TEXT NOT NULL,
    required_types TEXT NOT NULL, -- JSON array of required document types
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table for system notifications
CREATE TABLE notifications (
    id TEXT PRIMARY KEY,
    trip_id TEXT,
    recipient TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    read_at DATETIME,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

-- Analytics data table for reporting and insights
CREATE TABLE analytics_data (
    id TEXT PRIMARY KEY,
    data_type TEXT NOT NULL, -- 'trip_frequency', 'spend_category', 'compliance', etc.
    data_value TEXT NOT NULL, -- JSON object with analytics data
    date_range_start DATE,
    date_range_end DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Incidents table for risk and safety tracking
CREATE TABLE incidents (
    id TEXT PRIMARY KEY,
    trip_id TEXT,
    date DATE NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    description TEXT NOT NULL,
    resolution TEXT,
    resolved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL
);

-- Settings table for application configuration
CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_trips_status ON trips(status);
CREATE INDEX idx_trips_requester ON trips(requester);
CREATE INDEX idx_trips_destination ON trips(destination);
CREATE INDEX idx_trips_dates ON trips(start_date, end_date);
CREATE INDEX idx_expenses_employee ON expenses(employee_id);
CREATE INDEX idx_expenses_trip ON expenses(trip_id);
CREATE INDEX idx_expenses_date ON expenses(date);
CREATE INDEX idx_documents_employee ON documents(employee_id);
CREATE INDEX idx_documents_type ON documents(type);
CREATE INDEX idx_documents_expiry ON documents(expiry_date);
CREATE INDEX idx_notifications_recipient ON notifications(recipient);
CREATE INDEX idx_users_email ON users(email);

-- Triggers for updating timestamps
CREATE TRIGGER update_users_timestamp 
    AFTER UPDATE ON users
    BEGIN
        UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER update_employees_timestamp 
    AFTER UPDATE ON employees
    BEGIN
        UPDATE employees SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER update_policies_timestamp 
    AFTER UPDATE ON policies
    BEGIN
        UPDATE policies SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER update_trips_timestamp 
    AFTER UPDATE ON trips
    BEGIN
        UPDATE trips SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER update_expenses_timestamp 
    AFTER UPDATE ON expenses
    BEGIN
        UPDATE expenses SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER update_documents_timestamp 
    AFTER UPDATE ON documents
    BEGIN
        UPDATE documents SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER update_incidents_timestamp 
    AFTER UPDATE ON incidents
    BEGIN
        UPDATE incidents SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;