<template>
  <a-card :bordered="false" title="调度日志">
    <!-- 搜索区域 -->
    <a-form layout="inline" :model="searchForm" class="mb-4">
      <a-form-item label="任务">
        <a-select v-model:value="searchForm.jobId" style="width: 180px" allow-clear placeholder="请选择任务">
          <a-select-option v-for="item in jobList" :key="item.id" :value="item.id">
            {{ item.jobDesc }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="执行状态">
        <a-select v-model:value="searchForm.logStatus" style="width: 120px" allow-clear>
          <a-select-option :value="1">
            成功
          </a-select-option>
          <a-select-option :value="2">
            失败
          </a-select-option>
          <a-select-option :value="0">
            进行中
          </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="调度时间">
        <a-range-picker v-model:value="searchForm.filterTime" style="width: 240px" />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" @click="handleSearch">
          搜索
        </a-button>
        <a-button class="ml-2" @click="handleReset">
          重置
        </a-button>
        <a-button danger class="ml-2" @click="handleClearLog">
          清理日志
        </a-button>
      </a-form-item>
    </a-form>

    <!-- 日志表格 -->
    <vxe-table
      :data="tableData"
      :loading="loading"
      :pager-config="{ enabled: true, currentPage: pagination.current, pageSize: pagination.pageSize, total: pagination.total }"
      border
      size="small"
      row-key="id"
      @page-change="handlePageChange"
    >
      <vxe-column type="seq" width="50" />
      <vxe-column field="jobId" title="任务ID" width="80" />
      <vxe-column field="jobDesc" title="任务描述" min-width="150" />
      <vxe-column field="executorAddress" title="执行器地址" width="150" />
      <vxe-column field="triggerTime" title="调度时间" width="160" :formatter="formatTime" />
      <vxe-column field="triggerCode" title="调度结果" width="90">
        <template #default="{ row }">
          <a-tag :color="row.triggerCode === 200 ? 'green' : 'red'">
            {{ row.triggerCode === 200 ? '成功' : '失败' }}
          </a-tag>
        </template>
      </vxe-column>
      <vxe-column field="handleCode" title="执行结果" width="90">
        <template #default="{ row }">
          <a-tag :color="getHandleColor(row.handleCode)">
            {{ getHandleText(row.handleCode) }}
          </a-tag>
        </template>
      </vxe-column>
      <vxe-column field="handleMsg" title="执行消息" min-width="200" show-overflow="tooltip" />
      <vxe-column title="操作" width="120" fixed="right">
        <template #default="{ row }">
          <a-button type="link" size="small" @click="viewLogDetail(row)">
            查看日志
          </a-button>
          <a-button type="link" size="small" @click="copyLogId(row.id)">
            复制ID
          </a-button>
        </template>
      </vxe-column>
    </vxe-table>

    <!-- 日志详情抽屉 -->
    <a-drawer
      v-model:open="logDrawerVisible"
      title="执行日志详情"
      width="70%"
      :footer-style="{ textAlign: 'right' }"
    >
      <div class="log-content">
        <a-alert v-if="logLoading" message="加载中..." type="info" show-icon />
        <pre v-else class="log-pre">{{ logContent }}</pre>
      </div>
      <template #extra>
        <a-button @click="logDrawerVisible = false">
          关闭
        </a-button>
        <a-button type="primary" :loading="logLoading" @click="refreshLog">
          刷新
        </a-button>
      </template>
    </a-drawer>
  </a-card>
</template>

<script setup>
import { message, Modal } from 'ant-design-vue'
import dayjs from 'dayjs'
import { onMounted, ref } from 'vue'
import { jobInfoApi, jobLogApi } from '@/api'

const loading = ref(false)
const tableData = ref([])
const jobList = ref([])
const searchForm = ref({ jobId: undefined, logStatus: undefined, filterTime: undefined })
const pagination = ref({ current: 1, pageSize: 10, total: 0 })

// 日志详情
const logDrawerVisible = ref(false)
const logContent = ref('')
const logLoading = ref(false)
const currentLogId = ref(null) // 移除 <number | null>

// 移除类型注解 { cellValue }: { cellValue: number }
function formatTime({ cellValue }) {
  return cellValue ? dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss') : '-'
}

// 移除类型注解 code: number
function getHandleColor(code) {
  if (code === 200)
    return 'green'
  if (code === 500)
    return 'red'
  return 'orange'
}

// 移除类型注解 code: number 和 Record<number, string>
function getHandleText(code) {
  const map = { 200: '成功', 500: '失败', 0: '进行中' }
  return map[code] || `未知(${code})`
}

async function fetchJobs() {
  const res = await jobInfoApi.pageList({ page: 1, limit: 1000 })
  if (res.code === 200)
    jobList.value = res.content.data
}

async function fetchData() {
  loading.value = true
  try {
    // 移除 params: any
    const params = {
      page: pagination.value.current,
      limit: pagination.value.pageSize,
      ...searchForm.value,
    }
    if (params.filterTime?.[0]) {
      params.filterTime = [
        dayjs(params.filterTime[0]).format('YYYY-MM-DD HH:mm:ss'),
        dayjs(params.filterTime[1]).format('YYYY-MM-DD HH:mm:ss'),
      ]
    }
    const res = await jobLogApi.pageList(params)
    if (res.code === 200) {
      tableData.value = res.content.data
      pagination.value.total = res.content.total
    }
  }
  finally {
    loading.value = false
  }
}

function handleSearch() { pagination.value.current = 1; fetchData() }
function handleReset() { searchForm.value = {}; handleSearch() }

//
function handlePageChange({ currentPage, pageSize }) {
  pagination.value.current = currentPage
  pagination.value.pageSize = pageSize
  fetchData()
}

//
async function viewLogDetail(row) {
  currentLogId.value = row.id
  logDrawerVisible.value = true
  await refreshLog()
}

async function refreshLog() {
  if (!currentLogId.value)
    return
  logLoading.value = true
  try {
    const res = await jobLogApi.logDetailCat(currentLogId.value, 1)
    if (res.code === 200) {
      logContent.value = res.content || '暂无日志内容'
    }
  }
  finally {
    logLoading.value = false
  }
}

//
function copyLogId(id) {
  navigator.clipboard.writeText(String(id))
  message.success('日志ID已复制')
}

function handleClearLog() {
  Modal.confirm({
    title: '清理日志',
    content: '确认清理该执行器下的调度日志？此操作不可恢复！',
    async onOk() {
      const res = await jobLogApi.clearLog({
        jobGroup: searchForm.value.jobGroup || 0,
        jobId: searchForm.value.jobId,
        type: 1, // 1:清理一个月之前 2:清理三个月之前 3:清理六个月之前 4:清理一年之前
      })
      if (res.code === 200) {
        message.success('清理成功')
        fetchData()
      }
    },
  })
}

onMounted(async () => {
  await fetchJobs()
  fetchData()
})
</script>

<style scoped>
.log-content {
  height: calc(100vh - 180px);
  overflow: auto;
  background: #1e1e1e;
  border-radius: 4px;
  padding: 12px;
}
.log-pre {
  margin: 0;
  color: #d4d4d4;
  font-family: 'Consolas', monospace;
  font-size: 12px;
  line-height: 1.5;
  white-space: pre-wrap;
}
</style>
