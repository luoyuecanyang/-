const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async () => {
  const users = await db.collection('users').get()
  return { code: 200, data: users.data }
}