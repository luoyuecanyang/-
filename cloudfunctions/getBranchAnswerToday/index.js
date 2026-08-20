const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const { secretaryAccount } = event
  if (!secretaryAccount) {
    return { code: 400, msg: '缺少书记账号' }
  }

  // 获取书记信息
  const secretaryRes = await db.collection('users').where({ account: secretaryAccount }).get()
  if (secretaryRes.data.length === 0) {
    return { code: 404, msg: '用户不存在' }
  }
  const secretary = secretaryRes.data[0]
  if (secretary.role !== 2) {
    return { code: 403, msg: '无权限，仅支部书记可查看' }
  }
  const branch = secretary.branch
  if (!branch) {
    return { code: 400, msg: '您尚未分配支部，请联系管理员' }
  }

  // 获取当天日期 YYYY-MM-DD
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  const targetDate = `${year}-${month}-${day}`

  // 查询本支部所有党员（role=3）
  const members = await db.collection('users').where({
    branch: branch,
    role: 3
  }).get()

  if (members.data.length === 0) {
    return { code: 200, data: [] }
  }

  // 查询这些党员今日答题记录
  const memberAccounts = members.data.map(m => m.account)
  const answers = await db.collection('daily_answers').where({
    userId: _.in(memberAccounts),
    date: targetDate
  }).get()

  const answerMap = {}
  answers.data.forEach(a => {
    answerMap[a.userId] = a
  })

  const result = members.data.map(m => ({
    account: m.account,
    name: m.name,
    hasAnswered: !!answerMap[m.account],
    score: answerMap[m.account] ? answerMap[m.account].getScore : 0,
    rightNum: answerMap[m.account] ? answerMap[m.account].rightNum : 0
  }))

  return { code: 200, data: result, targetDate }
}