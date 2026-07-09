import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storage, defaultExpenseCategories, defaultIncomeCategories } from '../utils/storage'

export const useRecordStore = defineStore('records', () => {
  // 状态
  const records = ref([])
  const budget = ref({ monthly: 5000 })
  const customCategories = ref(null)

  // 加载数据
  function loadRecords() {
    records.value = storage.getRecords()
    budget.value = storage.getBudget()
    customCategories.value = storage.getCategories()
  }

  // 保存记录
  function saveRecords() {
    storage.saveRecords(records.value)
  }

  // 添加记录
  function addRecord(record) {
    const newRecord = {
      id: Date.now().toString(),
      ...record,
      createdAt: new Date().toISOString()
    }
    records.value.unshift(newRecord)
    saveRecords()
    return newRecord
  }

  // 更新记录
  function updateRecord(id, updates) {
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value[index] = { ...records.value[index], ...updates }
      saveRecords()
      return records.value[index]
    }
    return null
  }

  // 删除记录
  function deleteRecord(id) {
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value.splice(index, 1)
      saveRecords()
      return true
    }
    return false
  }

  // 获取分类
  function getCategories(type) {
    if (customCategories.value && customCategories.value[type]) {
      return customCategories.value[type]
    }
    return type === 'expense' ? defaultExpenseCategories : defaultIncomeCategories
  }

  // 计算今日支出
  const todayExpense = computed(() => {
    const today = new Date().toDateString()
    return records.value
      .filter(r => r.type === 'expense' && new Date(r.date).toDateString() === today)
      .reduce((sum, r) => sum + r.amount, 0)
  })

  // 计算本周支出
  const weekExpense = computed(() => {
    const now = new Date()
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()))
    startOfWeek.setHours(0, 0, 0, 0)
    return records.value
      .filter(r => r.type === 'expense' && new Date(r.date) >= startOfWeek)
      .reduce((sum, r) => sum + r.amount, 0)
  })

  // 计算本月支出
  const monthExpense = computed(() => {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    return records.value
      .filter(r => r.type === 'expense' && new Date(r.date) >= startOfMonth)
      .reduce((sum, r) => sum + r.amount, 0)
  })

  // 计算本月收入
  const monthIncome = computed(() => {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    return records.value
      .filter(r => r.type === 'income' && new Date(r.date) >= startOfMonth)
      .reduce((sum, r) => sum + r.amount, 0)
  })

  // 本月结余
  const monthBalance = computed(() => monthIncome.value - monthExpense.value)

  // 预算使用比例
  const budgetUsage = computed(() => {
    return (monthExpense.value / budget.value.monthly) * 100
  })

  // 预算状态
  const budgetStatus = computed(() => {
    const usage = budgetUsage.value
    if (usage >= 100) return 'danger'
    if (usage >= 80) return 'warning'
    return 'normal'
  })

  // 获取月度消费分类统计
  function getMonthlyCategoryStats(year, month) {
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)

    const monthlyRecords = records.value.filter(r => {
      const date = new Date(r.date)
      return r.type === 'expense' && date >= startDate && date <= endDate
    })

    const stats = {}
    monthlyRecords.forEach(r => {
      if (!stats[r.categoryId]) {
        stats[r.categoryId] = {
          categoryId: r.categoryId,
          categoryName: r.categoryName,
          icon: r.icon,
          amount: 0,
          count: 0
        }
      }
      stats[r.categoryId].amount += r.amount
      stats[r.categoryId].count += 1
    })

    return Object.values(stats).sort((a, b) => b.amount - a.amount)
  }

  // 获取每日消费统计
  function getDailyStats(year, month) {
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)
    const days = endDate.getDate()

    const dailyData = []
    for (let day = 1; day <= days; day++) {
      const date = new Date(year, month - 1, day)
      const dateStr = date.toDateString()

      const dayExpense = records.value
        .filter(r => r.type === 'expense' && new Date(r.date).toDateString() === dateStr)
        .reduce((sum, r) => sum + r.amount, 0)

      const dayIncome = records.value
        .filter(r => r.type === 'income' && new Date(r.date).toDateString() === dateStr)
        .reduce((sum, r) => sum + r.amount, 0)

      dailyData.push({
        day,
        expense: dayExpense,
        income: dayIncome
      })
    }

    return dailyData
  }

  // 获取月度对比
  function getMonthlyComparison(months = 3) {
    const result = []
    const now = new Date()

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const year = date.getFullYear()
      const month = date.getMonth() + 1

      const startDate = new Date(year, month - 1, 1)
      const endDate = new Date(year, month, 0)

      const expense = records.value
        .filter(r => r.type === 'expense' && new Date(r.date) >= startDate && new Date(r.date) <= endDate)
        .reduce((sum, r) => sum + r.amount, 0)

      const income = records.value
        .filter(r => r.type === 'income' && new Date(r.date) >= startDate && new Date(r.date) <= endDate)
        .reduce((sum, r) => sum + r.amount, 0)

      result.push({
        year,
        month,
        label: `${month}月`,
        expense,
        income
      })
    }

    return result
  }

  // 设置预算
  function setBudget(amount) {
    budget.value.monthly = amount
    storage.saveBudget(budget.value)
  }

  // 搜索记录
  function searchRecords(keyword, filters = {}) {
    let results = [...records.value]

    // 关键词搜索
    if (keyword) {
      const kw = keyword.toLowerCase()
      results = results.filter(r =>
        r.categoryName.toLowerCase().includes(kw) ||
        (r.note && r.note.toLowerCase().includes(kw))
      )
    }

    // 类型筛选
    if (filters.type) {
      results = results.filter(r => r.type === filters.type)
    }

    // 分类筛选
    if (filters.categoryId) {
      results = results.filter(r => r.categoryId === filters.categoryId)
    }

    // 时间筛选
    if (filters.startDate) {
      results = results.filter(r => new Date(r.date) >= new Date(filters.startDate))
    }
    if (filters.endDate) {
      results = results.filter(r => new Date(r.date) <= new Date(filters.endDate))
    }

    return results
  }

  // 导出数据
  function exportData() {
    return storage.exportAllData()
  }

  // 导入数据
  function importData(data) {
    storage.importData(data)
    loadRecords()
  }

  return {
    records,
    budget,
    customCategories,
    loadRecords,
    addRecord,
    updateRecord,
    deleteRecord,
    getCategories,
    todayExpense,
    weekExpense,
    monthExpense,
    monthIncome,
    monthBalance,
    budgetUsage,
    budgetStatus,
    getMonthlyCategoryStats,
    getDailyStats,
    getMonthlyComparison,
    setBudget,
    searchRecords,
    exportData,
    importData
  }
})
