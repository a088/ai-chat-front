import request from '@/utils/http'
// 获取验证码
export function getCodeImg() {
    return request({
        url: '/captchaImage',
        headers: {
            isToken: false
        },
        method: 'get',
        timeout: 20000
    })
}
export function loginUser(loginForm){
    return request({
        url: 'login',
        data: loginForm,
        method:'post'
    })
}
export function registerUser(loginRegister){
    return request({
        url: '/user/register',
        data: loginRegister,
        method:'post'
    })
}
export function sendUserMail(email){
    return request({
        url: '/user/sendMail',
        params: {
            email
        },
        method: 'post'
    })
}
export function sendToAi(problem){
    return request({
        url: "/user/sendToAi",
        params:{
            problem
        },
        headers: {
            "Content-Type": "multipart/form-data"
        },
        method: "post"
    })
}
