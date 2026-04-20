import React, { useState, useEffect } from 'react'
import { Drawer, Table, Tag, Button, Tooltip } from 'antd'
import './RiskDetails.scss'
import xlsxImg from '@/assets/img/xlsx.png'
import downloadXlsx from '@/utils/xlsxUtils'

interface RiskArea {
  city: string
  high_num: number
  middle_num: number
  city_total: number
  high_areas: string[]
  middle_areas: string[]
}

interface RiskDetailsProps {
  dvColor: string[]
  isRiskDetails: boolean
  currentDetails: {
    province?: string
    province_total?: number
    province_high_num?: number
    province_middle_num?: number
    list?: RiskArea[]
  }
  onClose: () => void
}

const RiskDetails: React.FC<RiskDetailsProps> = ({ dvColor, isRiskDetails, currentDetails, onClose }) => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (isRiskDetails) {
      setVisible(true)
    }
  }, [isRiskDetails])

  const handleClose = () => {
    setVisible(false)
    onClose()
  }

  const clickXlsxBtn = () => {
    const tabObj = {
      fileName: (currentDetails.province || '风险地') + '风险地数据',
      tabHead: ['城市', '高风险数', '中风险数', '总数', '高风险地', '中风险地'],
      keyList: ['city', 'high_num', 'middle_num', 'city_total', 'high_areas', 'middle_areas'],
      tabData: currentDetails.list || [],
    }
    if (window.confirm('确认下载' + (currentDetails.province || '风险地') + '风险地数据？')) {
      downloadXlsx(tabObj)
    }
  }

  const expandedRowRender = (record: RiskArea) => (
    <div className="places-div">
      <div className="h-p">
        <p>高风险地区</p>
        {record.high_areas &&
          record.high_areas.map((item, index) => (
            <Tooltip key={index} title={item} placement="topLeft">
              <Tag color="error" className="tag-tex">
                {item}
              </Tag>
            </Tooltip>
          ))}
      </div>
      <div className="m-p">
        <p>中风险地区</p>
        {record.middle_areas &&
          record.middle_areas.map((item, index) => (
            <Tooltip key={index} title={item} placement="topLeft">
              <Tag color="warning" className="tag-tex">
                {item}
              </Tag>
            </Tooltip>
          ))}
      </div>
    </div>
  )

  const columns = [
    { title: '序号', key: 'index', render: (_: any, __: any, index: number) => index + 1, width: 80 },
    { title: '城市', dataIndex: 'city', key: 'city' },
    {
      title: '高风险',
      dataIndex: 'high_num',
      key: 'high_num',
      sorter: (a: RiskArea, b: RiskArea) => a.high_num - b.high_num,
      style: { color: '#f00' },
    },
    {
      title: '中风险',
      dataIndex: 'middle_num',
      key: 'middle_num',
      sorter: (a: RiskArea, b: RiskArea) => a.middle_num - b.middle_num,
    },
    {
      title: '总数',
      dataIndex: 'city_total',
      key: 'city_total',
      sorter: (a: RiskArea, b: RiskArea) => a.city_total - b.city_total,
    },
  ]

  return (
    <div className="RiskDetails-div">
      <Drawer
        open={visible}
        onClose={handleClose}
        placement="right"
        width="40%"
        styles={{
          body: { padding: 0, backgroundColor: '#545454' },
        }}
      >
        <div
          className="province-name"
          style={{
            height: 'auto',
            width: 'auto',
            textAlign: 'center',
            fontSize: 30,
            fontWeight: 900,
            margin: '0 0 20px 0',
            color: '#fff',
          }}
        >
          {currentDetails.province}({currentDetails.province_total}个)
        </div>
        <div
          className="tit-num"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 20,
            fontWeight: 900,
            margin: '10px 16px',
          }}
        >
          <div className="h-ap" style={{ color: '#ff6a6a' }}>
            高风险地区{currentDetails.province_high_num}个
          </div>
          <div className="m-ap" style={{ color: '#ffd889' }}>
            中风险地区{currentDetails.province_middle_num}个
          </div>
          <Button
            className="btn"
            style={{
              margin: 'auto 0',
              border: 'none',
              color: '#fff',
              padding: '0 10px',
              borderRadius: 0,
              backgroundColor: dvColor[0],
            }}
            onClick={clickXlsxBtn}
          >
            <img src={xlsxImg} alt="xlsx" style={{ height: 20, marginRight: 10 }} />
            {currentDetails.province}风险地下载
          </Button>
        </div>
        <Table
          className="city-tab"
          dataSource={currentDetails.list || []}
          columns={columns}
          expandable={{ expandedRowRender }}
          pagination={false}
          scroll={{ y: 'calc(100vh - 200px)' }}
          rowKey="city"
        />
      </Drawer>
    </div>
  )
}

export default RiskDetails
