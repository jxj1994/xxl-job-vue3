<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <a-row :gutter="16" class="mb-4">
      <a-col v-for="item in stats" :key="item.title" :span="6">
        <a-card>
          <a-statistic :title="item.title" :value="item.value" :value-style="{ color: item.color }">
            <template #prefix>
              <component :is="item.icon" />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
    </a-row>

    <!-- 调度趋势图表（可使用 ECharts 集成） -->
    <a-card title="调度趋势">
      <div ref="chartRef" style="height: 400px" />
    </a-card>
  </div>
</template>

<script setup>
import { CheckCircleOutlined, CloseCircleOutlined, ClusterOutlined, ScheduleOutlined } from '@ant-design/icons-vue'
import { onMounted, ref } from 'vue'
import { dashboardApi } from '@/api'

const stats = ref([
  { title: '任务总数', value: 0, icon: ScheduleOutlined, color: '#1890ff' },
  { title: '调度成功', value: 0, icon: CheckCircleOutlined, color: '#52c41a' },
  { title: '调度失败', value: 0, icon: CloseCircleOutlined, color: '#f5222d' },
  { title: '执行器数', value: 0, icon: ClusterOutlined, color: '#722ed1' },
])

const chartRef = ref()

async function fetchStats() {
  const res = await dashboardApi.info()
  if (res.code === 200) {
    const data = res.content
    stats.value[0].value = data.jobInfoCount
    stats.value[1].value = data.jobLogCount
    stats.value[2].value = data.jobLogFailCount
    stats.value[3].value = data.executorCount
  }
}

onMounted(() => {
  fetchStats()
  // 此处可集成 ECharts 绘制调度报表
})
</script>

<style scoped>
.dashboard { padding: 16px; }
.mb-4 { margin-bottom: 16px; }
</style>
