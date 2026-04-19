<template>
  <a-modal
    v-model:open="visible"
    :title="isEdit ? '编辑任务' : '新建任务'"
    :confirm-loading="confirmLoading"
    width="750px"
    :mask-closable="false"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      :label-col="{ span: 5 }"
      :wrapper-col="{ span: 18 }"
      class="job-form"
    >
      <!-- 基础信息 -->
      <a-divider orientation="left">
        基础信息
      </a-divider>

      <a-form-item label="执行器" name="jobGroup">
        <a-select
          v-model:value="formData.jobGroup"
          placeholder="请选择执行器"
          :options="executorOptions"
          @change="handleExecutorChange"
        />
      </a-form-item>

      <a-form-item label="任务描述" name="jobDesc">
        <a-input v-model:value="formData.jobDesc" placeholder="请输入任务描述" maxlength="50" />
      </a-form-item>

      <a-form-item label="Cron" name="cron" tooltip="标准 Quartz Cron 表达式">
        <a-input v-model:value="formData.cron" placeholder="例如：0 0 12 * * ?" />
        <!-- 可集成 vue-cron 组件: <Cron v-model="formData.cron" /> -->
      </a-form-item>

      <!-- 运行配置 -->
      <a-divider orientation="left">
        运行配置
      </a-divider>

      <a-form-item label="运行模式" name="glueType">
        <a-select v-model:value="formData.glueType" :options="glueTypeOptions" />
      </a-form-item>

      <a-form-item
        v-if="formData.glueType === 'BEAN'"
        label="JobHandler"
        name="executorHandler"
        tooltip="@XxlJob('demoJobHandler') 注解中的 value 值"
      >
        <a-input v-model:value="formData.executorHandler" placeholder="例如：demoJobHandler" />
      </a-form-item>

      <a-form-item
        v-if="formData.glueType !== 'BEAN'"
        label="GLUE 源码"
        name="glueSource"
        tooltip="在线编辑脚本代码"
      >
        <a-textarea
          v-model:value="formData.glueSource"
          placeholder="请输入脚本代码"
          :rows="6"
        />
      </a-form-item>

      <a-form-item label="路由策略" name="executorRouteStrategy">
        <a-select v-model:value="formData.executorRouteStrategy" :options="routeStrategyOptions" />
      </a-form-item>

      <a-form-item label="子任务 ID" name="childJobId" tooltip="多个用逗号分隔">
        <a-input v-model:value="formData.childJobId" placeholder="例如：1,2,3" />
      </a-form-item>

      <!-- 高级配置 -->
      <a-divider orientation="left">
        高级配置
      </a-divider>

      <a-form-item label="阻塞处理策略" name="misfireStrategy">
        <a-select v-model:value="formData.misfireStrategy" :options="misfireOptions" />
      </a-form-item>

      <a-form-item label="超时时间(秒)" name="executorTimeout">
        <a-input-number v-model:value="formData.executorTimeout" :min="0" :max="86400" style="width: 100%" />
      </a-form-item>

      <a-form-item label="失败重试次数" name="executorFailRetryCount">
        <a-input-number v-model:value="formData.executorFailRetryCount" :min="0" :max="20" style="width: 100%" />
      </a-form-item>

      <a-form-item label="告警邮件" name="alarmEmail" tooltip="多个用逗号分隔">
        <a-input v-model:value="formData.alarmEmail" placeholder="example@xxl.com" />
      </a-form-item>

      <a-form-item label="任务参数" name="executorParam" tooltip="JobHandler 接收的参数">
        <a-textarea v-model:value="formData.executorParam" placeholder="请输入参数" :rows="2" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { message } from 'ant-design-vue'
import { computed, ref } from 'vue'
import { jobInfoApi } from '@/api'

const emit = defineEmits(['success'])

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref()
const formData = ref({})
const executorOptions = ref([])

// 是否编辑
const isEdit = computed(() => !!formData.value.id)

// 选项配置
const glueTypeOptions = [
  { label: 'Bean', value: 'BEAN' },
  { label: 'GLUE(Groovy)', value: 'GLUE_GROOVY' },
  { label: 'GLUE(Shell)', value: 'GLUE_SHELL' },
  { label: 'GLUE(Python)', value: 'GLUE_PYTHON' },
  { label: 'GLUE(PHP)', value: 'GLUE_PHP' },
  { label: 'GLUE(NodeJS)', value: 'GLUE_NODEJS' },
  { label: 'GLUE(PowerShell)', value: 'GLUE_POWERSHELL' },
]

