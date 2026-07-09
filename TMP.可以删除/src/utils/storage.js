// 本地存储工具
const STORAGE_KEY = 'daily_accounting_records'
const BUDGET_KEY = 'daily_accounting_budget'
const CATEGORY_KEY = 'daily_accounting_categories'

export const storage = {
  // 获取记录
  getRecords() {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      return data ? JSON.parse(data) : []
    } catch (e) {
      console.error('Failed to load records:', e)
      return []
    }
  },

  // 保存记录
  saveRecords(records) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
      return true
    } catch (e) {
      console.error('Failed to save records:', e)
      return false
    }
  },

  // 获取预算
  getBudget() {
    try {
      const data = localStorage.getItem(BUDGET_KEY)
      return data ? JSON.parse(data) : { monthly: 5000 }
    } catch (e) {
      return { monthly: 5000 }
    }
  },

  // 保存预算
  saveBudget(budget) {
    try {
      localStorage.setItem(BUDGET_KEY, JSON.stringify(budget))
      return true
    } catch (e) {
      return false
    }
  },

  // 获取自定义分类
  getCategories() {
    try {
      const data = localStorage.getItem(CATEGORY_KEY)
      return data ? JSON.parse(data) : null
    } catch (e) {
      return null
    }
  },

  // 保存自定义分类
  saveCategories(categories) {
    try {
      localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories))
      return true
    } catch (e) {
      return false
    }
  },

  // 导出全部数据
  exportAllData() {
    return {
      records: this.getRecords(),
      budget: this.getBudget(),
      categories: this.getCategories(),
      exportTime: new Date().toISOString()
    }
  },

  // 导入数据
  importData(data) {
    if (data.records) this.saveRecords(data.records)
    if (data.budget) this.saveBudget(data.budget)
    if (data.categories) this.saveCategories(data.categories)
  }
}

// 默认支出分类
export const defaultExpenseCategories = [
  { id: 'food', name: '餐饮', icon: '🍜' },
  { id: 'clothing', name: '服装', icon: '👕' },
  { id: 'housing', name: '住房', icon: '🏠' },
  { id: 'transport', name: '交通', icon: '🚗' },
  { id: 'shopping', name: '购物', icon: '🛒' },
  { id: 'medical', name: '医疗', icon: '💊' },
  { id: 'entertainment', name: '娱乐', icon: '🎮' },
  { id: 'communication', name: '通讯', icon: '📱' },
  { id: 'beauty', name: '美容', icon: '💄' },
  { id: 'education', name: '教育', icon: '📚' },
  { id: 'other', name: '其他', icon: '•••' }
]

// 默认收入分类
export const defaultIncomeCategories = [
  { id: 'salary', name: '工资', icon: '💰' },
  { id: 'bonus', name: '奖金', icon: '🎁' },
  { id: 'freelance', name: '兼职', icon: '💼' },
  { id: 'investment', name: '投资收益', icon: '📈' },
  { id: 'gift', name: '礼金', icon: '💝' },
  { id: 'other', name: '其他', icon: '•••' }
]
