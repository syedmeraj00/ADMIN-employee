// Database service for Admin Employee Dashboard
// Provides data access layer for SQLite database operations

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'admin-employee.db');

class DatabaseService {
    constructor() {
        this.db = null;
        this.connect();
    }
    
    connect() {
        try {
            this.db = new Database(DB_PATH);
            this.db.pragma('foreign_keys = ON');
            console.log('Connected to SQLite database');
        } catch (error) {
            console.error('Failed to connect to database:', error);
            throw error;
        }
    }
    
    close() {
        if (this.db) {
            this.db.close();
            console.log('Database connection closed');
        }
    }
    
    // User operations
    getUsers() {
        return this.db.prepare('SELECT * FROM users ORDER BY name').all();
    }
    
    getUserById(id) {
        return this.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    }
    
    getUserByEmail(email) {
        return this.db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    }
    
    createUser(user) {
        const stmt = this.db.prepare(`
            INSERT INTO users (id, name, email, role, department, avatar)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        return stmt.run(user.id, user.name, user.email, user.role, user.department, user.avatar);
    }
    
    updateUser(id, updates) {
        const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates);
        const stmt = this.db.prepare(`UPDATE users SET ${fields} WHERE id = ?`);
        return stmt.run(...values, id);
    }
    
    // Employee operations
    getEmployees() {
        return this.db.prepare(`
            SELECT e.*, u.email, u.role 
            FROM employees e 
            LEFT JOIN users u ON e.user_id = u.id 
            ORDER BY e.name
        `).all();
    }
    
    getEmployeeById(id) {
        return this.db.prepare(`
            SELECT e.*, u.email, u.role 
            FROM employees e 
            LEFT JOIN users u ON e.user_id = u.id 
            WHERE e.id = ?
        `).get(id);
    }
    
    createEmployee(employee) {
        const stmt = this.db.prepare(`
            INSERT INTO employees (id, name, budget, user_id)
            VALUES (?, ?, ?, ?)
        `);
        return stmt.run(employee.id, employee.name, employee.budget, employee.user_id);
    }
    
    updateEmployee(id, updates) {
        const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates);
        const stmt = this.db.prepare(`UPDATE employees SET ${fields} WHERE id = ?`);
        return stmt.run(...values, id);
    }
    
    // Trip operations
    getTrips(filters = {}) {
        let query = 'SELECT * FROM trips';
        let params = [];
        let conditions = [];
        
        if (filters.status) {
            conditions.push('status = ?');
            params.push(filters.status);
        }
        
        if (filters.requester) {
            conditions.push('requester LIKE ?');
            params.push(`%${filters.requester}%`);
        }
        
        if (filters.destination) {
            conditions.push('destination LIKE ?');
            params.push(`%${filters.destination}%`);
        }
        
        if (filters.department) {
            conditions.push('department LIKE ?');
            params.push(`%${filters.department}%`);
        }
        
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        
        query += ' ORDER BY created_at DESC';
        
        return this.db.prepare(query).all(...params);
    }
    
    getTripById(id) {
        return this.db.prepare('SELECT * FROM trips WHERE id = ?').get(id);
    }
    
    createTrip(trip) {
        const stmt = this.db.prepare(`
            INSERT INTO trips (id, requester, requester_email, department, destination, 
                             start_date, end_date, purpose, cost_estimate, risk_level, 
                             status, policy_id, risk_analysis, attachments, timeline, comments)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        return stmt.run(
            trip.id, trip.requester, trip.requester_email, trip.department,
            trip.destination, trip.start_date, trip.end_date, trip.purpose,
            trip.cost_estimate, trip.risk_level, trip.status, trip.policy_id,
            JSON.stringify(trip.risk_analysis || {}),
            JSON.stringify(trip.attachments || []),
            JSON.stringify(trip.timeline || []),
            JSON.stringify(trip.comments || [])
        );
    }
    
    updateTrip(id, updates) {
        // Handle JSON fields
        if (updates.attachments) updates.attachments = JSON.stringify(updates.attachments);
        if (updates.timeline) updates.timeline = JSON.stringify(updates.timeline);
        if (updates.comments) updates.comments = JSON.stringify(updates.comments);
        if (updates.risk_analysis) updates.risk_analysis = JSON.stringify(updates.risk_analysis);
        
        const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates);
        const stmt = this.db.prepare(`UPDATE trips SET ${fields} WHERE id = ?`);
        return stmt.run(...values, id);
    }
    
    deleteTrip(id) {
        return this.db.prepare('DELETE FROM trips WHERE id = ?').run(id);
    }
    
    // Expense operations
    getExpenses(filters = {}) {
        let query = `
            SELECT e.*, emp.name as employee_name, t.destination as trip_destination
            FROM expenses e
            LEFT JOIN employees emp ON e.employee_id = emp.id
            LEFT JOIN trips t ON e.trip_id = t.id
        `;
        let params = [];
        let conditions = [];
        
        if (filters.employee_id) {
            conditions.push('e.employee_id = ?');
            params.push(filters.employee_id);
        }
        
        if (filters.flagged !== undefined) {
            conditions.push('e.flagged = ?');
            params.push(filters.flagged);
        }
        
        if (filters.submitted !== undefined) {
            conditions.push('e.submitted = ?');
            params.push(filters.submitted);
        }
        
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        
        query += ' ORDER BY e.date DESC';
        
        return this.db.prepare(query).all(...params);
    }
    
