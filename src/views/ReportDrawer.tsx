import React, { useState, useEffect, useRef } from 'react'
import { Drawer, Button } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import { saveAs } from 'file-saver'
import { renderAsync } from 'docx-preview'
import './ReportDrawer.scss'

interface ReportData {
  blobData: Blob | null
  fileName: string | null
}

interface ReportDrawerProps {
  dvColor: string[]
  isReport: boolean
  reportData: ReportData
  onClose: () => void
}

const ReportDrawer: React.FC<ReportDrawerProps> = ({ dvColor, isReport, reportData, onClose }) => {
  const [visible, setVisible] = useState(false)
  const docxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isReport) {
      setVisible(true)
      setTimeout(() => {
        previewReport()
      }, 0)
    } else {
      if (docxRef.current) {
        docxRef.current.innerHTML = ''
      }
    }
  }, [isReport, reportData])

  const handleClose = () => {
    setVisible(false)
    onClose()
  }

  const previewReport = () => {
    if (reportData.blobData && docxRef.current) {
      docxRef.current.innerHTML = ''
      renderAsync(reportData.blobData, docxRef.current, undefined, {
        className: 'docx',
        inWrapper: false,
        ignoreWidth: false,
        ignoreHeight: false,
      })
    }
  }

  const downloadReport = () => {
    if (window.confirm('确认生成并下载当地疫情报告？')) {
      if (reportData.blobData && reportData.fileName) {
        saveAs(reportData.blobData, reportData.fileName)
      }
    }
  }

  return (
    <div className="reportDrawer-div">
      <Drawer
        open={visible}
        onClose={handleClose}
        placement="right"
        width={870}
        styles={{
          body: { padding: 0, backgroundColor: 'rgba(0, 0, 0, 0.8)' },
        }}
      >
        <div
          className="docx-dv"
          style={{
            width: '100%',
            height: 'calc(100% - 70px)',
            display: 'flex',
            padding: 10,
          }}
        >
          <div
            ref={docxRef}
            id="docx-con"
            style={{
              width: 'calc(100% - 20px)',
              height: 'calc(100% - 20px)',
              overflow: 'auto',
              margin: 10,
              backgroundColor: '#fff',
            }}
          />
        </div>
        <div style={{ textAlign: 'center' }}>
          <Button
            className="btn"
            style={{
              marginTop: 20,
              borderRadius: 0,
              backgroundColor: dvColor[0],
              borderColor: dvColor[0],
              color: '#fff',
            }}
            onClick={downloadReport}
            icon={<DownloadOutlined />}
          >
            下载报告
          </Button>
        </div>
      </Drawer>
    </div>
  )
}

export default ReportDrawer
