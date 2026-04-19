import { message } from 'ant-design-vue'
import axios from 'axios'
import { useUserStore } from '~@/store/modules/user'

const service = axios.create({
  baseURL: '/xxl-job',
  timeout: 15000,
  withCredentials: true, // 携带 Cookie
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
  },
})

// 请求拦截
service.interceptors.request.use((config) => {
  // 部分接口需要 form-data 格式
  if (config.headers?.['Content-Type']?.includes('form-urlencoded')) {
    config.data = new URLSearchParams(config.data).toString()
  }
  return config
})

// 响应拦截
service.interceptors.response.use(
  (response) => {
    const res = response.data
    // xxl-job-admin 返回格式: {code, msg, content}
    if (res.code !== 200 && res.code !== undefined) {
      // 404 可能是未登录跳转到登录页的 HTML
      if (response.headers['content-type']?.includes('text/html')) {
        message.error('登录态失效，请重新登录')
        useUserStore().logout()
        return Promise.reject(new Error('Session expired'))
      }
      message.error(res.msg || '请求失败')
      return Promise.reject(new Error(res.msg || 'Error'))
    }
    return res
  },
  (error) => {
    message.error(error.message || '网络异常')
    return Promise.reject(error)
  },
)

export default service
