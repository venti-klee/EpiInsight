import React, { useState, useEffect } from 'react'
import { Drawer, Table, Input, Button } from 'antd'
import { CloseOutlined } from '@ant-design/icons'
import './SphereTabDrawer.scss'
import xlsxImg from '@/assets/img/xlsx.png'
import downloadXlsx from '@/utils/xlsxUtils'

interface CountryData {
  name: string
  value: number
  deathNum: number
  cureNum: number
  citycode?: string
  position?: number[]
}

interface SphereTabDrawerProps {
  dvColor: string[]
  isSphere: boolean
  sphereData: CountryData[]
  onClose: () => void
}

const SphereTabDrawer: React.FC<SphereTabDrawerProps> = ({ dvColor, isSphere, sphereData, onClose }) => {
  const [visible, setVisible] = useState(false)
  const [tabData, setTabData] = useState<CountryData[]>([])
  const [nameValue, setNameValue] = useState('')

  useEffect(() => {
    if (isSphere) {
      setVisible(true)
      setTabData(sphereData)
    }
  }, [isSphere, sphereData])

  const handleClose = () => {
    setVisible(false)
    onClose()
  }

  const enterSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const matchStr = nameValue
      if (matchStr === '') {
        setTabData(sphereData)
        return
      }
      const filtered = sphereData.filter((s) => s.name.includes(matchStr))
      setTabData(filtered)
    }
  }

  const clickXlsxBtn = () => {
    const tabObj = {
      fileName: '各国疫情数据',
      tabHead: ['国家', '累计数', '死亡数', '治愈数', '地区代码', '坐标'],
      keyList: ['name', 'value', 'deathNum', 'cureNum', 'citycode', 'position'],
      tabData: tabData,
    }
    if (window.confirm('确认下载全球疫情数据？')) {
      downloadXlsx(tabObj)
    }
  }

  const columns = [
    { title: '序号', key: 'index', render: (_: any, __: any, index: number) => index + 1, width: 100 },
    { title: '国家', dataIndex: 'name', key: 'name' },
    { title: '累计数', dataIndex: 'value', key: 'value', sorter: (a: CountryData, b: CountryData) => a.value - b.value },
    { title: '死亡数', dataIndex: 'deathNum', key: 'deathNum', sorter: (a: CountryData, b: CountryData) => a.deathNum - b.deathNum },
    { title: '治愈数', dataIndex: 'cureNum', key: 'cureNum', sorter: (a: CountryData, b: CountryData) => a.cureNum - b.cureNum },
    { title: '地区代码', dataIndex: 'citycode', key: 'citycode' },
    {
      title: '坐标',
      key: 'position',
      render: (_: any, record: CountryData) => (record.position ? record.position : '-'),
    },
  ]

  return (
    <div className="sphereTab-drawer">
      <Drawer
        open={visible}
        onClose={handleClose}
        placement="top"
        height="100%"
        closable={false}
        styles={{
          body: { padding: 0, backgroundColor: 'rgba(0, 0, 0, 0)' },
        }}
      >
        <div
          className="my-header"
          style={{
            color: '#fff',
            padding: '0 10px',
            height: 50,
            display: 'flex',
            justifyContent: 'space-between',
            backgroundColor: '#000',
          }}
        >
          <div className="top-left" style={{ display: 'flex' }}>
            <div className="name-Inp" style={{ margin: 'auto 20px', marginLeft: 20, width: 200 }}>
              <Input
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                onKeyUp={enterSearch}
                size="small"
                placeholder="输入国家回车检索"
              />
            </div>
            <Button
              className="btn"
              style={{
                margin: 'auto',
                border: 'none',
                color: '#fff',
                padding: '0 10px',
                borderRadius: 0,
                backgroundColor: dvColor[0],
              }}
              onClick={clickXlsxBtn}
            >
              <img src={xlsxImg} alt="xlsx" style={{ height: 20, marginRight: 10 }} />
              全球数据下载
            </Button>
          </div>
          <CloseOutlined
            className="close-icon"
            style={{
              margin: 'auto 0',
              fontSize: 40,
              color: dvColor[0],
              cursor: 'pointer',
              transition: 'all 0.3s linear',
            }}
            onClick={handleClose}
          />
        </div>
        <Table
          dataSource={tabData}
          columns={columns}
          pagination={false}
          scroll={{ y: 'calc(100vh - 100px)' }}
          rowKey="name"
        />
      </Drawer>
    </div>
  )
}

export default SphereTabDrawer
