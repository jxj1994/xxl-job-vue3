import antfu from '@antfu/eslint-config'

export default antfu({
  // 显式声明不使用 TypeScript
  typescript: false,
  rules: {
    'no-console': 0,
    'style/quote-props': 0,
    'no-undef': 0,
    'unused-imports/no-unused-vars': 1,
  },
  ignores: [
    'public',
    'tsconfig.*.json',
    'tsconfig.json',
    'jsconfig.json',
  ],
  // 自定义覆盖规则
  vue: {
    overrides: {
      'vue/block-order': ['error', {
        'order': ['template', 'script[setup]', 'script:not([setup])', 'style', 'style:not([scoped])', 'style[scoped]'],
      }],
    },
  },
})
