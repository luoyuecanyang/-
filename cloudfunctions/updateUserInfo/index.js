const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  const { account, name, phone } = event
  await db.collection('users').where({ account }).update({ data: { name, phone } })
  return { code: 200, msg: '更新成功' }
}