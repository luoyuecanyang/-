const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async () => {
  const today = new Date().toISOString().slice(0,10)
  await db.collection('daily_answers').where({ date: today }).remove()
  return { code: 200, msg: '已重置今日所有答题记录' }
}