import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

interface TabObj {
  fileName: string
  tabHead: string[]
  keyList: string[]
  tabData: Record<string, any>[]
}

function workbook2blob(workbook: any) {
  const wopts: any = {
    bookType: 'xlsx',
    bookSST: false,
    type: 'binary',
  }
  const wbout = XLSX.write(workbook, wopts)
  
  function s2ab(s: any) {
    const buf = new ArrayBuffer(s.length)
    const view = new Uint8Array(buf)
    for (let i = 0; i !== s.length; ++i) view[i] = s.charCodeAt(i) & 0xff
    return buf
  }
  
  const buf = s2ab(wbout)
  const blob = new Blob([buf], {
    type: 'application/octet-stream',
  })
  return blob
}

export default async function downloadXlsx(tabObj: TabObj) {
  const aoaList: any = []
  aoaList[0] = tabObj.tabHead
  
  tabObj.tabData.forEach((tabItem, tabIndex) => {
    aoaList[tabIndex + 1] = []
    tabObj.keyList.forEach((keyItem, keyIndex) => {
      const val = tabItem[keyItem]
      if (typeof val === 'undefined' || val === '') {
        aoaList[tabIndex + 1][keyIndex] = '-'
      } else {
        aoaList[tabIndex + 1][keyIndex] = val + ''
      }
    })
  })
  
  const workSheet = XLSX.utils.aoa_to_sheet(aoaList)
  const workBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workBook, workSheet, '1')
  
  saveAs(
    new Blob([workbook2blob(workBook)], { type: 'application/octet-stream' }),
    tabObj.fileName + '.xlsx'
  )
}
