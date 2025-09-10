import Vue from 'vue'
import App from './App.vue'
import router from './router'
import axios from 'axios'
import store from './store'
import ElementUI from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css';
// ---- 引入 marked 和 highlight.js ----
import { marked } from "marked";
import hljs from "highlight.js";
// 注意：直接用包名导入内置主题
import "highlight.js/styles/github-dark.css";



Vue.config.productionTip = false
Vue.prototype.axios = axios;
Vue.use(ElementUI);
marked.setOptions({
  highlight: function (code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang }).value;
    }
    return hljs.highlightAuto(code).value;
  },
  langPrefix: "hljs language-", // 🔑 这行很关键，marked 渲染 <code> 时会加上 class="hljs language-java"
});
// 挂载到 Vue 原型，全局可用
Vue.prototype.$marked = marked;
Vue.prototype.$hljs = hljs;
new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')
