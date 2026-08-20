const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()
const _ = db.command

function parseLocalTime(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return NaN
  const [datePart, timePart] = dateStr.split(' ')
  if (!datePart || !timePart) return NaN
  const [year, month, day] = datePart.split('-').map(Number)
  const [hour, minute] = timePart.split(':').map(Number)
  return Date.UTC(year, month - 1, day, hour, minute) - 8 * 60 * 60 * 1000
}

exports.main = async () => {
  const now = Date.now()
  let totalSettled = 0

  // 获取所有活动（不过滤任何结算标记）
  const activities = await db.collection('activities').get()

  for (const act of activities.data) {
    const endTime = parseLocalTime(act.endTime)
    if (isNaN(endTime) || now < endTime) continue

    // 查询该活动下未结算的报名记录
    const registrations = await db.collection('registrations')
      .where({
        activityId: act.id,
        isCompleted: false
      })
      .get()

    if (registrations.data.length === 0) continue

    // 批量增加积分并标记为已结算
    for (const reg of registrations.data) {
      await db.collection('users').where({ account: reg.userId }).update({
        data: { integral: _.inc(act.integral) }
      })
      await db.collection('registrations').doc(reg._id).update({
        data: { isCompleted: true }
      })
      totalSettled++
    }
  }

  return { code: 200, msg: `结算完成，共处理 ${totalSettled} 条报名记录` }
}