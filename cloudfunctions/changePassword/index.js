const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  const { account, oldPwd, newPwd } = event
  const user = await db.collection('users').where({ account, pwd: oldPwd }).get()
  if (user.data.length === 0) return { code: 401, msg: '原密码错误' }
  await db.collection('users').where({ account }).update({ data: { pwd: newPwd } })
  return { code: 200, msg: '修改成功' }
}