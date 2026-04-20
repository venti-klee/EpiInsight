import React, { useState, useEffect, useRef } from 'react'
import { Drawer, Table, Button } from 'antd'
import { CloseOutlined, BarChartOutlined, UnorderedListOutlined } from '@ant-design/icons'
import * as echarts from 'echarts'
import AddNumber from '@/components/AddNumber'
import { autoToolTip } from '@/utils/echartsAutoTooltip'
import './ProvinceEchartDrawer.scss'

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

interface HistoryListItem {
  ymd: string
  conNum: number
  econNum: number
  deathNum: number
  cureNum: number
  conadd: number
}

interface AddDaily {
  econadd?: number
  cureadd?: number
  conadd?: number
  conadd_n?: number
}

interface ProvinceData {
  province?: string
  contotal?: number
  econNum?: number
  curetotal?: number
  deathtotal?: number
  locIncrNum?: number
  asymptomtotal?: number
  adddaily?: AddDaily
  city?: CityData[]
  historylist?: HistoryListItem[]
}

interface ProvinceEchartDrawerProps {
  dvColor: string[]
  isProvinceEchartDrawer: boolean
  currentProvinceData: ProvinceData
  onClose: () => void
}

const ProvinceEchartDrawer: React.FC<ProvinceEchartDrawerProps> = ({
  dvColor,
  isProvinceEchartDrawer,
  currentProvinceData,
  onClose,
}) => {
  const [visible, setVisible] = useState(false)
  const [isProHisEchart, setIsProHisEchart] = useState(true)
  const [provinceBaseData, setProvinceBaseData] = useState<any>({})
  const [provinceData, setProvinceData] = useState<CityData[]>([])

  const rightEchartRef = useRef<HTMLDivElement>(null)
  const historyEchartRef = useRef<HTMLDivElement>(null)
  const chartsRef = useRef<{ proHisEchart?: echarts.ECharts; historyEchart?: echarts.ECharts }>({})

  useEffect(() => {
    if (isProvinceEchartDrawer) {
      setVisible(true)
      processData()
      setTimeout(() => {
        initEchart()
      }, 100)
      window.addEventListener('resize', initEchart)
    } else {
      setProvinceBaseData({
        contotal: 0,
        econNum: 0,
        curetotal: 0,
        deathtotal: 0,
      })
    }
    return () => {
      window.removeEventListener('resize', initEchart)
      if (chartsRef.current.proHisEchart) chartsRef.current.proHisEchart.dispose()
      if (chartsRef.current.historyEchart) chartsRef.current.historyEchart.dispose()
    }
  }, [isProvinceEchartDrawer])

  const handleClose = () => {
    setVisible(false)
    onClose()
  }

  const processData = () => {
    const data = currentProvinceData
    setProvinceBaseData({
      province: data.province,
      contotal: Number(data.contotal),
      econNum: Number(data.econNum),
      curetotal: Number(data.curetotal),
      deathtotal: Number(data.deathtotal),
      locIncrNum: Number(data.locIncrNum),
      asymptomtotal: Number(data.asymptomtotal),
      econadd: data.adddaily?.econadd,
      cureadd: data.adddaily?.cureadd,
      conadd: data.adddaily?.conadd,
      conadd_n: data.adddaily?.conadd_n,
    })

    if (data.city) {
      const processed = data.city.map((c) => ({
        ...c,
        conNum: Number(c.conNum),
        econNum: Number(c.econNum),
        deathNum: Number(c.deathNum),
        cureNum: Number(c.cureNum),
        conadd: isNaN(Number(c.conadd)) ? 0 : Number(c.conadd),
      }))
      setProvinceData(processed)
    }
  }

  const clickEchartBtn = () => {
    setIsProHisEchart(true)
    proHisEchartFun()
  }

  const initEchart = () => {
    setIsProHisEchart(true)
    proHisEchartFun()
    historyEchartFun()
  }

  const proHisEchartFun = () => {
    if (!rightEchartRef.current || !provinceData.length) return

    const echartData: any = {
      cityName: [],
      conNum: [],
      econNum: [],
      deathNum: [],
      cureNum: [],
      conadd: [],
    }

    provinceData.forEach((p) => {
      echartData.cityName.push(p.name)
      echartData.conNum.push(p.conNum)
      echartData.econNum.push(p.econNum)
      echartData.deathNum.push(p.deathNum)
      echartData.cureNum.push(p.cureNum)
      echartData.conadd.push(p.conadd)
    })

    if (chartsRef.current.proHisEchart) chartsRef.current.proHisEchart.dispose()
    chartsRef.current.proHisEchart = echarts.init(rightEchartRef.current)

    const option: echarts.EChartsOption = {
      title: {
        text: provinceBaseData.province + '各地数据',
        left: 'center',
        top: '5%',
        textStyle: {
          color: '#fff',
        },
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      dataZoom: [
        {
          type: 'inside',
        },
        {
          show: true,
          yAxisIndex: 0,
          filterMode: 'empty',
          width: 25,
          height: '70%',
          showDataShadow: false,
          left: '3%',
          top: 'center',
        },
      ],
      legend: {
        icon: 'rect',
        data: ['累计数', '治愈数', '确诊数', '较昨日新增', '死亡数'],
        orient: 'vertical',
        top: '15%',
        right: '2%',
        textStyle: {
          color: '#fff',
        },
      },
      grid: {
        left: '3%',
        right: '15%',
        bottom: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: echartData.cityName,
        axisLabel: {
          interval: 0,
          rotate: 50,
          color: '#fff',
        },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#fff',
        },
      },
      series: [
        {
          name: '累计数',
          type: 'bar',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          emphasis: {
            focus: 'series',
          },
          itemStyle: {
            color: '#f59158',
          },
          data: echartData.conNum,
        },
        {
          name: '治愈数',
          type: 'bar',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          emphasis: {
            focus: 'series',
          },
          itemStyle: {
            color: '#48c56b',
          },
          data: echartData.cureNum,
        },
        {
          name: '确诊数',
          type: 'bar',
          stack: 'total',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          emphasis: {
            focus: 'series',
          },
          itemStyle: {
            color: '#ffd889',
          },
          data: echartData.econNum,
        },
        {
          name: '较昨日新增',
          type: 'bar',
          stack: 'total',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          emphasis: {
            focus: 'series',
          },
          itemStyle: {
            color: '#9574fb',
          },
          data: echartData.conadd,
        },
        {
          name: '死亡数',
          type: 'bar',
          stack: 'total',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          emphasis: {
            focus: 'series',
          },
          itemStyle: {
            color: '#ff6a6a',
          },
          data: echartData.deathNum,
        },
      ],
    }

    chartsRef.current.proHisEchart.setOption(option)

    autoToolTip(chartsRef.current.proHisEchart, option, {
      interval: 1000,
      loopSeries: true,
      seriesIndex: 0,
    })
  }

  const historyEchartFun = () => {
    if (!historyEchartRef.current || !currentProvinceData.historylist) return

    const histData = JSON.parse(JSON.stringify(currentProvinceData.historylist))
    histData.reverse()

    if (chartsRef.current.historyEchart) chartsRef.current.historyEchart.dispose()
    chartsRef.current.historyEchart = echarts.init(historyEchartRef.current)

    const echartData: any = {
      time: [],
      conNum: [],
      econNum: [],
      deathNum: [],
      cureNum: [],
      conadd: [],
    }

    histData.forEach((h: any) => {
      echartData.time.push(h.ymd)
      echartData.conNum.push(h.conNum)
      echartData.econNum.push(h.econNum)
      echartData.deathNum.push(h.deathNum)
      echartData.cureNum.push(h.cureNum)
      echartData.conadd.push(h.conadd)
    })

    const option: echarts.EChartsOption = {
      title: {
        text: provinceBaseData.province + '历史数据',
        left: 'center',
        top: '5%',
        textStyle: {
          color: '#fff',
        },
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985',
          },
        },
      },
      legend: {
        icon: 'rect',
        data: ['累计数', '确诊数', '较昨日新增', '治愈数', '死亡数'],
        orient: 'vertical',
        top: '15%',
        right: '2%',
        textStyle: {
          color: '#fff',
        },
      },
      grid: {
        left: '8%',
      },
      xAxis: [
        {
          type: 'category',
          boundaryGap: false,
          axisLabel: {
            color: '#fff',
          },
          data: echartData.time,
        },
      ],
      yAxis: [
        {
          type: 'value',
          axisLabel: {
            color: '#fff',
          },
        },
      ],
      dataZoom: [
        {
          startValue: '',
        },
        {
          type: 'inside',
        },
      ],
      series: [
        {
          name: '累计数',
          type: 'line',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          stack: 'Total',
          smooth: true,
          lineStyle: {
            width: 1,
          },
          showSymbol: false,
          areaStyle: {
            opacity: 0.8,
            color: new echarts.graphic.LinearGradient(1, 0, 1, 1, [
              { offset: 0, color: '#f59158' },
              { offset: 1, color: '#ffffff' },
            ]),
          },
          emphasis: {
            focus: 'series',
          },
          itemStyle: {
            color: '#f59158',
          },
          data: echartData.conNum,
        },
        {
          name: '确诊数',
          type: 'line',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          stack: 'Total',
          smooth: true,
          lineStyle: {
            width: 1,
          },
          showSymbol: false,
          areaStyle: {
            opacity: 0.8,
            color: new echarts.graphic.LinearGradient(1, 0, 1, 1, [
              { offset: 0, color: '#ffd889' },
              { offset: 1, color: '#ffffff' },
            ]),
          },
          itemStyle: {
            color: '#ffd889',
          },
          emphasis: {
            focus: 'series',
          },
          data: echartData.econNum,
        },
        {
          name: '较昨日新增',
          type: 'line',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          stack: 'Total',
          smooth: true,
          lineStyle: {
            width: 1,
          },
          showSymbol: false,
          label: {
            show: true,
            position: 'top',
          },
          areaStyle: {
            opacity: 0.8,
            color: new echarts.graphic.LinearGradient(1, 0, 1, 1, [
              { offset: 0, color: '#9574fb' },
              { offset: 1, color: '#ffffff' },
            ]),
          },
          itemStyle: {
            color: '#794ebd',
          },
          emphasis: {
            focus: 'series',
          },
          data: echartData.conadd,
        },
        {
          name: '治愈数',
          type: 'line',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          stack: 'Total',
          smooth: true,
          lineStyle: {
            width: 1,
          },
          showSymbol: false,
          areaStyle: {
            opacity: 0.8,
            color: new echarts.graphic.LinearGradient(1, 0, 1, 1, [
              { offset: 0, color: '#48c56b' },
              { offset: 1, color: '#ffffff' },
            ]),
          },
          itemStyle: {
            color: '#48c56b',
          },
          emphasis: {
            focus: 'series',
          },
          data: echartData.cureNum,
        },
        {
          name: '死亡数',
          type: 'line',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          stack: 'Total',
          smooth: true,
          lineStyle: {
            width: 1,
          },
          showSymbol: false,
          areaStyle: {
            opacity: 0.8,
            color: new echarts.graphic.LinearGradient(1, 0, 1, 1, [
              { offset: 0, color: '#ff6a6a' },
              { offset: 1, color: '#ffffff' },
            ]),
          },
          itemStyle: {
            color: '#ff6a6a',
          },
          emphasis: {
            focus: 'series',
          },
          data: echartData.deathNum,
        },
      ],
    }

    chartsRef.current.historyEchart.setOption(option)
  }

  const columns = [
    { title: '序号', key: 'index', render: (_: any, __: any, index: number) => index + 1, width: 100 },
    { title: '市/区', dataIndex: 'name', key: 'name' },
    { title: '累计数', dataIndex: 'conNum', key: 'conNum', sorter: (a: CityData, b: CityData) => a.conNum - b.conNum },
    { title: '确诊数', dataIndex: 'econNum', key: 'econNum', sorter: (a: CityData, b: CityData) => a.econNum - b.econNum },
    { title: '死亡数', dataIndex: 'deathNum', key: 'deathNum', sorter: (a: CityData, b: CityData) => a.deathNum - b.deathNum },
    { title: '治愈数', dataIndex: 'cureNum', key: 'cureNum', sorter: (a: CityData, b: CityData) => a.cureNum - b.cureNum },
    { title: '较昨日新增', dataIndex: 'conadd', key: 'conadd', sorter: (a: CityData, b: CityData) => a.conadd - b.conadd },
  ]

  return (
    <div className="provinceEchart-div">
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
          <span style={{ margin: 'auto 0', fontWeight: 900, fontSize: 25, color: '#fff' }}>省内分析</span>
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
        <div
          className="provinceEchartDiv"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            height: 'calc(100vh - 100px)',
            overflow: 'auto',
          }}
        >
          <div className="top-div" style={{ height: 340, width: '100%', margin: '10px 0', display: 'flex' }}>
            <div
              className="baseMsg-dv"
              style={{ margin: 'auto', height: '100%', width: '35%', border: `2px solid ${dvColor[0]}` }}
            >
              <div className="baseMsg-div" style={{ height: '100%', width: '100%', display: 'flex' }}>
                <div
                  className="provinceName"
                  style={{
                    margin: 'auto 30px',
                    marginLeft: '10%',
                    fontSize: 30,
                    maxWidth: '35%',
                  }}
                >
                  <h1>{provinceBaseData.province}</h1>
                </div>
                <div className="provinceNum" style={{ margin: 'auto 0' }}>
                  <h3 className="all-num" style={{ fontSize: 20, color: '#f59158' }}>
                    累计：
                    <AddNumber value={provinceBaseData.contotal || 0} time={10} thousandSign />
                    (今日{provinceBaseData.conadd})
                  </h3>
                  <h3 className="now-num" style={{ fontSize: 20, color: '#ffd889' }}>
                    现存：
                    <AddNumber value={provinceBaseData.econNum || 0} time={10} thousandSign />
                    (今日{provinceBaseData.econadd})
                  </h3>
                  <h3 className="ok-num" style={{ fontSize: 20, color: '#48c56b' }}>
                    治愈：
                    <AddNumber value={provinceBaseData.curetotal || 0} time={10} thousandSign />
                    (今日{provinceBaseData.cureadd})
                  </h3>
                  <h3 style={{ fontSize: 20, color: '#9574fb' }}>
                    较昨日新增：
                    {!isNaN(Number(provinceBaseData.conadd_n)) && provinceBaseData.conadd_n !== undefined ? (
                      <AddNumber value={Number(provinceBaseData.conadd_n)} time={10} thousandSign />
                    ) : (
                      provinceBaseData.conadd_n
                    )}
                  </h3>
                  <h3 className="death-num" style={{ fontSize: 20, color: '#ff6a6a' }}>
                    死亡：
                    <AddNumber value={provinceBaseData.deathtotal || 0} time={10} thousandSign />
                  </h3>
                </div>
              </div>
            </div>

            <div
              className="rightEchartTab-dv"
              style={{
                textAlign: 'center',
                margin: 'auto',
                height: '100%',
                width: '62%',
                border: `2px solid ${dvColor[0]}`,
                position: 'relative',
              }}
            >
              {isProHisEchart ? (
                <div ref={rightEchartRef} className="rightEchart-div" style={{ height: '100%', width: '96%', margin: '0 2%' }} />
              ) : (
                <div className="rightTab-div" style={{ height: '100%', width: '96%', margin: '0 2%' }}>
                  <h3 style={{ height: 20, marginTop: 10 }}>{provinceBaseData.province}各地数据</h3>
                  <Table
                    dataSource={provinceData}
                    columns={columns}
                    pagination={false}
                    scroll={{ y: 'calc(100% - 90px)' }}
                    rowKey="name"
                  />
                </div>
              )}
              <div
                className="rightEchart-btn"
                style={{
                  position: 'absolute',
                  top: 0,
                  right: '20%',
                  zIndex: 10,
                }}
              >
                <Button
                  className="btn"
                  style={{
                    padding: '10px 20px',
                    border: 'none',
                    color: '#fff',
                    borderRadius: 0,
                    backgroundColor: dvColor[0],
                  }}
                  onClick={clickEchartBtn}
                >
                  <BarChartOutlined style={{ marginRight: 10 }} />
                  图表
                </Button>
                <Button
                  className="btn"
                  style={{
                    padding: '10px 20px',
                    border: 'none',
                    color: '#fff',
                    borderRadius: 0,
                    backgroundColor: dvColor[0],
                  }}
                  onClick={() => setIsProHisEchart(false)}
                >
                  <UnorderedListOutlined style={{ marginRight: 10 }} />
                  表格
                </Button>
              </div>
            </div>
          </div>

          <div
            className="historyEchart-dv"
            style={{
              height: 300,
              width: '99%',
              margin: 'auto',
              border: `2px solid ${dvColor[0]}`,
            }}
          >
            <div ref={historyEchartRef} className="historyEchart-div" style={{ height: '100%', width: '100%' }} />
          </div>
        </div>
      </Drawer>
    </div>
  )
}

export default ProvinceEchartDrawer
