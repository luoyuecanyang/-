const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  const { account } = event
  const res = await db.collection('users').where({ account }).get()
  if (res.data.length === 0) return { code: 404 }
  return { code: 200, user: res.data[0] }
}