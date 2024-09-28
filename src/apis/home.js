import request from '@/utils/http'
// 获取验证码
export function importFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    return request({
        url: '/importFile',
        data: formData,
        method: 'post',
        timeout: 20000
    })
}
export function getList() {
    return request({
        url: '/getXZList',
        method: 'get',
    })
}
