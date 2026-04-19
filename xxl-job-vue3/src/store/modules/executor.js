// src/store/modules/executor.js
import { defineStore } from 'pinia'
import { jobGroupApi } from '@/api'

export const useExecutorStore = defineStore('executor', {
  state: () => ({
    list: [],
    cache: new Map(),
  }),
  actions: {
    async fetchList() {
      try {
        const res = await jobGroupApi.list()
        if (res.code === 200) {
          this.list = res.content
          res.content.forEach((item) => {
            this.cache.set(item.id, item)
          })
        }
        return this.list
      }
      catch (err) {
        console.error('获取执行器列表失败', err)
        return []
      }
    },
    getExecutorName(id) {
      return this.cache.get(id)?.title || `执行器#${id}`
    },
    clearCache() {
      this.list = []
      this.cache.clear()
    },
  },
})
