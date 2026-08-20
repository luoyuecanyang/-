const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  const { userId } = event
  const activities = await db.collection('activities').orderBy('id', 'desc').get()
  const myRegs = await db.collection('registrations').where({ userId }).get()
  const registeredIds = myRegs.data.map(r => r.activityId)
  const now = Date.now()
  const list = activities.data.map(act => {
    const signStart = new Date(act.signStartTime).getTime()
    const activityStart = new Date(act.startTime).getTime()
    let canSign = false
    let statusText = ''
    if (registeredIds.includes(act.id)) {
      statusText = '已参与'
    } else if (now < signStart) {
      statusText = '报名未开始'
    } else if (now >= activityStart) {
      statusText = '活动已结束'
    } else if (act.signList && act.signList.length >= act.maxUsers) {
      statusText = '已满员'
    } else {
      canSign = true
      statusText = '可报名'
    }
    return { ...act, canSign, statusText, registered: registeredIds.includes(act.id) }
  })
  return { code: 200, data: list }
}