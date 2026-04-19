<template>
  <a-card :bordered="false" title="执行器管理">
    <!-- 搜索表单 -->
    <a-form layout="inline" :model="searchForm" class="mb-4">
      <a-form-item label="AppName">
        <a-input v-model:value="searchForm.appname" placeholder="请输入" style="width: 150px" />
      </a-form-item>
      <a-form-item label="标题">
        <a-input v-model:value="searchForm.title" placeholder="请输入" style="width: 150px" />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" @click="handleSearch">
          搜索
        </a-button>
        <a-button class="ml-2" @click="handleReset">
          重置
        </a-button>
        <a-button type="primary" class="ml-2" @click="handleAdd">
          新建执行器
        </a-button>
      </a-form-item>
    </a-form>

    <!-- VXE Table 表格 -->
    <vxe-table
      ref="tableRef"
      :data="tableData"
      :loading="loading"
      :pager-config="{
        enabled: true,
        currentPage: pagination.current,
        pageSize: pagination.pageSize,
        total: pagination.total,
        layouts: ['Total', 'PrevJump', 'PrevPage', 'Number', 'NextPage', 'NextJump', 'Sizes', 'FullJump'],
      }"
      border
      size="small"
      highlight-current-row
      @page-change="handlePageChange"
    >
      <vxe-column type="seq" width="50" title="序号" />
      <vxe-column field="id" title="ID" width="80" />
      <vxe-column field="appname" title="AppName" width="150" />
      <vxe-column field="title" title="标题" min-width="150" />
      <vxe-column field="addressType" title="注册方式" width="100">
        <template #default="{ row }">
          {{ row.addressType === 0 ? '自动注册' : '手动录入' }}
        </template>
      </vxe-column>
      <vxe-column field="addressList" title="机器地址" min-width="200" show-overflow="tooltip" />
      <vxe-column field="updateTime" title="更新时间" width="160" :formatter="formatTime" />
      <vxe-column title="操作" width="180" fixed="right">
        <template #default="{ row }">
          <a-button type="link" size="small" @click="handleEdit(row)">
            编辑
          </a-button>
          <a-popconfirm
            title="确认删除该执行器？删除后关联任务将不可用！"
            @confirm="handleDelete(row.id)"
          >
            <a-button type="link" size="small" danger>
              删除
            </a-button>
          </a-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>

    <!-- 新增/编辑弹窗 -->
    <ExecutorModal ref="modalRef" @success="fetchData" />
  </a-card>
</template>

<script setup>
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import { onMounted, ref } from 'vue'
import { jobGroupApi } from '@/api'
import ExecutorModal from './components/ExecutorModal.vue'

const tableRef = ref()
const modalRef = ref()
const loading = ref(false)
const tableData = ref([])
const searchForm = ref({ appname: '', title: '' })
const pagination = ref({ current: 1, pageSize: 10, total: 0 })

// 时间格式化
function formatTime({ cellValue }) {
  return cellValue ? dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss') : '-'
}

// 获取列表
async function fetchData() {
  loading.value = true
  try {
    const params = {
      page: pagination.value.current,
      limit: pagination.value.pageSize,
      ...searchForm.value,
    }
    const res = await jobGroupApi.pageList(params)
    if (res.code === 200) {
      tableData.value = res.content.data
      pagination.value.total = res.content.total
    }
  }
  finally {
    loading.value = false
  }
}

// 搜索
function handleSearch() {
  pagination.value.current = 1
  fetchData()
}

// 重置
function handleReset() {
  searchForm.value = { appname: '', title: '' }
  handleSearch()
}

// 分页变更
function handlePageChange({ currentPage, pageSize }) {
  pagination.value.current = currentPage
  pagination.value.pageSize = pageSize
  fetchData()
}

// 新建
function handleAdd() {
  modalRef.value?.open({})
}

// 编辑
function handleEdit(row) {
  modalRef.value?.open({ ...row })
}

// 删除
async function handleDelete(id) {
  const res = await jobGroupApi.remove(id)
  if (res.code === 200) {
    message.success('删除成功')
    fetchData()
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
.ml-2 { margin-left: 8px; }
</style>
