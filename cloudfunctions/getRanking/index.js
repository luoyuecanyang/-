const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async () => {
  const users = await db.collection('users').where({ role: 3 }).orderBy('integral', 'desc').get()
  const rankList = users.data.map((u, idx) => ({ rank: idx+1, name: u.name, integral: u.integral, account: u.account }))
  const maxScore = rankList.length ? rankList[0].integral : 0
  const minScore = rankList.length ? rankList[rankList.length-1].integral : 0
  return { code: 200, rankList, maxScore, minScore }
}