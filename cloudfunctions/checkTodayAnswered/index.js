const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  const { userId, date } = event
  const res = await db.collection('daily_answers').where({ userId, date }).get()
  return { answered: res.data.length > 0 }
}