<template>
  <a-card :bordered="false" title="任务管理">
    <!-- 搜索表单 -->
    <a-form layout="inline" :model="searchForm" class="mb-4">
      <a-form-item label="执行器">
        <a-select v-model:value="searchForm.jobGroup" style="width: 150px" allow-clear>
          <a-select-option v-for="item in executorList" :key="item.id" :value="item.id">
            {{ item.title }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="任务描述">
        <a-input v-model:value="searchForm.jobDesc" placeholder="请输入" style="width: 150px" />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" @click="handleSearch">
          搜索
        </a-button>
        <a-button class="ml-2" @click="handleReset">
          重置
        </a-button>
        <a-button type="primary" class="ml-2" @click="handleAdd">
          新建任务
        </a-button>
      </a-form-item>
    </a-form>

    <!-- VXE Table 表格 -->
    <vxe-table
      ref="tableRef"
      :data="tableData"
      :loading="loading"
      :pager-config="{ enabled: true, currentPage: pagination.current, pageSize: pagination.pageSize, total: pagination.total }"
      border
      size="small"
      highlight-current-row
      @page-change="handlePageChange"
    >
      <vxe-column type="seq" width="50" title="序号" />
      <vxe-column field="id" title="ID" width="80" />
      <vxe-column field="jobDesc" title="任务描述" min-width="150" />
      <vxe-column field="executorHandler" title="JobHandler" width="120" />
      <vxe-column field="cron" title="Cron" width="120" />
      <vxe-column field="executorParam" title="参数" width="100" show-overflow="tooltip" />
      <vxe-column field="glueType" title="运行模式" width="100" :formatter="formatGlueType" />
      <vxe-column field="triggerStatus" title="状态" width="80">
        <template #default="{ row }">
          <a-tag :color="row.triggerStatus === 1 ? 'green' : 'red'">
            {{ row.triggerStatus === 1 ? '运行中' : '停止' }}
          </a-tag>
        </template>
      </vxe-column>
      <vxe-column title="操作" width="220" fixed="right">
        <template #default="{ row }">
          <a-button type="link" size="small" @click="handleTrigger(row)">
            执行一次
          </a-button>
          <a-button type="link" size="small" @click="handleEdit(row)">
            编辑
          </a-button>
          <a-button type="link" size="small" :disabled="row.triggerStatus === 1" @click="handleStart(row)">
            {{ row.triggerStatus === 1 ? '运行中' : '启动' }}
          </a-button>
          <a-button type="link" size="small" :disabled="row.triggerStatus === 0" @click="handleStop(row)">
            停止
          </a-button>
          <a-popconfirm title="确认删除？" @confirm="handleDelete(row.id)">
            <a-button type="link" size="small" danger>
              删除
            </a-button>
          </a-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>

    <!-- 新增/编辑弹窗 -->
    <JobModal ref="modalRef" @success="fetchData" />
  </a-card>
</template>

<script setup>
import { message } from 'ant-design-vue'
import { onMounted, ref } from 'vue'
import { jobInfoApi } from '@/api'
import { useExecutorStore } from '@/store/modules/executor'
import JobModal from './components/JobModal.vue'

const executorStore = useExecutorStore()
const tableRef = ref()
const modalRef = ref()
const loading = ref(false)
const tableData = ref([])
const executorList = ref([])
const searchForm = ref({ jobGroup: undefined, jobDesc: '' })
const pagination = ref({ current: 1, pageSize: 10, total: 0 })

//
function formatGlueType({ cellValue }) {
  const map = {
    'BEAN': 'Bean',
    'GLUE_GROOVY': 'GLUE(Groovy)',
    'GLUE_SHELL': 'Shell',
    'GLUE_PYTHON': 'Python',
    'GLUE_PHP': 'PHP',
    'GLUE_NODEJS': 'NodeJS',
    'GLUE_POWERSHELL': 'PowerShell',
  }
  return map[cellValue] || cellValue
}

async function fetchData() {
  loading.value = true
  try {
    const params = {
      page: pagination.value.current,
      limit: pagination.value.pageSize,
      ...searchForm.value,
    }
    const res = await jobInfoApi.pageList(params)
    if (res.code === 200) {
      tableData.value = res.content.data
      pagination.value.total = res.content.total
    }
  }
  finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.value.current = 1
  fetchData()
}

function handleReset() {
  searchForm.value = { jobGroup: undefined, jobDesc: '' }
  handleSearch()
}

//
function handlePageChange({ currentPage, pageSize }) {
  pagination.value.current = currentPage
  pagination.value.pageSize = pageSize
  fetchData()
}

const handleAdd = () => modalRef.value?.open({})
//
const handleEdit = row => modalRef.value?.open(row)

//
async function handleTrigger(row) {
  const res = await jobInfoApi.trigger({ jobId: row.id })
  if (res.code === 200)
    message.success('触发成功')
}

//
async function handleStart(row) {
  const res = await jobInfoApi.start(row.id)
  if (res.code === 200) {
    message.success('启动成功')
    fetchData()
  }
}

//
async function handleStop(row) {
  const res = await jobInfoApi.stop(row.id)
  if (res.code === 200) {
    message.success('停止成功')
    fetchData()
  }
}

//
async function handleDelete(id) {
  const res = await jobInfoApi.remove(id)
  if (res.code === 200) {
    message.success('删除成功')
    fetchData()
  }
}

onMounted(async () => {
  await executorStore.fetchList()
  executorList.value = executorStore.list
  fetchData()
})
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
.ml-2 { margin-left: 8px; }
</style>