    createExpense(expense) {
        const stmt = this.db.prepare(`
            INSERT INTO expenses (id, employee_id, trip_id, date, amount, category, 
                                receipt_url, submitted, flagged, vendor, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        return stmt.run(
            expense.id, expense.employee_id, expense.trip_id, expense.date,
            expense.amount, expense.category, expense.receipt_url,
            expense.submitted, expense.flagged, expense.vendor, expense.notes
        );
    }
    
    updateExpense(id, updates) {
        const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates);
        const stmt = this.db.prepare(`UPDATE expenses SET ${fields} WHERE id = ?`);
        return stmt.run(...values, id);
    }
    
    // Document operations
    getDocuments(filters = {}) {
        let query = `
            SELECT d.*, e.name as employee_name
            FROM documents d
            LEFT JOIN employees e ON d.employee_id = e.id
        `;
        let params = [];
        let conditions = [];
        
        if (filters.employee_id) {
            conditions.push('d.employee_id = ?');
            params.push(filters.employee_id);
        }
        
        if (filters.type) {
            conditions.push('d.type = ?');
            params.push(filters.type);
        }
        
        if (filters.expiring_soon) {
            conditions.push('d.expiry_date <= date("now", "+30 days")');
        }
        
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        
        query += ' ORDER BY d.uploaded_at DESC';
        
        return this.db.prepare(query).all(...params);
    }
    
    createDocument(document) {
        const stmt = this.db.prepare(`
            INSERT INTO documents (id, employee_id, trip_id, type, filename, data_url,
                                 expiry_date, signed, signature, signed_at, verified, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        return stmt.run(
            document.id, document.employee_id, document.trip_id, document.type,
            document.filename, document.data_url, document.expiry_date,
            document.signed, document.signature, document.signed_at,
            document.verified, document.notes
        );
    }
    
    updateDocument(id, updates) {
        const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates);
        const stmt = this.db.prepare(`UPDATE documents SET ${fields} WHERE id = ?`);
        return stmt.run(...values, id);
    }
    
    // Policy operations
    getPolicies() {
        const policies = this.db.prepare('SELECT * FROM policies ORDER BY name').all();
        return policies.map(policy => ({
            ...policy,
            groups: JSON.parse(policy.groups || '[]'),
            cost_centers: JSON.parse(policy.cost_centers || '[]'),
            rules: JSON.parse(policy.rules || '{}'),
            versions: JSON.parse(policy.versions || '[]')
        }));
    }
    
    createPolicy(policy) {
        const stmt = this.db.prepare(`
            INSERT INTO policies (id, name, department, region, groups, cost_centers, rules, versions)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        return stmt.run(
            policy.id, policy.name, policy.department, policy.region,
            JSON.stringify(policy.groups || []),
            JSON.stringify(policy.cost_centers || []),
            JSON.stringify(policy.rules || {}),
            JSON.stringify(policy.versions || [])
        );
    }
    
    updatePolicy(id, updates) {
        // Handle JSON fields
        if (updates.groups) updates.groups = JSON.stringify(updates.groups);
        if (updates.cost_centers) updates.cost_centers = JSON.stringify(updates.cost_centers);
        if (updates.rules) updates.rules = JSON.stringify(updates.rules);
        if (updates.versions) updates.versions = JSON.stringify(updates.versions);
        
        const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates);
        const stmt = this.db.prepare(`UPDATE policies SET ${fields} WHERE id = ?`);
        return stmt.run(...values, id);
    }
    
    // Notification operations
    getNotifications(recipient = null) {
        let query = 'SELECT * FROM notifications';
        let params = [];
        
        if (recipient) {
            query += ' WHERE recipient = ?';
            params.push(recipient);
        }
        
        query += ' ORDER BY sent_at DESC';
        
        return this.db.prepare(query).all(...params);
    }
    
    createNotification(notification) {
        const stmt = this.db.prepare(`
            INSERT INTO notifications (id, trip_id, recipient, subject, body)
            VALUES (?, ?, ?, ?, ?)
        `);
        return stmt.run(
            notification.id, notification.trip_id, notification.recipient,
            notification.subject, notification.body
        );
    }
    
    markNotificationRead(id) {
        return this.db.prepare('UPDATE notifications SET read_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
    }
    
    // Analytics operations
    getAnalyticsData(dataType = null) {
        let query = 'SELECT * FROM analytics_data';
        let params = [];
        
        if (dataType) {
            query += ' WHERE data_type = ?';
            params.push(dataType);
        }
        
        query += ' ORDER BY created_at DESC';
        
        const results = this.db.prepare(query).all(...params);
        return results.map(row => ({
            ...row,
            data_value: JSON.parse(row.data_value)
        }));
    }
    
    saveAnalyticsData(data) {
        const stmt = this.db.prepare(`
            INSERT INTO analytics_data (id, data_type, data_value, date_range_start, date_range_end)
            VALUES (?, ?, ?, ?, ?)
        `);
        return stmt.run(
            data.id, data.data_type, JSON.stringify(data.data_value),
            data.date_range_start, data.date_range_end
        );
    }
    
    // Settings operations
    getSettings() {
        const settings = this.db.prepare('SELECT * FROM settings').all();
        return settings.reduce((acc, setting) => {
            acc[setting.key] = setting.value;
            return acc;
        }, {});
    }
    
    getSetting(key) {
        const result = this.db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
        return result ? result.value : null;
    }
    
    setSetting(key, value, description = null) {
        const stmt = this.db.prepare(`
            INSERT OR REPLACE INTO settings (key, value, description)
            VALUES (?, ?, ?)
        `);
        return stmt.run(key, value, description);
    }
}

module.exports = DatabaseService;