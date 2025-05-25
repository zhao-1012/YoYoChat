/**
 * 文字内容截断
 * @param text  文本
 * @param maxLength 文本长度
 * @returns {string}
 */
export function truncateText(text = '', maxLength) {
  if (text.length > maxLength) {
    return text.slice(0, maxLength) + '...'
  }
  return text
}
