export interface AdminUser {
  id: number;
  username: string;
  email: string;
  roleCode: string;
  roleName: string;
  permissions: string[];
  twoFactorEnabled: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  section: string;
}

export const SIDEBAR_SECTIONS: Array<{
  id: string;
  label: string;
  items: Array<{ id: string; label: string }>;
}> = [
  {
    id: 'dashboard',
    label: 'DASHBOARD',
    items: [{ id: 'dashboard', label: 'Platform Overview' }],
  },
  {
    id: 'users',
    label: 'USER MANAGEMENT',
    items: [
      { id: 'users-registered', label: 'Registered Users' },
      { id: 'users-levels', label: 'User Levels' },
      { id: 'users-kyc', label: 'Identity Verification' },
      { id: 'users-security', label: 'Account Security' },
      { id: 'users-logins', label: 'Login History' },
    ],
  },
  {
    id: 'products',
    label: 'PRODUCT MANAGEMENT',
    items: [
      { id: 'products-list', label: 'Trading Products' },
      { id: 'products-categories', label: 'Product Categories' },
      { id: 'products-config', label: 'Product Configuration' },
      { id: 'products-leverage', label: 'Leverage Contract Management' },
      { id: 'products-leverage-orders', label: 'Leverage Contract Orders' },
    ],
  },
  {
    id: 'contracts',
    label: 'CONTRACT MANAGEMENT',
    items: [
      { id: 'contracts-products', label: 'Contract Products' },
      { id: 'contracts-config', label: 'Contract Configuration' },
      { id: 'contracts-open', label: 'Open Contracts' },
      { id: 'contracts-completed', label: 'Completed Contracts' },
      { id: 'contracts-settlements', label: 'Settlement Records' },
    ],
  },
  {
    id: 'smart',
    label: 'SMART TRADING',
    items: [
      { id: 'smart-strategies', label: 'Strategy Management' },
      { id: 'smart-config', label: 'Strategy Configuration' },
      { id: 'smart-orders', label: 'Strategy Orders' },
      { id: 'smart-reports', label: 'Performance Reports' },
    ],
  },
  {
    id: 'risk',
    label: 'RISK MANAGEMENT',
    items: [
      { id: 'risk-exposure', label: 'Exposure Limits' },
      { id: 'risk-position', label: 'Position Limits' },
      { id: 'risk-market-status', label: 'Market Status' },
      { id: 'risk-restrictions', label: 'Trading Restrictions' },
      { id: 'risk-breakers', label: 'Circuit Breakers' },
      { id: 'risk-events', label: 'Risk Events' },
    ],
  },
  {
    id: 'loans',
    label: 'LOAN MANAGEMENT',
    items: [
      { id: 'loans-products', label: 'Loan Products' },
      { id: 'loans-applications', label: 'Loan Applications' },
      { id: 'loans-records', label: 'Loan Records' },
      { id: 'loans-repayments', label: 'Repayment History' },
    ],
  },
  {
    id: 'funds',
    label: 'FUND MANAGEMENT',
    items: [
      { id: 'funds-deposits', label: 'Deposit Records' },
      { id: 'funds-withdrawals', label: 'Withdrawal Records' },
      { id: 'funds-ledgers', label: 'Account Ledgers' },
      { id: 'funds-transactions', label: 'Transaction History' },
      { id: 'funds-reconciliation', label: 'Financial Reconciliation' },
      { id: 'funds-fees', label: 'Trading Fees' },
    ],
  },
  {
    id: 'announcements',
    label: 'ANNOUNCEMENT MANAGEMENT',
    items: [
      { id: 'ann-list', label: 'Announcements' },
      { id: 'ann-notifications', label: 'Notifications' },
      { id: 'ann-banners', label: 'Homepage Banners' },
    ],
  },
  {
    id: 'settings',
    label: 'SYSTEM SETTINGS',
    items: [
      { id: 'set-market', label: 'Market Settings' },
      { id: 'set-account', label: 'Account Settings' },
      { id: 'set-fund', label: 'Fund Settings' },
      { id: 'set-email', label: 'Email Settings' },
      { id: 'set-sms', label: 'SMS Settings' },
      { id: 'set-content', label: 'Content Management' },
      { id: 'set-language', label: 'Language Settings' },
    ],
  },
  {
    id: 'system',
    label: 'SYSTEM MANAGEMENT',
    items: [
      { id: 'sys-admins', label: 'Administrator Accounts' },
      { id: 'sys-roles', label: 'Administrator Roles' },
      { id: 'sys-permissions', label: 'Permissions' },
      { id: 'sys-logs', label: 'Operation Logs' },
    ],
  },
  {
    id: 'monitoring',
    label: 'SYSTEM MONITORING',
    items: [
      { id: 'mon-api', label: 'API Status' },
      { id: 'mon-db', label: 'Database Status' },
      { id: 'mon-market', label: 'Market Data Status' },
      { id: 'mon-security', label: 'Security Events' },
      { id: 'mon-app-logs', label: 'Application Logs' },
      { id: 'mon-error-logs', label: 'Error Logs' },
    ],
  },
  {
    id: 'support',
    label: 'CUSTOMER SUPPORT',
    items: [
      { id: 'sup-tickets', label: 'Support Tickets' },
      { id: 'sup-messages', label: 'Customer Messages' },
      { id: 'sup-faqs', label: 'Frequently Asked Questions' },
    ],
  },
];
