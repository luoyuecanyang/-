const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const { userId, answers, questionList } = event
  const today = new Date().toISOString().slice(0,10)
  const existed = await db.collection('daily_answers').where({ userId, date: today }).get()
  if (existed.data.length > 0) return { code: 400, msg: '今日已答题' }
  let rightNum = 0, getScore = 0
  for (let i=0; i<questionList.length; i++) {
    if (answers[i] === questionList[i].answer) {
      rightNum++
      getScore += questionList[i].score || 2
    }
  }
  await db.collection('daily_answers').add({ data: { userId, date: today, answers, rightNum, getScore } })
  await db.collection('users').where({ account: userId }).update({ data: { integral: _.inc(getScore) } })
  return { code: 200, rightNum, getScore }
}