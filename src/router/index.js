import Vue from 'vue'
import VueRouter from 'vue-router'
import XZechart from '@/views/XZechart.vue'
Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'echart',
    component: XZechart
  }
]

const router = new VueRouter({
  mode: 'history',
  routes
})

export default router
