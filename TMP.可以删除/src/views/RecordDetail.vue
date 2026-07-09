<template>
  <div class="page-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <van-icon name="arrow-left" size="22" @click="$router.back()" />
      <h1 class="page-title">记录详情</h1>
      <van-icon name="ellipsis" size="22" @click="showActions" />
    </div>

    <!-- 记录详情卡片 -->
    <div class="detail-card" :class="record?.type">
      <div class="detail-icon">{{ record?.icon }}</div>
      <div class="detail-category">{{ record?.categoryName }}</div>
      <div class="detail-amount" :class="record?.type === 'expense' ? 'amount-expense' : 'amount-income'">
        {{ record?.type === 'expense' ? '-' : '+' }}¥{{ record?.amount.toFixed(2) }}
      </div>
      <div class="detail-type-badge" :class="record?.type">
        {{ record?.type === 'expense' ? '支出' : '收入' }}
      </div>
    </div>

    <!-- 详细信息 -->
    <div class="info-list">
      <div class="info-item">
        <div class="info-label">📅 日期</div>
        <div class="info-value">{{ formatDate(record?.date) }}</div>
      </div>
      <div class="info-item">
        <div class="info-label">📂 分类</div>
        <div class="info-value">{{ record?.categoryName }}</div>
      </div>
      <div class="info-item">
        <div class="info-label">📝 备注</div>
        <div class="info-value note">{{ record?.note || '无备注' }}</div>
      </div>
      <div class="info-item">
        <div class="info-label">🕐 创建时间</div>
        <div class="info-value">{{ formatDateTime(record?.createdAt) }}</div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="action-buttons">
      <van-button plain size="large" round @click="handleEdit" class="btn-edit">
        ✏️ 编辑
      </van-button>
      <van-button plain size="large" round @click="confirmDelete" class="btn-delete">
        🗑️ 删除
      </van-button>
    </div>

    <!-- 删除确认弹窗 -->
    <van-dialog
      v-model:show="showDeleteDialog"
      title="确认删除"
      message="确定删除这条记录吗？此操作不可恢复。"
      show-cancel-button
      confirm-button-color="#E84A5F"
      @confirm="handleDelete"
    />

    <!-- 编辑弹窗 -->
    <van-popup v-model:show="showEditPopup" position="bottom" round style="height: 80%;">
      <div class="edit-popup">
        <div class="edit-header">
          <span @click="showEditPopup = false">取消</span>
          <h3>编辑记录</h3>
          <span @click="saveEdit">保存</span>
        </div>

        <!-- 编辑金额 -->
        <div class="edit-section">
          <div class="edit-label">金额</div>
          <div class="edit-amount-input">
            <span class="currency">¥</span>
            <input v-model="editForm.amount" type="number" step="0.01" />
          </div>
        </div>

        <!-- 编辑分类 -->
        <div class="edit-section">
          <div class="edit-label">分类</div>
          <div class="category-grid">
            <div
              v-for="cat in editCategories"
              :key="cat.id"
              class="category-item"
              :class="{ selected: editForm.categoryId === cat.id }"
              @click="editForm.categoryId = cat.id; editForm.categoryName = cat.name; editForm.icon = cat.icon"
            >
              <div class="category-item-icon">{{ cat.icon }}</div>
              <div class="category-item-name">{{ cat.name }}</div>
            </div>
          </div>
        </div>

        <!-- 编辑备注 -->
        <div class="edit-section">
          <div class="edit-label">备注</div>
          <van-field v-model="editForm.note" placeholder="添加备注..." rows="2" autosize type="textarea" />
        </div>

        <!-- 编辑日期 -->
        <div class="edit-section">
          <div class="edit-label">日期</div>
          <van-cell title="选择日期" :value="editForm.date" @click="showDatePicker = true" is-link />
        </div>
      </div>
    </van-popup>

    <!-- 日期选择器 -->
    <van-popup v-model:show="showDatePicker" position="bottom">
      <van-date-picker
        v-model="editDate"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showDialog } from 'vant'
import { useRecordStore } from '../stores/records'

const route = useRoute()
const router = useRouter()
const recordStore = useRecordStore()

const record = ref(null)
const showDeleteDialog = ref(false)
const showEditPopup = ref(false)
const showDatePicker = ref(false)

const editForm = ref({
  amount: 0,
  categoryId: '',
  categoryName: '',
  icon: '',
  note: '',
  date: ''
})

const editDate = ref({ year: '', month: '', day: '' })

const editCategories = computed(() => {
  if (!record.value) return []
  return recordStore.getCategories(record.value.type)
})

function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
}

