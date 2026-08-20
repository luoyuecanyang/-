const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async () => {
  const questions = await db.collection('questions').get()
  let temp = questions.data
  let result = []
  for (let i = 0; i < 10 && temp.length; i++) {
    let idx = Math.floor(Math.random() * temp.length)
    result.push(temp[idx])
    temp.splice(idx, 1)
  }
  return { code: 200, data: result }
}