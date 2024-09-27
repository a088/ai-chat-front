import axios from "axios";
import errorCode from './errorCode';
import {Message,Notification} from 'element-ui'
import Vue from "vue";
const httpInstance = axios.create({
    baseURL: 'http://localhost:8080',
    timeout: 120000
});

//axios请求拦截器
httpInstance.interceptors.request.use(config => {
    return config;
}, e => Promise.reject(e));

//axios响应拦截器
httpInstance.interceptors.response.use(res=>{
    // 未设置状态码则默认成功状态
    const code = res.data.code || 200;
    Vue.prototype.$message = Message;
    // 获取错误信息
    const msg = errorCode[code] || res.data.msg || errorCode['default'];
    if (res.request.responseType ===  'blob' || res.request.responseType ===  'arraybuffer') {
        return res.data
    }
    if (code === 500) {
        Message({ message: msg, type: 'error' })
    } else if (code === 601) {
        Message({ message: msg, type: 'warning' })
    } else if (code !== 200) {
        Notification.error({ title: msg })
    } else {
        // Message({ message: msg, type: 'success' })
        return res.data
    }
    },
    error => {
        console.log('err' + error)
        let { message } = error;
        if (message == "Network Error") {
            message = "后端接口连接异常";
        } else if (message.includes("timeout")) {
            message = "系统接口请求超时";
        } else if (message.includes("Request failed with status code")) {
            message = "系统接口" + message.substr(message.length - 3) + "异常";
        }
        Message({ message: message, type: 'error', duration: 5 * 1000 })
        return Promise.reject(error)
    }
)

export default httpInstance
