import request from '@/utils/request'

// ===== 用户认证 =====
export function loginApi(data) {
  return request.post('/login', data, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
}

export const logoutApi = () => request.get('/logout')

export const checkLoginApi = () => request.get('/user/info')

// ===== 执行器管理 (jobgroup) =====
export const jobGroupApi = {
  pageList: params =>
    request.get('/jobgroup/pageList', { params }),
  list: () => request.get('/jobgroup/list'),
  save: data => request.post('/jobgroup/save', data),
  update: data => request.post('/jobgroup/update', data),
  remove: id => request.post('/jobgroup/remove', { id }),
}

// ===== 任务管理 (jobinfo) =====
export const jobInfoApi = {
  pageList: params => request.get('/jobinfo/pageList', { params }),
  add: data => request.post('/jobinfo/add', data),
  update: data => request.post('/jobinfo/update', data),
  remove: id => request.post('/jobinfo/remove', { id }),
  start: id => request.post('/jobinfo/start', { id }),
  stop: id => request.post('/jobinfo/stop', { id }),
  trigger: data =>
    request.post('/jobinfo/trigger', data),
}

// ===== 调度日志 (joblog) =====
export const jobLogApi = {
  pageList: params => request.get('/joblog/pageList', { params }),
  // 获取纯文本日志（用于展示 fromLineNum 默认值为 1）
  logDetailCat: (logId, fromLineNum = 1) =>
    request.get('/joblog/logDetailCat', { params: { logId, fromLineNum } }),
  // 清理日志
  clearLog: data =>
    request.post('/joblog/clearLog', data),
}

// ===== 运行报表 =====
export const dashboardApi = {
  // 调度中心统计
  info: () => request.get('/jobinfo/dashboardInfo'),
  // 调度报表（按日期统计）
  chart: params =>
    request.get('/joblog/report', { params }),
}
