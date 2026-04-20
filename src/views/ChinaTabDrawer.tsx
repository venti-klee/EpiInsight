import React, { useState, useEffect } from 'react'
import { Drawer, Table, Input, Button } from 'antd'
import { CloseOutlined } from '@ant-design/icons'
import './ChinaTabDrawer.scss'
import xlsxImg from '@/assets/img/xlsx.png'
import downloadXlsx from '@/utils/xlsxUtils'
import RiskDetails from '@/components/RiskDetails'

interface CityData {
  name: string
  conNum: number
  econNum: number
  deathNum: number
  cureNum: number
  conadd: number
  zerodays: number
  asymNum?: number
}

interface HighMiddleData {
  province: string
  province_total: number
  province_high_num: number
  province_middle_num: number
  list: any[]
}

interface ProvinceData {
  name: string
  value: number
  econNum: number
  deathNum: number
  cureNum: number
  conadd: number
  jwsrNum: number
  asymNum?: number
  city: CityData[]
  isHM?: boolean
  highAndMiddle?: HighMiddleData
}

interface AllData {
  list: ProvinceData[]
  highAndMiddle: HighMiddleData[]
}

interface ChinaTabDrawerProps {
  dvColor: string[]
  allData: AllData
  isChina: boolean
  list: ProvinceData[]
  onClose: () => void
}

