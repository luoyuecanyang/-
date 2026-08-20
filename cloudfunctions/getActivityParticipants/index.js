const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  let { activityId } = event
  if (!activityId) {
    return { code: 400, msg: '缺少活动ID' }
  }
  // 将 activityId 转换为数字类型（因为数据库中存储的是数字）
  activityId = Number(activityId)
  if (isNaN(activityId)) {
    return { code: 400, msg: '活动ID无效' }
  }

  // 查询报名记录
  const regs = await db.collection('registrations').where({ activityId }).get()
  if (regs.data.length === 0) {
    return { code: 200, data: [] }
  }

  // 获取所有报名用户的账号
  const userIds = regs.data.map(r => r.userId)
  // 查询用户信息
  const users = await db.collection('users').where({
    account: _.in(userIds)
  }).get()

  // 组装数据
  const participantList = users.data.map(u => ({
    account: u.account,
    name: u.name,
    phone: u.phone || '未填写',
    branch: u.branch || '未分配'
  }))

  return { code: 200, data: participantList }
}