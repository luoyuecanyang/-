const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  const { account, pwd } = event
  const res = await db.collection('users').where({ account, pwd }).get()
  if (res.data.length === 0) return { code: 401, msg: '账号或密码错误' }
  return { code: 200, user: res.data[0] }
}