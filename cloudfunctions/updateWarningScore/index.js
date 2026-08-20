const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  const { value, account } = event
  if (!account) return { code: 400, msg: '缺少账号参数' }
  if (typeof value !== 'number' || value < 0 || value > 1000) {
    return { code: 400, msg: '分数值需为0-1000之间的数字' }
  }

  const userRes = await db.collection('users').where({ account }).get()
  if (userRes.data.length === 0) return { code: 404, msg: '用户不存在' }
  if (userRes.data[0].role !== 2) return { code: 403, msg: '无权限，仅支部书记可修改' }

  const doc = db.collection('config').doc('warningScore')
  try {
    await doc.update({ data: { value } })
  } catch (err) {
    if (err.errCode === -1) { // 文档不存在
      await db.collection('config').add({ data: { _id: 'warningScore', value } })
    } else {
      throw err
    }
  }
  return { code: 200, msg: '更新成功' }
}