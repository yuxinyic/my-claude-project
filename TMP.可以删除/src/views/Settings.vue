<template>
  <div class="page-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">⚙️ 设置</h1>
    </div>

    <!-- 预算设置 -->
    <div class="settings-card">
      <div class="settings-title">💰 月度预算</div>
      <div class="budget-setting">
        <span>每月预算上限</span>
        <div class="budget-input">
          <span class="currency">¥</span>
          <input v-model.number="monthlyBudget" type="number" @change="saveBudget" />
        </div>
      </div>
      <div class="budget-hint">
        当消费超过预算的80%时会显示提醒
      </div>
    </div>

    <!-- 数据管理 -->
    <div class="settings-card">
      <div class="settings-title">📁 数据管理</div>

      <div class="settings-item" @click="exportData">
        <div class="settings-item-left">
          <span class="item-icon">📤</span>
          <span>导出数据</span>
        </div>
        <van-icon name="arrow" color="#9CA3AF" />
      </div>

      <div class="settings-item" @click="showImport = true">
        <div class="settings-item-left">
          <span class="item-icon">📥</span>
          <span>导入数据</span>
        </div>
        <van-icon name="arrow" color="#9CA3AF" />
      </div>

      <div class="settings-item danger" @click="confirmClear">
        <div class="settings-item-left">
          <span class="item-icon">🗑️</span>
          <span>清空所有数据</span>
        </div>
        <van-icon name="arrow" color="#E84A5F" />
      </div>
    </div>

    <!-- 账单月份 -->
    <div class="settings-card">
      <div class="settings-title">📅 账单月份</div>
      <van-cell-group inset>
        <van-cell title="切换月份" :value="currentMonthLabel" @click="showMonthPicker = true" is-link />
      </van-cell-group>
    </div>

    <!-- 关于 -->
    <div class="settings-card">
      <div class="settings-title">ℹ️ 关于</div>

      <div class="about-info">
        <div class="app-name">🌸 每日记账</div>
        <div class="app-version">版本 1.0.0</div>
        <div class="app-desc">轻量级个人财务管家</div>
      </div>

      <div class="features">
        <div class="feature-item">✓ 10秒快速记账</div>
        <div class="feature-item">✓ 本地数据存储，保护隐私</div>
        <div class="feature-item">✓ 可视化统计报表</div>
        <div class="feature-item">✓ 粉色可爱风格</div>
      </div>
    </div>

    <!-- 底部导航 -->
    <van-tabbar v-model="activeTab" route>
      <van-tabbar-item to="/" icon="wap-home">首页</van-tabbar-item>
      <van-tabbar-item to="/statistics" icon="chart-trending-o">统计</van-tabbar-item>
      <van-tabbar-item to="/search" icon="search">搜索</van-tabbar-item>
      <van-tabbar-item to="/settings" icon="setting-o">设置</van-tabbar-item>
    </van-tabbar>

    <!-- 月份选择 -->
    <van-popup v-model:show="showMonthPicker" position="bottom">
      <van-date-picker
        v-model="pickerDate"
        type="year-month"
        @confirm="onMonthConfirm"
        @cancel="showMonthPicker = false"
      />
    </van-popup>

    <!-- 导入弹窗 -->
    <van-dialog
      v-model:show="showImport"
      title="导入数据"
      show-cancel-button
      @confirm="handleImport"
    >
      <div style="padding: 20px;">
        <van-uploader :after-read="onFileRead" accept=".json">
          <van-button type="primary" block>选择 JSON 文件</van-button>
        </van-uploader>
        <div style="margin-top: 12px; font-size: 12px; color: #6B7280;">
          导入将覆盖现有数据，请谨慎操作
        </div>
      </div>
    </van-dialog>

    <!-- 清空确认 -->
    <van-dialog
      v-model:show="showClearDialog"
      title="确认清空"
      message="确定清空所有数据吗？此操作不可恢复！"
      show-cancel-button
      confirm-button-color="#E84A5F"
      @confirm="clearAllData"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { showToast, showDialog } from 'vant'
import { useRecordStore } from '../stores/records'

const recordStore = useRecordStore()
const activeTab = ref(3)

const monthlyBudget = ref(5000)
const showMonthPicker = ref(false)
const showImport = ref(false)
const showClearDialog = ref(false)
const importData = ref(null)

const pickerDate = ref({
  year: new Date().getFullYear().toString(),
  month: (new Date().getMonth() + 1).toString().padStart(2, '0')
})

const currentMonthLabel = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}年${now.getMonth() + 1}月`
})

function saveBudget() {
  recordStore.setBudget(monthlyBudget.value)
  showToast('预算已保存')
}

function onMonthConfirm({ selectedValues }) {
  showMonthPicker.value = false
  showToast('月份切换成功')
}

function exportData() {
  const data = recordStore.exportData()
  const jsonStr = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonStr], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = `daily-accounting-backup-${new Date().toISOString().split('T')[0]}.json`
  a.click()

  URL.revokeObjectURL(url)
  showToast('数据已导出')
}

function onFileRead(file) {
  try {
    const content = JSON.parse(file.file.content)
    importData.value = content
    showToast('文件读取成功，点击确认导入')
  } catch (e) {
    showToast('文件格式错误')
  }
}

function handleImport() {
  if (importData.value) {
    recordStore.importData(importData.value)
    showToast('数据导入成功')
    importData.value = null
  }
}

function confirmClear() {
  showClearDialog.value = true
}

function clearAllData() {
  localStorage.clear()
  recordStore.loadRecords()
  showToast('所有数据已清空')
}

onMounted(() => {
  recordStore.loadRecords()
  monthlyBudget.value = recordStore.budget.monthly
})
</script>

<style scoped>
.settings-card {
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  margin: 0 16px 16px 16px;
  box-shadow: 0 2px 8px rgba(255, 183, 197, 0.2);
}

.settings-title {
  font-size: 15px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 16px;
}

.budget-setting {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #FFF0F3;
  border-radius: 12px;
}

.budget-input {
  display: flex;
  align-items: center;
  gap: 4px;
}

.budget-input .currency {
  font-size: 18px;
  font-weight: 600;
  color: #FF8FA3;
}

.budget-input input {
  width: 100px;
  font-size: 18px;
  font-weight: 700;
  border: none;
  outline: none;
  background: transparent;
  text-align: right;
  font-family: 'DIN Alternate', 'Roboto Mono', monospace;
  color: #374151;
}

.budget-hint {
  font-size: 12px;
  color: #9CA3AF;
  margin-top: 10px;
}

.settings-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid #F3F4F6;
  cursor: pointer;
}

.settings-item:last-child {
  border-bottom: none;
}

.settings-item-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.item-icon {
  font-size: 20px;
}

.settings-item.danger .settings-item-left span:last-child {
  color: #E84A5F;
}

.about-info {
  text-align: center;
  padding: 16px 0;
}

.app-name {
  font-size: 20px;
  font-weight: 700;
  color: #374151;
  margin-bottom: 4px;
}

.app-version {
  font-size: 12px;
  color: #9CA3AF;
  margin-bottom: 8px;
}

.app-desc {
  font-size: 13px;
  color: #6B7280;
}

.features {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #F3F4F6;
}

.feature-item {
  font-size: 13px;
  color: #6B7280;
  padding: 6px 0;
}
</style>
