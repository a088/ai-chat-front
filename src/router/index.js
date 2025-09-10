import Vue from 'vue'
import VueRouter from 'vue-router'
import chat from '@/views/chat.vue'
Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'chat',
    component: chat
  }
]

const router = new VueRouter({
  mode: 'history',
  routes
})

export default router
