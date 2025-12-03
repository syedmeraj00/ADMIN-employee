// Role-based permissions and access control
export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager', 
  FINANCE: 'finance',
  EMPLOYEE: 'employee'
};

export const PERMISSIONS = {
  // Trip permissions
  CREATE_TRIP: 'create_trip',
  APPROVE_TRIP: 'approve_trip',
  REJECT_TRIP: 'reject_trip',
  VIEW_ALL_TRIPS: 'view_all_trips',
  DELETE_TRIP: 'delete_trip',
  BULK_APPROVE_TRIPS: 'bulk_approve_trips',
  
  // Expense permissions
  CREATE_EXPENSE: 'create_expense',
  APPROVE_EXPENSE: 'approve_expense',
  VIEW_ALL_EXPENSES: 'view_all_expenses',
  EXPORT_EXPENSES: 'export_expenses',
  MANAGE_BUDGETS: 'manage_budgets',
  
  // Analytics permissions
  VIEW_ANALYTICS: 'view_analytics',
  EXPORT_ANALYTICS: 'export_analytics',
  VIEW_FINANCIAL_DATA: 'view_financial_data',
  
  // Document permissions
  UPLOAD_DOCUMENTS: 'upload_documents',
  VIEW_ALL_DOCUMENTS: 'view_all_documents',
  DELETE_DOCUMENTS: 'delete_documents',
  
  // Policy permissions
  CREATE_POLICY: 'create_policy',
  EDIT_POLICY: 'edit_policy',
  DELETE_POLICY: 'delete_policy',
  
  // Risk permissions
  VIEW_RISK_ANALYSIS: 'view_risk_analysis',
  MANAGE_RISK_SETTINGS: 'manage_risk_settings',
  
  // Admin permissions
  MANAGE_USERS: 'manage_users',
  SYSTEM_SETTINGS: 'system_settings'
};

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    // All permissions for admin
    ...Object.values(PERMISSIONS)
  ],
  
  [ROLES.MANAGER]: [
    PERMISSIONS.CREATE_TRIP,
    PERMISSIONS.APPROVE_TRIP,
    PERMISSIONS.REJECT_TRIP,
    PERMISSIONS.VIEW_ALL_TRIPS,
    PERMISSIONS.BULK_APPROVE_TRIPS,
    PERMISSIONS.CREATE_EXPENSE,
    PERMISSIONS.APPROVE_EXPENSE,
    PERMISSIONS.VIEW_ALL_EXPENSES,
    PERMISSIONS.EXPORT_EXPENSES,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.EXPORT_ANALYTICS,
    PERMISSIONS.VIEW_FINANCIAL_DATA,
    PERMISSIONS.UPLOAD_DOCUMENTS,
    PERMISSIONS.VIEW_ALL_DOCUMENTS,
    PERMISSIONS.CREATE_POLICY,
    PERMISSIONS.EDIT_POLICY,
    PERMISSIONS.VIEW_RISK_ANALYSIS,
    PERMISSIONS.MANAGE_RISK_SETTINGS
  ],
  
  [ROLES.FINANCE]: [
    PERMISSIONS.VIEW_ALL_TRIPS,
    PERMISSIONS.APPROVE_TRIP,
    PERMISSIONS.REJECT_TRIP,
    PERMISSIONS.CREATE_EXPENSE,
    PERMISSIONS.APPROVE_EXPENSE,
    PERMISSIONS.VIEW_ALL_EXPENSES,
    PERMISSIONS.EXPORT_EXPENSES,
    PERMISSIONS.MANAGE_BUDGETS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.EXPORT_ANALYTICS,
    PERMISSIONS.VIEW_FINANCIAL_DATA,
    PERMISSIONS.UPLOAD_DOCUMENTS,
    PERMISSIONS.VIEW_ALL_DOCUMENTS,
    PERMISSIONS.VIEW_RISK_ANALYSIS
  ],
  
  [ROLES.EMPLOYEE]: [
    PERMISSIONS.CREATE_TRIP,
    PERMISSIONS.CREATE_EXPENSE,
    PERMISSIONS.UPLOAD_DOCUMENTS,
    PERMISSIONS.VIEW_RISK_ANALYSIS
  ]
};

export function hasPermission(userRole, permission) {
  if (!userRole || !permission) return false;
  return ROLE_PERMISSIONS[userRole]?.includes(permission) || false;
}

export function canAccessRoute(userRole, route) {
  const routePermissions = {
    '/analytics': [PERMISSIONS.VIEW_ANALYTICS],
    '/trips': [PERMISSIONS.CREATE_TRIP, PERMISSIONS.VIEW_ALL_TRIPS],
    '/expense': [PERMISSIONS.CREATE_EXPENSE, PERMISSIONS.VIEW_ALL_EXPENSES],
    '/documents': [PERMISSIONS.UPLOAD_DOCUMENTS, PERMISSIONS.VIEW_ALL_DOCUMENTS],
    '/policy': [PERMISSIONS.CREATE_POLICY, PERMISSIONS.EDIT_POLICY],
    '/risk': [PERMISSIONS.VIEW_RISK_ANALYSIS],
    '/settings': [PERMISSIONS.SYSTEM_SETTINGS]
  };
  
  const requiredPermissions = routePermissions[route];
  if (!requiredPermissions) return true; // Public route
  
  return requiredPermissions.some(permission => hasPermission(userRole, permission));
}

export function getVisibleMenuItems(userRole) {
  const menuItems = [
    { path: '/', label: 'Dashboard', icon: '🏠', always: true },
    { path: '/trips', label: 'Trips', icon: '✈️', permissions: [PERMISSIONS.CREATE_TRIP, PERMISSIONS.VIEW_ALL_TRIPS] },
    { path: '/expense', label: 'Expenses', icon: '💰', permissions: [PERMISSIONS.CREATE_EXPENSE, PERMISSIONS.VIEW_ALL_EXPENSES] },
    { path: '/documents', label: 'Documents', icon: '📄', permissions: [PERMISSIONS.UPLOAD_DOCUMENTS, PERMISSIONS.VIEW_ALL_DOCUMENTS] },
    { path: '/analytics', label: 'Analytics', icon: '📊', permissions: [PERMISSIONS.VIEW_ANALYTICS] },
    { path: '/policy', label: 'Policy', icon: '📋', permissions: [PERMISSIONS.CREATE_POLICY, PERMISSIONS.EDIT_POLICY] },
    { path: '/risk', label: 'Risk', icon: '⚠️', permissions: [PERMISSIONS.VIEW_RISK_ANALYSIS] }
  ];
  
  return menuItems.filter(item => 
    item.always || 
    (item.permissions && item.permissions.some(permission => hasPermission(userRole, permission)))
  );
}

export function getRoleDisplayName(role) {
  const roleNames = {
    [ROLES.ADMIN]: 'Administrator',
    [ROLES.MANAGER]: 'Manager',
    [ROLES.FINANCE]: 'Finance Controller',
    [ROLES.EMPLOYEE]: 'Employee'
  };
  return roleNames[role] || role;
}

export function getRoleColor(role) {
  const roleColors = {
    [ROLES.ADMIN]: 'bg-red-100 text-red-800',
    [ROLES.MANAGER]: 'bg-blue-100 text-blue-800',
    [ROLES.FINANCE]: 'bg-green-100 text-green-800',
    [ROLES.EMPLOYEE]: 'bg-gray-100 text-gray-800'
  };
  return roleColors[role] || 'bg-gray-100 text-gray-800';
}