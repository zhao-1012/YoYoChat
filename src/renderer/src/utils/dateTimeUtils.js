/**
 * 文字内容截断
 * @param text  文本
 * @param maxLength 文本长度
 * @returns {string}
 */
export function dateIsToday(dateTimeStr) {
  // 解析输入日期
  const inputDate = new Date(dateTimeStr)
  // 获取当前日期
  const today = new Date()
  const isToday =  inputDate.toDateString() === today.toDateString()

  return isToday ? inputDate.toTimeString().substring(0, 5) : dateTimeStr.substring(0, 10)
}

/**
 * 获取当前时间
 * @returns {string} 当前时间 yyyy-MM-dd HH:mm:ss
 */
export function getCurrentDateTime() {
  const now = new Date()

  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}
