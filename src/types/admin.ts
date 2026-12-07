export interface AdminUser {
  id: number;
  username: string;
  email: string | null;
  roleCode: string;
  roleName: string;
  isOwner?: boolean;
  permissions: string[];
  twoFactorEnabled: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  section: string;
}

export interface SidebarNavItem {
  id: string;
  label: string;
  permission: string | string[];
}

export interface SidebarSection {
  id: string;
  label: string;
  items: SidebarNavItem[];
}

export const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    id: 'dashboard',
    label: 'DASHBOARD',
    items: [
      {
        id: 'dashboard',
        label: 'Overview',
        permission: [
          'dashboard.platform.read',
          'dashboard.users.read',
          'dashboard.finance.read',
          'dashboard.risk.read',
          'dashboard.compliance.read',
          'dashboard.support.read',
          'dashboard.audit.read',
        ],
      },
    ],
  },
  {
    id: 'users',
    label: 'USER MANAGEMENT',
    items: [
      { id: 'users-registered', label: 'Registered Users', permission: 'users.read' },
      { id: 'users-levels', label: 'User Levels', permission: 'users.levels.read' },
      { id: 'users-kyc', label: 'Identity Verification', permission: 'compliance.verifications.read' },
      { id: 'users-security', label: 'Account Security', permission: 'users.security.manage' },
      { id: 'users-logins', label: 'Login History', permission: 'users.read' },
    ],
  },
  {
    id: 'products',
    label: 'PRODUCT MANAGEMENT',
    items: [
      { id: 'products-list', label: 'Trading Products', permission: 'products.read' },
      { id: 'products-categories', label: 'Product Categories', permission: 'products.read' },
      { id: 'products-config', label: 'Product Configuration', permission: 'products.read' },
      { id: 'products-leverage', label: 'Leverage Contract Management', permission: 'products.read' },
      { id: 'products-leverage-orders', label: 'Leverage Contract Orders', permission: 'orders.read' },
    ],
  },
  {
    id: 'contracts',
    label: 'CONTRACT MANAGEMENT',
    items: [
      { id: 'contracts-products', label: 'Contract Products', permission: 'contracts.read' },
      { id: 'contracts-config', label: 'Contract Configuration', permission: 'contracts.read' },
      { id: 'contracts-open', label: 'Open Contracts', permission: 'positions.read' },
      { id: 'contracts-completed', label: 'Completed Contracts', permission: 'positions.read' },
      { id: 'contracts-settlements', label: 'Settlement Records', permission: 'settlements.read' },
    ],
  },
  {
    id: 'smart',
    label: 'SMART TRADING',
    items: [
      { id: 'smart-strategies', label: 'Strategy Management', permission: 'smart.read' },
      { id: 'smart-config', label: 'Strategy Configuration', permission: 'smart.read' },
      { id: 'smart-orders', label: 'Strategy Orders', permission: 'smart.read' },
      { id: 'smart-reports', label: 'Performance Reports', permission: 'smart.read' },
    ],
  },
  {
    id: 'risk',
    label: 'RISK MANAGEMENT',
    items: [
      { id: 'risk-exposure', label: 'Exposure Limits', permission: 'risk.read' },
      { id: 'risk-position', label: 'Position Limits', permission: 'risk.read' },
      { id: 'risk-market-status', label: 'Market Status', permission: 'risk.read' },
      { id: 'risk-restrictions', label: 'Trading Restrictions', permission: 'risk.read' },
      { id: 'risk-breakers', label: 'Circuit Breakers', permission: 'risk.read' },
      { id: 'risk-events', label: 'Risk Events', permission: 'risk.read' },
    ],
  },
  {
    id: 'loans',
    label: 'LOAN MANAGEMENT',
    items: [
      { id: 'loans-products', label: 'Loan Products', permission: 'loans.finance.read' },
      { id: 'loans-applications', label: 'Loan Applications', permission: 'loans.finance.read' },
      { id: 'loans-records', label: 'Loan Records', permission: 'loans.finance.read' },
      { id: 'loans-repayments', label: 'Repayment History', permission: 'loans.finance.read' },
    ],
  },
  {
    id: 'funds',
    label: 'FUND MANAGEMENT',
    items: [
      { id: 'funds-deposits', label: 'Deposit Records', permission: 'finance.deposits.read' },
      { id: 'funds-withdrawals', label: 'Withdrawal Records', permission: 'finance.withdrawals.read' },
      { id: 'funds-ledgers', label: 'Account Ledgers', permission: 'finance.ledger.read' },
      { id: 'funds-transactions', label: 'Transaction History', permission: 'finance.reports.read' },
      { id: 'funds-reconciliation', label: 'Financial Reconciliation', permission: 'finance.reconciliation.read' },
      { id: 'funds-fees', label: 'Trading Fees', permission: 'finance.fees.read' },
      { id: 'funds-reports', label: 'Financial Reports', permission: 'finance.reports.read' },
    ],
  },
  {
    id: 'announcements',
    label: 'ANNOUNCEMENT MANAGEMENT',
    items: [
      { id: 'ann-list', label: 'Announcements', permission: 'announcements.read' },
      { id: 'ann-notifications', label: 'Notifications', permission: 'announcements.read' },
      { id: 'ann-banners', label: 'Homepage Banners', permission: 'announcements.read' },
    ],
  },
  {
    id: 'settings',
    label: 'SYSTEM SETTINGS',
    items: [
      { id: 'set-market', label: 'Market Settings', permission: '*' },
      { id: 'set-account', label: 'Account Settings', permission: '*' },
      { id: 'set-fund', label: 'Fund Settings', permission: '*' },
      { id: 'set-email', label: 'Email Settings', permission: '*' },
      { id: 'set-sms', label: 'SMS Settings', permission: '*' },
      { id: 'set-content', label: 'Content Management', permission: 'settings.platform.read' },
      { id: 'set-language', label: 'Language Settings', permission: 'settings.platform.read' },
    ],
  },
  {
    id: 'system',
    label: 'SYSTEM MANAGEMENT',
    items: [
      { id: 'sys-admins', label: 'Administrator Accounts', permission: '*' },
      { id: 'sys-roles', label: 'Administrator Roles', permission: '*' },
      { id: 'sys-permissions', label: 'Permissions', permission: '*' },
      { id: 'sys-logs', label: 'Operation Logs', permission: 'audit.read' },
    ],
  },
  {
    id: 'monitoring',
    label: 'SYSTEM MONITORING',
    items: [
      { id: 'mon-api', label: 'API Status', permission: 'monitoring.read' },
      { id: 'mon-db', label: 'Database Status', permission: 'monitoring.read' },
      { id: 'mon-market', label: 'Market Data Status', permission: 'monitoring.read' },
      { id: 'mon-security', label: 'Security Events', permission: 'monitoring.read' },
      { id: 'mon-app-logs', label: 'Application Logs', permission: 'monitoring.read' },
      { id: 'mon-error-logs', label: 'Error Logs', permission: 'monitoring.read' },
    ],
  },
  {
    id: 'support',
    label: 'CUSTOMER SUPPORT',
    items: [
      { id: 'sup-tickets', label: 'Support Tickets', permission: 'support.tickets.read' },
      { id: 'sup-messages', label: 'Customer Messages', permission: 'support.tickets.read' },
      { id: 'sup-faqs', label: 'Frequently Asked Questions', permission: 'support.faqs.manage' },
    ],
  },
];

export function hasPermission(userPermissions: string[], required: string | string[]): boolean {
  if (userPermissions.includes('*')) return true;
  if (Array.isArray(required)) {
    return required.some((p) => userPermissions.includes(p));
  }
  return userPermissions.includes(required);
}

export function canAccessPage(userPermissions: string[], pageId: string): boolean {
  for (const sec of SIDEBAR_SECTIONS) {
    const item = sec.items.find((i) => i.id === pageId);
    if (item) {
      return hasPermission(userPermissions, item.permission);
    }
  }
  return false;
}
