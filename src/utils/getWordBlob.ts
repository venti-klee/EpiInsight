import docxtemplater from 'docxtemplater'
import PizZip from 'pizzip'
import JSZipUtils from 'jszip-utils'

export function getWordBlob(tempDocxPath: string, wordData: any) {
  return new Promise((resolve, reject) => {
    JSZipUtils.getBinaryContent(tempDocxPath, (error: any, content: any) => {
      if (error) {
        reject(error)
        return
      }
      const zip = new PizZip(content)
      const doc = new docxtemplater()
      doc.loadZip(zip)
      doc.setData(wordData)
      doc.render()
      
      const out = doc.getZip().generate({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      })
      resolve(out)
    })
  })
}
