/**
 * 每日记账 - 共享 JavaScript
 * App Core Utilities & Navigation
 */

const App = {
  // Page names for navigation
  PAGES: {
    HOME: 'pages/index.html',
    LOGIN: 'pages/login.html',
    REGISTER: 'pages/register.html',
    ADD_EXPENSE: 'pages/add-expense.html',
    ADD_INCOME: 'pages/add-income.html',
    RECORD_DETAIL: 'pages/record-detail.html',
    STATISTICS: 'pages/statistics.html',
    SEARCH: 'pages/search.html',
    SETTINGS: 'pages/settings.html',
    FORGOT_PASSWORD: 'pages/forgot-password.html'
  },

  /**
   * Redirect to another page
   */
  redirect(page) {
    window.location.href = page;
  },

  /**
   * Check if user is logged in
   */
  isLoggedIn() {
    return localStorage.getItem('daily_accounting_session') !== null;
  },

  /**
   * Get current user info
   */
  getCurrentUser() {
    const session = localStorage.getItem('daily_accounting_session');
    return session ? JSON.parse(session) : null;
  },

  /**
   * Show toast notification
   */
  toast(message, duration = 2000) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), duration);
  },

  /**
   * Format currency
   */
  formatCurrency(amount, prefix = '¥') {
    return prefix + parseFloat(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  },

  /**
   * Format date
   */
  formatDate(date, format = 'short') {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 7) return `${days}天前`;

    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    if (format === 'short') return `${month}月${day}日`;
    return `${d.getFullYear()}-${month}-${day}`;
  },

  /**
   * Get expense categories
   */
  getExpenseCategories() {
    return [
      { id: 'food', name: '餐饮', icon: '🍜' },
      { id: 'clothing', name: '服装', icon: '👕' },
      { id: 'housing', name: '住房', icon: '🏠' },
      { id: 'transport', name: '交通', icon: '🚗' },
      { id: 'shopping', name: '购物', icon: '🛒' },
      { id: 'medical', name: '医疗', icon: '💊' },
      { id: 'entertainment', name: '娱乐', icon: '🎮' },
      { id: 'communication', name: '通讯', icon: '📱' },
      { id: 'other', name: '其他', icon: '•••' }
    ];
  },

  /**
   * Get income categories
   */
  getIncomeCategories() {
    return [
      { id: 'salary', name: '工资', icon: '💰' },
      { id: 'bonus', name: '奖金', icon: '🎁' },
      { id: 'parttime', name: '兼职', icon: '💼' },
      { id: 'investment', name: '投资收益', icon: '📈' },
      { id: 'gift', name: '礼金', icon: '🎀' },
      { id: 'other', name: '其他', icon: '•••' }
    ];
  },

  /**
   * Simple hash function for passwords
   */
  hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(16);
  },

  /**
   * Validate username format
   */
  validateUsername(username) {
    return /^[a-zA-Z0-9_]{4,20}$/.test(username);
  },

  /**
   * Validate password format
   */
  validatePassword(password) {
    return password.length >= 6 && password.length <= 20;
  },

  /**
   * Auth: Register new user
   */
  register(username, password) {
    const users = JSON.parse(localStorage.getItem('daily_accounting_users') || '{}');

    if (users[username]) {
      return { success: false, error: '该用户名已被注册' };
    }
    if (!this.validateUsername(username)) {
      return { success: false, error: '用户名需为4-20位字母、数字或下划线' };
    }
    if (!this.validatePassword(password)) {
      return { success: false, error: '密码至少6位' };
    }

    users[username] = {
      password: this.hashPassword(password),
      createdAt: new Date().toISOString()
    };

    localStorage.setItem('daily_accounting_users', JSON.stringify(users));

    // Auto login after registration
    const session = { username, loginAt: new Date().toISOString() };
    localStorage.setItem('daily_accounting_session', JSON.stringify(session));

    return { success: true };
  },

  /**
   * Auth: Validate login
   */
  validateLogin(username, password) {
    const users = JSON.parse(localStorage.getItem('daily_accounting_users') || '{}');

    if (!users[username]) {
      return { success: false, error: '用户名不存在，请先注册' };
    }
    if (users[username].password !== this.hashPassword(password)) {
      return { success: false, error: '密码错误，请重新输入' };
    }

    const session = { username, loginAt: new Date().toISOString() };
    localStorage.setItem('daily_accounting_session', JSON.stringify(session));

    return { success: true };
  },

  /**
   * Auth: Logout
   */
  logout() {
    localStorage.removeItem('daily_accounting_session');
    this.redirect(this.PAGES.LOGIN);
  },

  /**
   * Records: Get user's records
   */
  getRecords(userId) {
    const key = `daily_accounting_records_${userId}`;
    return JSON.parse(localStorage.getItem(key) || '[]');
  },

  /**
   * Records: Save records
   */
  saveRecords(userId, records) {
    const key = `daily_accounting_records_${userId}`;
    localStorage.setItem(key, JSON.stringify(records));
  },

  /**
   * Records: Add new record
   */
  addRecord(record) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, error: '未登录' };

    const records = this.getRecords(user.username);
    record.id = Date.now().toString();
    record.createdAt = new Date().toISOString();
    records.unshift(record);
    this.saveRecords(user.username, records);

    return { success: true };
  },

  /**
   * Records: Update record
   */
  updateRecord(recordId, updates) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, error: '未登录' };

    const records = this.getRecords(user.username);
    const index = records.findIndex(r => r.id === recordId);
    if (index === -1) return { success: false, error: '记录不存在' };

    records[index] = { ...records[index], ...updates };
    this.saveRecords(user.username, records);

    return { success: true };
  },

  /**
   * Records: Delete record
   */
  deleteRecord(recordId) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, error: '未登录' };

    const records = this.getRecords(user.username);
    this.saveRecords(user.username, records.filter(r => r.id !== recordId));

    return { success: true };
  },

  /**
   * Budget: Get user's budget
   */
  getBudget(userId) {
    const key = `daily_accounting_budget_${userId}`;
    return JSON.parse(localStorage.getItem(key) || '{"monthly": 5000}');
  },

  /**
   * Budget: Save budget
   */
  saveBudget(userId, budget) {
    const key = `daily_accounting_budget_${userId}`;
    localStorage.setItem(key, JSON.stringify(budget));
  }
};

// Export for use
window.App = App;
