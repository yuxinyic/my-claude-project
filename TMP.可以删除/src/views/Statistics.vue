<template>
  <div class="page-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">📊 统计报表</h1>
    </div>

    <!-- 月份选择 -->
    <div class="month-selector">
      <van-icon name="arrow-left" @click="prevMonth" />
      <span class="current-month" @click="showMonthPicker = true">{{ currentYear }}年{{ currentMonth }}月</span>
      <van-icon name="arrow" @click="nextMonth" />
    </div>

    <!-- 本月概览 -->
    <div class="overview-row">
      <div class="overview-item expense">
        <div class="overview-label">支出</div>
        <div class="overview-value">¥{{ monthExpense.toFixed(2) }}</div>
      </div>
      <div class="overview-item income">
        <div class="overview-label">收入</div>
        <div class="overview-value">¥{{ monthIncome.toFixed(2) }}</div>
      </div>
      <div class="overview-item balance">
        <div class="overview-label">结余</div>
        <div class="overview-value" :class="monthBalance >= 0 ? 'positive' : 'negative'">
          ¥{{ monthBalance.toFixed(2) }}
        </div>
      </div>
    </div>

    <!-- 消费分类占比 -->
    <div class="chart-card">
      <div class="chart-title">🍩 消费分类占比</div>
      <div v-if="categoryStats.length === 0" class="empty-chart">
        <div class="empty-icon">📊</div>
        <div>本月暂无支出记录</div>
      </div>
      <div v-else class="chart-container">
        <div ref="pieChartRef" class="pie-chart"></div>
        <div class="legend">
          <div v-for="(item, index) in categoryStats" :key="item.categoryId" class="legend-item">
            <span class="legend-dot" :style="{ background: pieColors[index] }"></span>
            <span class="legend-name">{{ item.icon }} {{ item.categoryName }}</span>
            <span class="legend-value">¥{{ item.amount.toFixed(2) }}</span>
            <span class="legend-percent">({{ ((item.amount / monthExpense) * 100).toFixed(1) }}%)</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 每日消费趋势 -->
    <div class="chart-card">
      <div class="chart-title">📈 每日消费趋势</div>
      <div v-if="monthExpense === 0" class="empty-chart">
        <div class="empty-icon">📈</div>
        <div>本月暂无支出记录</div>
      </div>
      <div v-else ref="lineChartRef" class="line-chart"></div>
    </div>

    <!-- 月度对比 -->
    <div class="chart-card">
      <div class="chart-title">📊 月度消费对比</div>
      <div ref="barChartRef" class="bar-chart"></div>
    </div>

    <!-- 月份选择弹窗 -->
    <van-popup v-model:show="showMonthPicker" position="bottom">
      <van-date-picker
        v-model="pickerDate"
        type="year-month"
        @confirm="onMonthConfirm"
        @cancel="showMonthPicker = false"
      />
    </van-popup>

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
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRecordStore } from '../stores/records'
import * as echarts from 'echarts'

const recordStore = useRecordStore()
const activeTab = ref(1)
const showMonthPicker = ref(false)

const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth() + 1)

const pickerDate = ref({
  year: new Date().getFullYear().toString(),
  month: (new Date().getMonth() + 1).toString().padStart(2, '0')
})

const pieChartRef = ref(null)
const lineChartRef = ref(null)
const barChartRef = ref(null)

let pieChart = null
let lineChart = null
let barChart = null

const pieColors = [
  '#FFB7C5', '#FF8FA3', '#C9B1FF', '#7DD3C0', '#FFAB76',
  '#87CEEB', '#DDA0DD', '#98FB98', '#FFD700', '#D3D3D3', '#B0C4DE'
]

const categoryStats = computed(() => {
  return recordStore.getMonthlyCategoryStats(currentYear.value, currentMonth.value)
})

const monthExpense = computed(() => {
  const stats = recordStore.getMonthlyCategoryStats(currentYear.value, currentMonth.value)
  return stats.reduce((sum, s) => sum + s.amount, 0)
})

const monthIncome = computed(() => {
  const dailyData = recordStore.getDailyStats(currentYear.value, currentMonth.value)
  return dailyData.reduce((sum, d) => sum + d.income, 0)
})

const monthBalance = computed(() => {
  return monthIncome.value - monthExpense.value
})

function prevMonth() {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
  updateCharts()
}

function nextMonth() {
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
  updateCharts()
}

function onMonthConfirm({ selectedValues }) {
  currentYear.value = parseInt(selectedValues[0])
  currentMonth.value = parseInt(selectedValues[1])
  showMonthPicker.value = false
  updateCharts()
}

function updateCharts() {
  nextTick(() => {
    initPieChart()
    initLineChart()
    initBarChart()
  })
}

