const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  console.log('接收到参数：', JSON.stringify(event))
  const { title, content,location, signStartTime, startTime, endTime, maxUsers, integral, publisherId } = event
  const newAct = {
    id: Date.now(),
    title, content, location, signStartTime, startTime, endTime,
    maxUsers: Number(maxUsers), integral: Number(integral),
    signList: [], publisherId
  }
  await db.collection('activities').add({ data: newAct })
  return { code: 200, msg: '发布成功' }
}