const ChinaTabDrawer: React.FC<ChinaTabDrawerProps> = ({ dvColor, allData, isChina, list, onClose }) => {
  const [visible, setVisible] = useState(false)
  const [tabData, setTabData] = useState<ProvinceData[]>([])
  const [nameValue, setNameValue] = useState('')
  const [isRiskDetails, setIsRiskDetails] = useState(false)
  const [currentDetails, setCurrentDetails] = useState<HighMiddleData>({} as HighMiddleData)

  useEffect(() => {
    if (isChina) {
      setVisible(true)
      processList()
    }
  }, [isChina, list, allData])

  const processList = () => {
    const temp = list.map((l) => ({
      ...l,
      value: Number(l.value),
      econNum: Number(l.econNum),
      deathNum: Number(l.deathNum),
      cureNum: Number(l.cureNum),
      jwsrNum: Number(l.jwsrNum),
      asymNum: l.asymNum ? Number(l.asymNum) : 0,
      conadd: isNaN(Number(l.conadd)) ? 0 : Number(l.conadd),
      city: l.city.map((c) => ({
        ...c,
        conNum: Number(c.conNum),
        econNum: Number(c.econNum),
        deathNum: Number(c.deathNum),
        cureNum: Number(c.cureNum),
        asymNum: c.asymNum ? Number(c.asymNum) : 0,
        conadd: isNaN(Number(c.conadd)) ? 0 : Number(c.conadd),
        zerodays: Number(c.zerodays),
      })),
    }))

    temp.forEach((t) => {
      allData.highAndMiddle?.forEach((h) => {
        if (h.province && t.name.includes(h.province.slice(0, 2))) {
          t.isHM = true
          t.highAndMiddle = h
        }
      })
    })

    setTabData(temp)
  }

  const handleClose = () => {
    setVisible(false)
    onClose()
  }

  const enterSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const matchStr = nameValue
      if (matchStr === '') {
        processList()
        return
      }
      const filtered = tabData.filter((s) => s.name.includes(matchStr))
      setTabData(filtered)
    }
  }

  const clickXlsxBtn = (type: string, name: string, data: any) => {
    let tabObj = {}
    if (type === 'province') {
      tabObj = {
        fileName: '国内疫情数据',
        tabHead: ['省份', '累计数', '现存确诊', '死亡数', '治愈数', '较昨日新增数', '境外输入'],
        keyList: ['name', 'value', 'econNum', 'deathNum', 'cureNum', 'conadd', 'jwsrNum'],
        tabData: tabData,
      }
    }
    if (type === 'city') {
      tabObj = {
        fileName: name + '疫情数据',
        tabHead: ['市/区', '累计数', '现存确诊', '死亡数', '治愈数', '较昨日新增数', '0增天数'],
        keyList: ['name', 'conNum', 'econNum', 'deathNum', 'cureNum', 'conadd', 'zerodays'],
        tabData: data,
      }
    }
    if (window.confirm('确认下载疫情表格？')) {
      downloadXlsx(tabObj as any)
    }
  }

  const clickMore = (moreData: HighMiddleData) => {
    setIsRiskDetails(true)
    setCurrentDetails(moreData)
  }

  const expandedRowRender = (record: ProvinceData) => (
    <div className="tab-head-div" style={{ width: '100%', backgroundColor: '#333333', textAlign: 'center' }}>
      <Button
        className="btn"
        style={{
          margin: 10,
          marginBottom: 0,
          border: 'none',
          color: '#fff',
          padding: '0 10px',
          borderRadius: 0,
          backgroundColor: dvColor[0],
        }}
        onClick={() => clickXlsxBtn('city', record.name, record.city)}
      >
        <img src={xlsxImg} alt="xlsx" style={{ height: 20, marginRight: 10 }} />
        {record.name}数据下载
      </Button>
      <Table
        dataSource={record.city}
        columns={cityColumns}
        pagination={false}
        scroll={{ y: '55vh' }}
        rowKey="name"
      />
    </div>
  )

  const cityColumns = [
    { title: '序号', key: 'index', render: (_: any, __: any, index: number) => index + 1, width: 100 },
    { title: '市/区', dataIndex: 'name', key: 'name' },
    { title: '累计数', dataIndex: 'conNum', key: 'conNum', sorter: (a: CityData, b: CityData) => a.conNum - b.conNum },
    { title: '现存确诊', dataIndex: 'econNum', key: 'econNum', sorter: (a: CityData, b: CityData) => a.econNum - b.econNum },
    { title: '死亡数', dataIndex: 'deathNum', key: 'deathNum', sorter: (a: CityData, b: CityData) => a.deathNum - b.deathNum },
    { title: '治愈数', dataIndex: 'cureNum', key: 'cureNum', sorter: (a: CityData, b: CityData) => a.cureNum - b.cureNum },
    { title: '较昨日新增数', dataIndex: 'conadd', key: 'conadd', sorter: (a: CityData, b: CityData) => a.conadd - b.conadd },
    { title: '0增天数', dataIndex: 'zerodays', key: 'zerodays', sorter: (a: CityData, b: CityData) => a.zerodays - b.zerodays },
  ]

  const columns = [
    { title: '序号', key: 'index', render: (_: any, __: any, index: number) => index + 1, width: 100 },
    { title: '省份', dataIndex: 'name', key: 'name' },
    {
      title: '累计数',
      dataIndex: 'value',
      key: 'value',
      sorter: (a: ProvinceData, b: ProvinceData) => a.value - b.value,
    },
    {
      title: '现存确诊',
      dataIndex: 'econNum',
      key: 'econNum',
      sorter: (a: ProvinceData, b: ProvinceData) => a.econNum - b.econNum,
    },
    {
      title: '死亡数',
      dataIndex: 'deathNum',
      key: 'deathNum',
      sorter: (a: ProvinceData, b: ProvinceData) => a.deathNum - b.deathNum,
    },
    {
      title: '治愈数',
      dataIndex: 'cureNum',
      key: 'cureNum',
      sorter: (a: ProvinceData, b: ProvinceData) => a.cureNum - b.cureNum,
    },
    {
      title: '较昨日新增数',
      dataIndex: 'conadd',
      key: 'conadd',
      sorter: (a: ProvinceData, b: ProvinceData) => a.conadd - b.conadd,
    },
    {
      title: '境外输入',
      dataIndex: 'jwsrNum',
      key: 'jwsrNum',
      sorter: (a: ProvinceData, b: ProvinceData) => a.jwsrNum - b.jwsrNum,
    },
    {
      title: '风险地',
      key: 'risk',
      render: (_: any, record: ProvinceData) => {
        if (record.isHM && record.highAndMiddle) {
          return (
            <span style={{ color: '#ff7272', display: 'flex', justifyContent: 'space-between' }}>
              {record.highAndMiddle.province_total}个
              <Button
                style={{
                  color: '#fff',
                  padding: '0 20px',
                  margin: '0 20px 0 0',
                  borderRadius: 0,
                  backgroundColor: dvColor[0],
                }}
                onClick={() => clickMore(record.highAndMiddle!)}
              >
                详情
              </Button>
            </span>
          )
        }
        return <span style={{ color: '#83deff' }}>0个或未公布</span>
      },
    },
  ]

  return (
    <div className="chinaTab-drawer">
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
                placeholder="输入省名回车检索"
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
              onClick={() => clickXlsxBtn('province', '', '')}
            >
              <img src={xlsxImg} alt="xlsx" style={{ height: 20, marginRight: 10 }} />
              国内数据下载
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
          className="my-tab"
          dataSource={tabData}
          columns={columns}
          expandable={{ expandedRowRender }}
          pagination={false}
          scroll={{ y: 'calc(100vh - 100px)' }}
          rowKey="name"
        />
      </Drawer>
      <RiskDetails
        dvColor={dvColor}
        isRiskDetails={isRiskDetails}
        currentDetails={currentDetails}
        onClose={() => setIsRiskDetails(false)}
      />
    </div>
  )
}

export default ChinaTabDrawer
