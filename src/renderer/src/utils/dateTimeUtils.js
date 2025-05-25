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
