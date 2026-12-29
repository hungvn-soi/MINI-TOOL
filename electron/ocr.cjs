const { app } = require('electron')
const { createWorker } = require('tesseract.js')

let workerPromise

function getWorker() {
  workerPromise ??= createWorker(['vie', 'eng'], 1, {
    cachePath: app.getPath('userData'),
  }).catch(err => {
    workerPromise = undefined
    throw err
  })
  return workerPromise
}

async function imageToText(image) {
  const { width, height } = image.getSize()
  // ảnh nhỏ mới phóng to, ảnh lớn mà x2 thì rất chậm
  const input = height < 200 && width < 1000
    ? image.resize({ width: width * 2, quality: 'best' })
    : image

  const worker = await getWorker()
  console.time('ocr')
  const { data } = await worker.recognize(input.toPNG())
  console.timeEnd('ocr')
  return data.text.trim()
}

module.exports = { imageToText, getWorker }