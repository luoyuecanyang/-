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
  const utcTimestamp = Date.UTC(year, month - 1, day, hour, minute) - 8 * 60 * 60 * 1000
  return utcTimestamp
}

exports.main = async (event) => {
  const { userId, activityId } = event

  const actRes = await db.collection('activities').where({ id: activityId }).get()
  if (actRes.data.length === 0) return { code: 404, msg: '活动不存在' }
  const activity = actRes.data[0]

  const now = Date.now()
  const signStart = parseLocalTime(activity.signStartTime)
  const activityStart = parseLocalTime(activity.startTime)

  if (isNaN(signStart) || isNaN(activityStart)) {
    return { code: 500, msg: '时间格式错误' }
  }
  if (now < signStart) return { code: 400, msg: '报名未开始' }
  if (now >= activityStart) return { code: 400, msg: '活动已开始' }

  const existed = await db.collection('registrations').where({ userId, activityId }).get()
  if (existed.data.length > 0) return { code: 400, msg: '您已报名' }

  const currentRegs = await db.collection('registrations').where({ activityId }).count()
  if (currentRegs.total >= activity.maxUsers) return { code: 400, msg: '已满员' }

  // 添加报名记录
  await db.collection('registrations').add({
    data: {
      userId,
      activityId,
      regTime: new Date(),
      isCompleted: false
    }
  })

  await db.collection('activities').where({ id: activityId }).update({
    data: {
      signList: _.push([userId])
    }
  })

  // 注意：已删除报名时增加积分的代码

  return { code: 200, msg: '报名成功' }
}