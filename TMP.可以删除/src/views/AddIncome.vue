<template>
  <div class="page-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <van-icon name="arrow-left" size="22" @click="$router.back()" />
      <h1 class="page-title">添加收入</h1>
      <div style="width: 22px;"></div>
    </div>

    <!-- 金额输入 -->
    <div class="amount-section income-style">
      <div class="amount-label">💰 金额</div>
      <div class="amount-input-wrapper">
        <span class="currency-symbol income">¥</span>
        <input
          v-model="amount"
          type="number"
          step="0.01"
          class="amount-input income"
          placeholder="0.00"
          @input="validateAmount"
        />
      </div>
    </div>

    <!-- 分类选择 -->
    <div class="category-section">
      <div class="form-label">📂 分类</div>
      <div class="category-grid">
        <div
          v-for="cat in categories"
          :key="cat.id"
          class="category-item income"
          :class="{ selected: selectedCategory?.id === cat.id }"
          @click="selectedCategory = cat"
        >
          <div class="category-item-icon income">{{ cat.icon }}</div>
          <div class="category-item-name">{{ cat.name }}</div>
        </div>
      </div>
    </div>

    <!-- 备注 -->
    <div class="form-group" style="padding: 0 16px;">
      <div class="form-label">📝 备注（选填）</div>
      <van-field
        v-model="note"
        placeholder="添加备注..."
        maxlength="100"
        show-word-limit
        type="textarea"
        rows="2"
        autosize
      />
    </div>

    <!-- 日期选择 -->
    <div class="form-group" style="padding: 0 16px;">
      <div class="form-label">📅 日期</div>
      <van-cell-group inset>
        <van-cell title="选择日期" :value="formatDisplayDate" @click="showDatePicker = true" is-link />
      </van-cell-group>
    </div>

    <!-- 保存按钮 -->
    <div class="submit-section">
      <van-button
        type="primary"
        block
        round
        :disabled="!canSubmit"
        @click="handleSubmit"
        class="submit-btn income"
      >
        ✅ 保存
      </van-button>
    </div>

    <!-- 日期选择器 -->
    <van-popup v-model:show="showDatePicker" position="bottom">
      <van-date-picker
        v-model="currentDate"
        :min-date="minDate"
        :max-date="maxDate"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>

    <!-- 成功提示 -->
    <van-overlay :show="showSuccess" @click="showSuccess = false">
      <div class="success-overlay" @click="showSuccess = false">
        <div class="success-icon">✅</div>
        <div class="success-text">保存成功！</div>
      </div>
    </van-overlay>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRecordStore } from '../stores/records'

const recordStore = useRecordStore()

const amount = ref('')
const note = ref('')
const selectedCategory = ref(null)
const showDatePicker = ref(false)
const showSuccess = ref(false)

const today = new Date()
const minDate = new Date(2020, 0, 1)
const maxDate = new Date()

const currentDate = ref({
  year: today.getFullYear().toString(),
  month: (today.getMonth() + 1).toString().padStart(2, '0'),
  day: today.getDate().toString().padStart(2, '0')
})

const selectedDate = ref(today.toISOString().split('T')[0])

const categories = computed(() => recordStore.getCategories('income'))

const formatDisplayDate = computed(() => {
  const d = new Date(currentDate.value.year, currentDate.value.month - 1, currentDate.value.day)
  const isToday = d.toDateString() === new Date().toDateString()
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  let dateStr = d.toLocaleDateString('zh-CN', options)
  if (isToday) dateStr += ' (今天)'
  return dateStr
})

const canSubmit = computed(() => {
  return amount.value && parseFloat(amount.value) > 0 && selectedCategory.value
})

function validateAmount() {
  if (parseFloat(amount.value) < 0) amount.value = '0'
}

function onDateConfirm({ selectedValues }) {
  selectedDate.value = `${selectedValues[0]}-${selectedValues[1].padStart(2, '0')}-${selectedValues[2].padStart(2, '0')}`
  currentDate.value.year = selectedValues[0]
  currentDate.value.month = selectedValues[1]
  currentDate.value.day = selectedValues[2]
  showDatePicker.value = false
}

function handleSubmit() {
  if (!canSubmit.value) return

  const record = {
    type: 'income',
    amount: parseFloat(amount.value),
    categoryId: selectedCategory.value.id,
    categoryName: selectedCategory.value.name,
    icon: selectedCategory.value.icon,
    note: note.value,
    date: selectedDate.value
  }

  recordStore.addRecord(record)

  showSuccess.value = true
  setTimeout(() => {
    showSuccess.value = false
    window.location.href = '/'
  }, 800)
}

onMounted(() => {
  recordStore.loadRecords()
})
</script>

<style scoped>
.amount-section {
  background: #fff;
  padding: 24px 16px;
  text-align: center;
  border-radius: 0 0 24px 24px;
  margin: -16px -16px 16px -16px;
}

.amount-section.income-style {
  background: linear-gradient(180deg, #F3F0FF 0%, #FFFFFF 100%);
}

.amount-label {
  font-size: 14px;
  color: #6B7280;
  margin-bottom: 12px;
}

.amount-input-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

.currency-symbol {
  font-size: 32px;
  font-weight: 600;
  color: #FF8FA3;
  margin-right: 4px;
}

.currency-symbol.income {
  color: #C9B1FF;
}

.amount-input {
  font-size: 40px;
  font-weight: 700;
  border: none;
  outline: none;
  width: 200px;
  text-align: center;
  font-family: 'DIN Alternate', 'Roboto Mono', monospace;
  color: #374151;
}

.amount-input.income {
  color: #C9B1FF;
}

.amount-input::placeholder {
  color: #CBD5E1;
}

.category-section {
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(201, 177, 255, 0.2);
}

.form-label {
  font-size: 14px;
  color: #6B7280;
  margin-bottom: 12px;
  padding-left: 4px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 8px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #F3F0FF;
}

.category-item.income.selected {
  background: linear-gradient(135deg, #C9B1FF 0%, #A78BFA 100%);
  box-shadow: 0 4px 16px rgba(201, 177, 255, 0.3);
}

.category-item-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}

.category-item-icon.income {
  background: #F3F0FF;
}

.category-item.selected .category-item-icon {
  background: rgba(255, 255, 255, 0.3);
}

.category-item-name {
  font-size: 11px;
  color: #374151;
}

.category-item.selected .category-item-name {
  color: #fff;
}

.submit-section {
  padding: 24px 16px;
}

.submit-btn.income {
  background: linear-gradient(135deg, #C9B1FF 0%, #A78BFA 100%) !important;
  border: none !important;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
}

.success-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(255, 255, 255, 0.95);
  padding: 40px 60px;
  border-radius: 24px;
  text-align: center;
  box-shadow: 0 8px 32px rgba(201, 177, 255, 0.4);
  animation: successPop 0.3s ease;
}

@keyframes successPop {
  0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0; }
  100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
}

.success-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.success-text {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}
</style>