function formatDateTime(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function showActions() {
  // 显示操作菜单
}

function handleEdit() {
  if (!record.value) return

  editForm.value = {
    amount: record.value.amount,
    categoryId: record.value.categoryId,
    categoryName: record.value.categoryName,
    icon: record.value.icon,
    note: record.value.note || '',
    date: record.value.date
  }

  const dateParts = record.value.date.split('-')
  editDate.value = {
    year: dateParts[0],
    month: dateParts[1],
    day: dateParts[2]
  }

  showEditPopup.value = true
}

function onDateConfirm({ selectedValues }) {
  editForm.value.date = `${selectedValues[0]}-${selectedValues[1]}-${selectedValues[2]}`
  showDatePicker.value = false
}

function saveEdit() {
  if (!editForm.value.amount || editForm.value.amount <= 0) {
    showToast('请输入有效金额')
    return
  }

  recordStore.updateRecord(record.value.id, {
    amount: parseFloat(editForm.value.amount),
    categoryId: editForm.value.categoryId,
    categoryName: editForm.value.categoryName,
    icon: editForm.value.icon,
    note: editForm.value.note,
    date: editForm.value.date
  })

  showEditPopup.value = false
  loadRecord()
  showToast('修改成功')
}

function confirmDelete() {
  showDeleteDialog.value = true
}

function handleDelete() {
  recordStore.deleteRecord(record.value.id)
  showToast('删除成功')
  router.push('/')
}

function loadRecord() {
  const id = route.params.id
  record.value = recordStore.records.find(r => r.id === id)
}

onMounted(() => {
  recordStore.loadRecords()
  loadRecord()
})
</script>

<style scoped>
.detail-card {
  background: #fff;
  border-radius: 24px;
  padding: 32px;
  text-align: center;
  margin-bottom: 16px;
  box-shadow: 0 4px 16px rgba(255, 183, 197, 0.2);
}

.detail-card.income {
  box-shadow: 0 4px 16px rgba(201, 177, 255, 0.2);
}

.detail-icon {
  font-size: 56px;
  margin-bottom: 12px;
}

.detail-category {
  font-size: 16px;
  color: #6B7280;
  margin-bottom: 8px;
}

.detail-amount {
  font-size: 36px;
  font-weight: 700;
  font-family: 'DIN Alternate', 'Roboto Mono', monospace;
  margin-bottom: 12px;
}

.detail-type-badge {
  display: inline-block;
  padding: 4px 16px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.detail-type-badge.expense {
  background: #FFF0F3;
  color: #FF8FA3;
}

.detail-type-badge.income {
  background: #F3F0FF;
  color: #C9B1FF;
}

.info-list {
  background: #fff;
  border-radius: 16px;
  padding: 8px 0;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(255, 183, 197, 0.2);
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f5f5f5;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 14px;
  color: #6B7280;
}

.info-value {
  font-size: 14px;
  color: #374151;
}

.info-value.note {
  color: #9CA3AF;
  max-width: 200px;
  text-align: right;
}

.action-buttons {
  display: flex;
  gap: 12px;
  padding: 0 16px;
}

.btn-edit {
  flex: 1;
  border-color: #FFB7C5 !important;
  color: #FF8FA3 !important;
}

.btn-delete {
  flex: 1;
  border-color: #E84A5F !important;
  color: #E84A5F !important;
}

.edit-popup {
  padding: 16px;
  height: 100%;
  overflow-y: auto;
}

.edit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.edit-header span {
  color: #FF8FA3;
  font-size: 14px;
}

.edit-header h3 {
  font-size: 16px;
  color: #374151;
}

.edit-section {
  margin-bottom: 20px;
}

.edit-label {
  font-size: 13px;
  color: #6B7280;
  margin-bottom: 8px;
}

.edit-amount-input {
  display: flex;
  align-items: center;
  background: #FFF0F3;
  border-radius: 12px;
  padding: 12px 16px;
}

.edit-amount-input .currency {
  font-size: 24px;
  font-weight: 600;
  color: #FF8FA3;
  margin-right: 8px;
}

.edit-amount-input input {
  flex: 1;
  font-size: 24px;
  font-weight: 700;
  border: none;
  outline: none;
  background: transparent;
  font-family: 'DIN Alternate', 'Roboto Mono', monospace;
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
  background: #FFF0F3;
}

.category-item.selected {
  background: linear-gradient(135deg, #FFB7C5 0%, #FF8FA3 100%);
}

.category-item-icon {
  font-size: 22px;
}

.category-item-name {
  font-size: 11px;
  color: #374151;
}

.category-item.selected .category-item-name {
  color: #fff;
}
</style>
