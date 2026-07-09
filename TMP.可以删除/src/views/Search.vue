<template>
  <div class="page-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">🔍 搜索</h1>
    </div>

    <!-- 搜索框 -->
    <div class="search-box">
      <van-search
        v-model="keyword"
        placeholder="搜索分类、备注..."
        shape="round"
        @search="doSearch"
      />
    </div>

    <!-- 筛选条件 -->
    <div class="filter-section">
      <!-- 类型筛选 -->
      <div class="filter-group">
        <div class="filter-label">类型</div>
        <div class="filter-tags">
          <span
            class="filter-tag"
            :class="{ active: filters.type === '' }"
            @click="filters.type = ''"
          >全部</span>
          <span
            class="filter-tag expense"
            :class="{ active: filters.type === 'expense' }"
            @click="filters.type = 'expense'"
          >支出</span>
          <span
            class="filter-tag income"
            :class="{ active: filters.type === 'income' }"
            @click="filters.type = 'income'"
          >收入</span>
        </div>
      </div>

      <!-- 时间筛选 -->
      <div class="filter-group">
        <div class="filter-label">时间</div>
        <div class="filter-tags">
          <span
            class="filter-tag"
            :class="{ active: filters.timeRange === 'all' }"
            @click="filters.timeRange = 'all'"
          >全部</span>
          <span
            class="filter-tag"
            :class="{ active: filters.timeRange === 'today' }"
            @click="filters.timeRange = 'today'"
          >今天</span>
          <span
            class="filter-tag"
            :class="{ active: filters.timeRange === 'week' }"
            @click="filters.timeRange = 'week'"
          >本周</span>
          <span
            class="filter-tag"
            :class="{ active: filters.timeRange === 'month' }"
            @click="filters.timeRange = 'month'"
          >本月</span>
        </div>
      </div>
    </div>

    <!-- 搜索结果 -->
    <div class="results-section">
      <div class="results-header">
        <span>共 {{ filteredRecords.length }} 条记录</span>
        <span class="results-total">
          合计: <span :class="totalExpense >= totalIncome ? 'amount-expense' : 'amount-income'">
            ¥{{ (totalIncome - totalExpense).toFixed(2) }}
          </span>
        </span>
      </div>

      <div v-if="filteredRecords.length === 0" class="empty-state">
        <div class="empty-icon">🔍</div>
        <div class="empty-text">没有找到相关记录</div>
        <div class="empty-text">尝试其他关键词或筛选条件</div>
      </div>

      <div v-else class="record-list">
        <div
          v-for="record in filteredRecords"
          :key="record.id"
          class="record-item"
          @click="$router.push(`/record/${record.id}`)"
        >
          <div class="record-icon" :style="{ background: record.type === 'expense' ? '#FFF0F3' : '#F3F0FF' }">
            {{ record.icon }}
          </div>
          <div class="record-info">
            <div class="record-category">{{ record.categoryName }}</div>
            <div class="record-note">{{ record.note || '无备注' }}</div>
          </div>
          <div class="record-right">
            <div class="record-amount" :class="record.type === 'expense' ? 'amount-expense' : 'amount-income'">
              {{ record.type === 'expense' ? '-' : '+' }}¥{{ record.amount.toFixed(2) }}
            </div>
            <div class="record-date">{{ formatDate(record.date) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部导航 -->
    <van-tabbar v-model="activeTab" route>
      <van-tabbar-item to="/" icon="wap-home">首页</van-tabbar-item>
      <van-tabbar-item to="/statistics" icon="chart-trending-o">统计</van-tabbar-item>
      <van-tabbar-item to="/search" icon="search">搜索</van-tabbar-item>
      <van-tabbar-item to="/settings" icon="setting-o">设置</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRecordStore } from '../stores/records'

const recordStore = useRecordStore()
const activeTab = ref(2)

const keyword = ref('')
const filters = ref({
  type: '',
  timeRange: 'all'
})

const filteredRecords = computed(() => {
  let results = [...recordStore.records]

  // 关键词搜索
  if (keyword.value) {
    const kw = keyword.value.toLowerCase()
    results = results.filter(r =>
      r.categoryName.toLowerCase().includes(kw) ||
      (r.note && r.note.toLowerCase().includes(kw))
    )
  }

  // 类型筛选
  if (filters.value.type) {
    results = results.filter(r => r.type === filters.value.type)
  }

  // 时间筛选
  const now = new Date()
  if (filters.value.timeRange === 'today') {
    const today = now.toDateString()
    results = results.filter(r => new Date(r.date).toDateString() === today)
  } else if (filters.value.timeRange === 'week') {
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay())
    startOfWeek.setHours(0, 0, 0, 0)
    results = results.filter(r => new Date(r.date) >= startOfWeek)
  } else if (filters.value.timeRange === 'month') {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    results = results.filter(r => new Date(r.date) >= startOfMonth)
  }

  return results
})

const totalExpense = computed(() => {
  return filteredRecords.value
    .filter(r => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0)
})

const totalIncome = computed(() => {
  return filteredRecords.value
    .filter(r => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0)
})

function formatDate(dateStr) {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return '今天'
  } else if (date.toDateString() === yesterday.toDateString()) {
    return '昨天'
  } else {
    return `${date.getMonth() + 1}月${date.getDate()}日`
  }
}

function doSearch() {
  // 触发重新计算
}

onMounted(() => {
  recordStore.loadRecords()
})
</script>

<style scoped>
.search-box {
  background: #fff;
  margin: -16px -16px 0 -16px;
  padding: 8px 16px 0 16px;
}

.filter-section {
  background: #fff;
  padding: 16px;
  margin-bottom: 16px;
}

.filter-group {
  margin-bottom: 12px;
}

.filter-group:last-child {
  margin-bottom: 0;
}

.filter-label {
  font-size: 13px;
  color: #6B7280;
  margin-bottom: 8px;
}

.filter-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-tag {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  background: #F3F4F6;
  color: #6B7280;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-tag.active {
  background: linear-gradient(135deg, #FFB7C5 0%, #FF8FA3 100%);
  color: #fff;
}

.filter-tag.expense.active {
  background: linear-gradient(135deg, #FFB7C5 0%, #FF8FA3 100%);
}

.filter-tag.income.active {
  background: linear-gradient(135deg, #C9B1FF 0%, #A78BFA 100%);
}

.results-section {
  padding: 0 16px;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  font-size: 13px;
  color: #6B7280;
}

.results-total {
  font-weight: 600;
}

.record-list {
  padding-bottom: 80px;
}

.record-item {
  display: flex;
  align-items: center;
  padding: 14px;
  background: #fff;
  border-radius: 16px;
  margin-bottom: 10px;
  box-shadow: 0 2px 8px rgba(255, 183, 197, 0.15);
  cursor: pointer;
  transition: all 0.2s ease;
}

.record-item:active {
  transform: scale(0.98);
}

.record-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  margin-right: 14px;
}

.record-info {
  flex: 1;
}

.record-category {
  font-size: 15px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 4px;
}

.record-note {
  font-size: 12px;
  color: #9CA3AF;
}

.record-right {
  text-align: right;
}

.record-amount {
  font-size: 15px;
  font-weight: 600;
  font-family: 'DIN Alternate', 'Roboto Mono', monospace;
}

.record-date {
  font-size: 11px;
  color: #9CA3AF;
  margin-top: 2px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #6B7280;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.empty-text {
  font-size: 14px;
  margin-top: 4px;
}
</style>
