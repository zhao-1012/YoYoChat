import { codeToText } from 'element-china-area-data'

/**
 * 根据生日计算年龄
 * @param {string} birthday - 格式为 "YYYY-MM-DD"
 * @returns {number} 年龄
 */
export function calculateAge(birthday) {
  const birthDate = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  // 如果当前月份小于生日月份，或同月但日期未到生日
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

/**
 * 根据生日计算星座
 * @param {string} birthday - 格式为 "YYYY-MM-DD"
 * @returns {string} 星座名称
 */
export function getZodiacSign(birthday) {
  const date = new Date(birthday);
  const month = date.getMonth() + 1; // 月份从 0 开始，需加 1
  const day = date.getDate();

  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "水瓶座";
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return "双鱼座";
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "白羊座";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "金牛座";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 21)) return "双子座";
  if ((month === 6 && day >= 22) || (month === 7 && day <= 22)) return "巨蟹座";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "狮子座";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "处女座";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 23)) return "天秤座";
  if ((month === 10 && day >= 24) || (month === 11 && day <= 22)) return "天蝎座";
  if ((month === 11 && day >= 23) || (month === 12 && day <= 21)) return "射手座";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "摩羯座";
  return "未知星座";
}

/**
 * 校验日期格式是否有效
 * @param {string} dateString - 日期字符串
 * @returns {boolean}
 */
export function isValidDate(dateString) {
  return !isNaN(new Date(dateString).getTime());
}

// http://ip-api.com/json/?lang=zh-CN

/**
 * 获取当前 IP 地址和归属地信息
 * @returns {Promise<{ip: string, region: string, city: string}|{ip, region: *, city: (string|string|*)}>}
 */
export async function getIPLocation() {
  try {
    const res = await fetch('http://ip-api.com/json/?lang=zh-CN')
    const data = await res.json()
    if (data.status === 'success') {
      return {
        ip: data.query, // IP 地址
        country: data.country, // 国家
        region: data.regionName, // 省份
        city: data.city // 城市
      }
    } else {
      throw new Error('查询失败')
    }
  } catch (error) {
    console.error('获取IP归属失败:', error)
    return {
      ip: '',
      country: '',
      region: '',
      city: ''
    }
  }
}

/**
 * 将用户所在地代码进行解析
 * @param provinceCode  省份代码
 * @param cityCode      城市代码
 * @param districtCode  区号代码
 */
export function parseArea(provinceCode, cityCode, districtCode) {
  return {
    province: codeToText[provinceCode] || '',
    city: codeToText[cityCode] || '',
    district: codeToText[districtCode] || ''
  }
}

// 文字内容截断
export function truncateText(text, maxLength) {
  if (text.length > maxLength) {
    return text.slice(0, maxLength) + '...'
  }
  return text
}
