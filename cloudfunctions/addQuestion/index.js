const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  const { title, options, answer, score, operatorRole } = event
  if (operatorRole !== 1 && operatorRole !== 2) {
    return { code: 403, msg: '无权限' }
  }
  if (!title || !options || !Array.isArray(options) || options.length < 2) {
    return { code: 400, msg: '题目或选项不完整' }
  }
  // 获取最大 id
  const all = await db.collection('questions').get()
  let maxId = 0
  all.data.forEach(q => { if (q.id > maxId) maxId = q.id })
  const newId = maxId + 1
  await db.collection('questions').add({
    data: {
      id: newId,
      title,
      options,
      answer: parseInt(answer),
      score: parseInt(score) || 2
    }
  })
  return { code: 200, msg: '添加成功', id: newId }
}