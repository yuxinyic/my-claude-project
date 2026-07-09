<template>
  <div class="page-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">🌸 每日记账</h1>
      <van-icon name="setting-o" size="22" @click="$router.push('/settings')" />
    </div>

    <!-- 预算提醒 -->
    <div v-if="recordStore.budgetUsage >= 80" class="budget-alert" :class="recordStore.budgetStatus">
      <van-icon name="warning-o" />
      <span v-if="recordStore.budgetStatus === 'danger'">本月已超支！</span>
      <span v-else>本月预算已使用 {{ recordStore.budgetUsage.toFixed(0) }}%</span>
      <div class="budget-progress">
        <div
          class="budget-progress-fill"
          :class="recordStore.budgetStatus"
          :style="{ width: Math.min(recordStore.budgetUsage, 100) + '%' }"
        ></div>
      </div>
    </div>

    <!-- 统计概览 -->
    <div class="overview-cards">
      <div class="stat-card">
        <div class="stat-label">🍜 今天支出</div>
        <div class="stat-value amount-expense">¥ {{ recordStore.todayExpense.toFixed(2) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">📊 本周支出</div>
        <div class="stat-value amount-expense">¥ {{ recordStore.weekExpense.toFixed(2) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">📅 本月支出</div>
        <div class="stat-value amount-expense">¥ {{ recordStore.monthExpense.toFixed(2) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">💰 本月结余</div>
        <div class="stat-value" :class="recordStore.monthBalance >= 0 ? 'amount-positive' : 'amount-warning'">
          ¥ {{ recordStore.monthBalance.toFixed(2) }}
        </div>
      </div>
    </div>

    <!-- 快速操作 -->
    <div class="quick-actions">
      <button class="quick-btn quick-btn-expense" @click="$router.push('/add-expense')">
        ➕ 添加支出
      </button>
      <button class="quick-btn quick-btn-income" @click="$router.push('/add-income')">
        ➕ 添加收入
      </button>
    </div>

    <!-- 最近记录 -->
    <div class="recent-section">
      <div class="section-header">
        <h3>📋 最近记录</h3>
        <van-button size="small" type="primary" @click="$router.push('/search')" plain>
          查看全部
        </van-button>
      </div>

      <div v-if="recentRecords.length === 0" class="empty-state">
        <div class="empty-icon">📝</div>
        <div class="empty-text">还没有记账记录</div>
        <div class="empty-text">点击上方按钮开始记账吧~</div>
      </div>

      <div v-else class="record-list">
        <div
          v-for="record in recentRecords"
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
import { ref, computed, onMounted } from 'vue'
import { useRecordStore } from '../stores/records'

const recordStore = useRecordStore()
const activeTab = ref(0)

const recentRecords = computed(() => {
  return recordStore.records.slice(0, 10)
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

onMounted(() => {
  recordStore.loadRecords()
})
</script>

<style scoped>
.overview-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 0 16px;
  margin-bottom: 16px;
}

.stat-card {
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(255, 183, 197, 0.2);
  text-align: center;
}

.stat-label {
  font-size: 12px;
  color: #6B7280;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  font-family: 'DIN Alternate', 'Roboto Mono', monospace;
}

.budget-alert {
  margin: 0 16px 16px;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 13px;
}

.budget-alert.normal {
  background: #FFF0F3;
  color: #E84A5F;
}

.budget-alert.warning {
  background: #FFF3E0;
  color: #FF8C00;
}

.budget-alert.danger {
  background: #FFE8E8;
  color: #E84A5F;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

.record-list {
  padding: 0 16px;
}

.record-right {
  text-align: right;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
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