const routeStrategyOptions = [
  { label: '第一个', value: 'FIRST' },
  { label: '最后一个', value: 'LAST' },
  { label: '轮询', value: 'ROUND' },
  { label: '随机', value: 'RANDOM' },
  { label: '一致性HASH', value: 'CONSISTENT_HASH' },
  { label: '最闲', value: 'LEAST_FREQUENTLY_USED' },
  { label: '最忙', value: 'MOST_FREQUENTLY_USED' },
  { label: '故障转移', value: 'FAILOVER' },
  { label: '忙碌转移', value: 'BUSYOVER' },
]

const misfireOptions = [
  { label: '忽略', value: 'DO_NOTHING' },
  { label: '立即执行一次', value: 'FIRE_ONCE_NOW' },
]

// 表单验证规则
const rules = {
  jobGroup: [{ required: true, message: '请选择执行器', trigger: 'change' }],
  jobDesc: [
    { required: true, message: '请输入任务描述', trigger: 'blur' },
    { max: 50, message: '最多50个字符', trigger: 'blur' },
  ],
  cron: [
    { required: true, message: '请输入 Cron 表达式', trigger: 'blur' },
    {
      pattern: /^(\S+\s+){5}\S+$/,
      message: 'Cron 格式错误',
      trigger: 'blur',
    },
  ],
  glueType: [{ required: true, message: '请选择运行模式', trigger: 'change' }],
  executorHandler: [
    {
      required: true,
      message: '请输入 JobHandler',
      trigger: 'blur',
      validator: (_, value) => {
        if (formData.value.glueType === 'BEAN' && !value) {
          return Promise.reject('Bean 模式必须填写 JobHandler')
        }
        return Promise.resolve()
      },
    },
  ],
  executorTimeout: [{ type: 'number', min: 0, message: '超时时间必须 >= 0', trigger: 'change' }],
  executorFailRetryCount: [{ type: 'number', min: 0, message: '重试次数必须 >= 0', trigger: 'change' }],
}

// 打开弹窗
async function open(record = {}, executors = []) {
  // 初始化执行器列表
  executorOptions.value = executors.map(item => ({
    label: item.title,
    value: item.id,
    disabled: item.addressType === 1 && !item.addressList, // 手动注册但无地址的禁用
  }))

  // 填充表单数据
  formData.value = {
    id: record.id || undefined,
    jobGroup: record.jobGroup || undefined,
    jobDesc: record.jobDesc || '',
    cron: record.cron || '',
    glueType: record.glueType || 'BEAN',
    executorHandler: record.executorHandler || '',
    executorParam: record.executorParam || '',
    executorRouteStrategy: record.executorRouteStrategy || 'ROUND',
    misfireStrategy: record.misfireStrategy || 'DO_NOTHING',
    executorTimeout: record.executorTimeout ?? 0,
    executorFailRetryCount: record.executorFailRetryCount ?? 0,
    alarmEmail: record.alarmEmail || '',
    childJobId: record.childJobId || '',
    glueSource: record.glueSource || '',
  }

  visible.value = true
}

// 执行器变更
function handleExecutorChange() {
  // 可在此处根据执行器类型动态调整表单字段
}

// 提交表单
async function handleSubmit() {
  try {
    await formRef.value?.validate()
    confirmLoading.value = true

    const submitData = { ...formData.value }

    // 非 Bean 模式清空 JobHandler
    if (submitData.glueType !== 'BEAN') {
      submitData.executorHandler = ''
    }
    // Bean 模式清空 GLUE 源码
    if (submitData.glueType === 'BEAN') {
      submitData.glueSource = ''
    }

    const api = isEdit.value ? jobInfoApi.update : jobInfoApi.add
    const res = await api(submitData)

    if (res.code === 200) {
      message.success(isEdit.value ? '更新成功' : '创建成功')
      emit('success')
      visible.value = false
    }
  }
  catch (err) {
    // 验证失败或请求错误
  }
  finally {
    confirmLoading.value = false
  }
}

// 取消
function handleCancel() {
  visible.value = false
  formRef.value?.resetFields()
}

// 暴露方法
defineExpose({ open })
</script>

<style scoped>
.job-form {
  max-height: 65vh;
  overflow-y: auto;
  padding-right: 8px;
}
.job-form::-webkit-scrollbar {
  width: 6px;
}
.job-form::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 3px;
}
.a-divider {
  margin: 16px 0;
}
</style>
