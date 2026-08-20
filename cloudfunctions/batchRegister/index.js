const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  const { users } = event
  let successCount = 0
  for (let u of users) {
    try {
      await db.collection('users').add({ data: u })
      successCount++
    } catch(e) {}
  }
  return { code: 200, successCount }
}