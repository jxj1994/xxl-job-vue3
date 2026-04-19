<template>
  <a-modal
    v-model:open="visible"
    :title="isEdit ? '编辑执行器' : '新建执行器'"
    :confirm-loading="confirmLoading"
    width="600px"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      :label-col="{ span: 4 }"
      :wrapper-col="{ span: 18 }"
    >
      <a-form-item label="AppName" name="appname" tooltip="执行器集群标识，需与执行器配置一致">
        <a-input v-model:value="formData.appname" placeholder="例如：xxl-job-executor" :disabled="isEdit" />
      </a-form-item>

      <a-form-item label="标题" name="title">
        <a-input v-model:value="formData.title" placeholder="执行器名称，用于展示" />
      </a-form-item>

      <a-form-item label="注册方式" name="addressType">
        <a-radio-group v-model:value="formData.addressType" @change="handleAddressTypeChange">
          <a-radio :value="0">
            自动注册
          </a-radio>
          <a-radio :value="1">
            手动录入
          </a-radio>
        </a-radio-group>
      </a-form-item>

      <a-form-item
        v-if="formData.addressType === 1"
        label="机器地址"
        name="addressList"
        tooltip="多个地址用逗号分隔，例如：127.0.0.1:9999,192.168.1.100:9999"
      >
        <a-textarea
          v-model:value="formData.addressList"
          placeholder="请输入执行器地址列表"
          :rows="3"
        />
      </a-form-item>

      <a-form-item label="排序" name="order">
        <a-input-number v-model:value="formData.order" :min="0" :max="999" style="width: 100%" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { message } from 'ant-design-vue'
import { computed, ref } from 'vue'
import { jobGroupApi } from '@/api'

const emit = defineEmits(['success'])

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref()
const formData = ref({})
const isEdit = computed(() => !!formData.value.id)

// 表单验证规则
const rules = {
  appname: [
    { required: true, message: '请输入 AppName', trigger: 'blur' },
    { pattern: /^[\w\-]+$/, message: '仅支持字母、数字、-、_', trigger: 'blur' },
  ],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  addressType: [{ required: true, message: '请选择注册方式', trigger: 'change' }],
  addressList: [
    {
      required: true,
      message: '请输入机器地址',
      trigger: 'blur',
      validator: (_, value) => {
        if (formData.value.addressType === 1 && !value) {
          return Promise.reject('手动录入模式必须填写地址')
        }
        return Promise.resolve()
      },
    },
  ],
}

// 打开弹窗
function open(record = {}) {
  formData.value = {
    id: record.id || undefined,
    appname: record.appname || '',
    title: record.title || '',
    addressType: record.addressType ?? 0,
    addressList: record.addressList || '',
    order: record.order ?? 0,
  }
  visible.value = true
}

// 注册方式变更
function handleAddressTypeChange() {
  if (formData.value.addressType === 0) {
    formData.value.addressList = ''
  }
}

// 提交表单
async function handleSubmit() {
  try {
    await formRef.value?.validate()
    confirmLoading.value = true

    const submitData = { ...formData.value }
    // 自动注册时清空地址列表
    if (submitData.addressType === 0) {
      submitData.addressList = ''
    }

    const api = isEdit.value ? jobGroupApi.update : jobGroupApi.save
    const res = await api(submitData)

    if (res.code === 200) {
      message.success(isEdit.value ? '更新成功' : '创建成功')
      emit('success')
      visible.value = false
    }
  }
  catch (err) {
    // 验证失败或请求错误，message 已在 api 层处理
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

// 暴露方法给父组件
defineExpose({ open })
</script>
