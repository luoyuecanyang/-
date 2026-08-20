const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event) => {
  const { fileIDList } = event
  try {
    const result = await cloud.getTempFileURL({
      fileList: fileIDList,
    })
    return { fileList: result.fileList }
  } catch (err) {
    console.error(err)
    return { fileList: [] }
  }
}