function initPieChart() {
  if (!pieChartRef.value || categoryStats.value.length === 0) return

  if (pieChart) {
    pieChart.dispose()
  }

  pieChart = echarts.init(pieChartRef.value)

  const data = categoryStats.value.map((item, index) => ({
    name: `${item.icon} ${item.categoryName}`,
    value: item.amount
  }))

  pieChart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)'
    },
    color: pieColors,
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 8,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: false
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      data
    }]
  })
}

function initLineChart() {
  if (!lineChartRef.value) return

  if (lineChart) {
    lineChart.dispose()
  }

  lineChart = echarts.init(lineChartRef.value)

  const dailyData = recordStore.getDailyStats(currentYear.value, currentMonth.value)
  const days = dailyData.map(d => d.day)
  const expenses = dailyData.map(d => d.expense)

  lineChart.setOption({
    tooltip: {
      trigger: 'axis',
      formatter: '{b}日: ¥{c}'
    },
    grid: {
      left: '10%',
      right: '5%',
      bottom: '10%'
    },
    xAxis: {
      type: 'category',
      data: days,
      axisLabel: {
        color: '#6B7280',
        formatter: (value) => value + '日'
      },
      axisLine: {
        lineStyle: { color: '#E5E7EB' }
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#6B7280',
        formatter: '¥{c}'
      },
      splitLine: {
        lineStyle: { color: '#F3F3F3' }
      }
    },
    series: [{
      type: 'line',
      smooth: true,
      data: expenses,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(255, 183, 197, 0.4)' },
            { offset: 1, color: 'rgba(255, 183, 197, 0.05)' }
          ]
        }
      },
      lineStyle: {
        color: '#FF8FA3',
        width: 3
      },
      itemStyle: {
        color: '#FF8FA3'
      },
      symbol: 'circle',
      symbolSize: 6
    }]
  })
}

function initBarChart() {
  if (!barChartRef.value) return

  if (barChart) {
    barChart.dispose()
  }

  barChart = echarts.init(barChartRef.value)

  const comparison = recordStore.getMonthlyComparison(3)

  barChart.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: ['支出', '收入'],
      bottom: 0,
      textStyle: { color: '#6B7280' }
    },
    grid: {
      left: '10%',
      right: '5%',
      bottom: '20%',
      top: '10%'
    },
    xAxis: {
      type: 'category',
      data: comparison.map(c => c.label),
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#6B7280' }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#6B7280', formatter: '¥{c}' },
      splitLine: { lineStyle: { color: '#F3F3F3' } }
    },
    series: [
      {
        name: '支出',
        type: 'bar',
        data: comparison.map(c => c.expense),
        itemStyle: {
          color: '#FF8FA3',
          borderRadius: [4, 4, 0, 0]
        }
      },
      {
        name: '收入',
        type: 'bar',
        data: comparison.map(c => c.income),
        itemStyle: {
          color: '#C9B1FF',
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  })
}

onMounted(() => {
  recordStore.loadRecords()
  nextTick(() => {
    initPieChart()
    initLineChart()
    initBarChart()
  })

  window.addEventListener('resize', () => {
    pieChart?.resize()
    lineChart?.resize()
    barChart?.resize()
  })
})
</script>

<style scoped>
.month-selector {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  padding: 16px;
  color: #374151;
}

.current-month {
  font-size: 16px;
  font-weight: 600;
  min-width: 100px;
  text-align: center;
}

.overview-row {
  display: flex;
  gap: 12px;
  padding: 0 16px;
  margin-bottom: 16px;
}

.overview-item {
  flex: 1;
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(255, 183, 197, 0.2);
}

.overview-label {
  font-size: 12px;
  color: #6B7280;
  margin-bottom: 8px;
}

.overview-value {
  font-size: 16px;
  font-weight: 700;
  font-family: 'DIN Alternate', 'Roboto Mono', monospace;
}

.overview-item.expense .overview-value {
  color: #FF8FA3;
}

.overview-item.income .overview-value {
  color: #C9B1FF;
}

.overview-item.balance .overview-value.positive {
  color: #7DD3C0;
}

.overview-item.balance .overview-value.negative {
  color: #E84A5F;
}

.chart-card {
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  margin: 0 16px 16px 16px;
  box-shadow: 0 2px 8px rgba(255, 183, 197, 0.2);
}

.chart-title {
  font-size: 15px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 16px;
}

.chart-container {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.pie-chart {
  width: 140px;
  height: 140px;
}

.legend {
  flex: 1;
  overflow-y: auto;
  max-height: 160px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  font-size: 12px;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.legend-name {
  flex: 1;
  color: #374151;
}

.legend-value {
  font-weight: 600;
  color: #374151;
}

.legend-percent {
  color: #6B7280;
  min-width: 45px;
  text-align: right;
}

.line-chart,
.bar-chart {
  width: 100%;
  height: 200px;
}

.empty-chart {
  text-align: center;
  padding: 40px 20px;
  color: #6B7280;
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 8px;
}
</style>
