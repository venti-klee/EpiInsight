import React, { useState, useEffect, useRef } from 'react'
import { Drawer } from 'antd'
import { CloseOutlined } from '@ant-design/icons'
import * as echarts from 'echarts'
import AddNumber from '@/components/AddNumber'
import { autoToolTip } from '@/utils/echartsAutoTooltip'
import './ChinaEchartDrawer.scss'

interface ProvinceData {
  name: string
  value: number
  econNum: number
  deathNum: number
  cureNum: number
  conadd: number
  jwsrNum: number
}

interface SphereDataItem {
  name: string
  value: number
  deathNum: number
  cureNum: number
  position?: number[]
}

interface DailyData {
  addcon_new?: number
  addcure_new?: number
  adddeath_new?: number
}

interface HistoryListItem {
  ymd: string
  cn_conNum: number
  cn_cureNum: number
  cn_deathNum: number
  cn_jwsrNum: number
}

interface AllData {
  gntotal: number
  curetotal: number
  deathtotal: number
  list: ProvinceData[]
  add_daily: DailyData
  jwsrTop: { name: string; jwsrNum: number }[]
  historylist: HistoryListItem[]
  locIncrProTop: { name: string; locIncrNum: number }[]
}

interface ChinaEchartDrawerProps {
  dvColor: string[]
  sphereData: SphereDataItem[]
  daily: DailyData
  jwsrTop: { name: string; jwsrNum: number }[]
  historylist: HistoryListItem[]
  isEchart: boolean
  allData: AllData
  onClose: () => void
}

const ChinaEchartDrawer: React.FC<ChinaEchartDrawerProps> = ({
  dvColor,
  daily,
  historylist,
  isEchart,
  allData,
  onClose,
}) => {
  const [visible, setVisible] = useState(false)
  const [addcon, setAddcon] = useState(0)
  const [addcure, setAddcure] = useState(0)
  const [addDie, setAddDie] = useState(0)

  const chinaMapRef = useRef<HTMLDivElement>(null)
  const diagnosedChartRef = useRef<HTMLDivElement>(null)
  const dieChartRef = useRef<HTMLDivElement>(null)
  const dayAddChartRef = useRef<HTMLDivElement>(null)
  const cureChartRef = useRef<HTMLDivElement>(null)
  const locIncrProTopChartRef = useRef<HTMLDivElement>(null)
  const jwsrTopChartRef = useRef<HTMLDivElement>(null)
  const historyLineDivRef = useRef<HTMLDivElement>(null)

  const chartsRef = useRef<{ [key: string]: echarts.ECharts | null }>({})
  const sliceNum = 10

  useEffect(() => {
    if (isEchart) {
      setVisible(true)
      setTimeout(() => {
        initChart()
      }, 100)
      window.addEventListener('resize', initChart)
    } else {
      setAddcon(0)
      setAddcure(0)
      setAddDie(0)
    }
    return () => {
      window.removeEventListener('resize', initChart)
      Object.values(chartsRef.current).forEach((chart) => {
        if (chart) chart.dispose()
      })
    }
  }, [isEchart])

  const handleClose = () => {
    setVisible(false)
    onClose()
  }

  const sortFun = (arr: { name: string; value: number }[]) => {
    return [...arr].sort((a, b) => b.value - a.value)
  }

  const getDiagnosedList10 = () => {
    const tempList: { name: string; value: number }[] = []
    allData.list?.forEach((l) => {
      tempList.push({
        name: l.name,
        value: Number(l.value),
      })
    })
    return sortFun(tempList).slice(0, sliceNum)
  }

  const getDieList10 = () => {
    const tempList: { name: string; value: number }[] = []
    allData.list?.forEach((l) => {
      tempList.push({
        name: l.name,
        value: Number(l.deathNum),
      })
    })
    return sortFun(tempList).slice(0, sliceNum)
  }

  const getDayAddList10 = () => {
    const tempList: { name: string; value: number }[] = []
    allData.list?.forEach((l) => {
      tempList.push({
        name: l.name,
        value: isNaN(Number(l.conadd)) ? 0 : Number(l.conadd),
      })
    })
    return sortFun(tempList).slice(0, sliceNum)
  }

  const getCureList = () => {
    const tempList: { name: string; value: number }[] = []
    allData.list?.forEach((l) => {
      tempList.push({
        name: l.name,
        value: Number(l.cureNum),
      })
    })
    return sortFun(tempList).slice(0, sliceNum)
  }

  const getLocIncrProTop = () => {
    const tempList: { name: string; value: number }[] = []
    allData.locIncrProTop?.forEach((l) => {
      tempList.push({
        name: l.name,
        value: Number(l.locIncrNum),
      })
    })
    return sortFun(tempList).slice(0, sliceNum)
  }

  const getJwsrTop = () => {
    const tempList: { name: string; value: number }[] = []
    allData.jwsrTop?.forEach((l) => {
      tempList.push({
        name: l.name,
        value: Number(l.jwsrNum),
      })
    })
    return sortFun(tempList).slice(0, sliceNum)
  }

  const histogramOption = (list: { name: string; value: number }[], titName: string) => {
    const option: echarts.EChartsOption = {
      title: {
        text: titName + sliceNum,
        left: 'center',
        textStyle: {
          color: '#fff',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,.5)',
        borderWidth: 0,
        trigger: 'axis',
        textStyle: {
          color: '#fff',
          fontWeight: 'bolder',
        },
      },
      grid: {
        top: '10%',
        left: '10%',
        right: '10%',
        bottom: '0%',
      },
      xAxis: {
        type: 'value',
        show: false,
      },
      yAxis: {
        type: 'category',
        axisLabel: {
          color: '#fff',
        },
        data: [],
      },
      series: [
        {
          data: [],
          type: 'bar',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          showBackground: true,
          backgroundStyle: {
            color: 'rgba(180, 180, 180, 0.2)',
          },
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 1, 1, 1, [
              {
                offset: 0,
                color: dvColor[0],
              },
              {
                offset: 1,
                color: '#555',
              },
            ]),
          },
          label: {
            color: '#fff',
            fontWeight: 'bolder',
            show: true,
            align: 'left',
            formatter: '{c}',
          },
        },
      ],
    }

    const yData: string[] = []
    const sData: number[] = []
    list.forEach((l) => {
      yData.push(l.name)
      sData.push(l.value)
    })
    yData.reverse()
    sData.reverse()
    ;(option.yAxis as any).data = yData
    ;(option.series as any)[0].data = sData

    return option
  }

  const initHistogram = () => {
    if (diagnosedChartRef.current) {
      if (chartsRef.current.diagnosedChart) chartsRef.current.diagnosedChart.dispose()
      chartsRef.current.diagnosedChart = echarts.init(diagnosedChartRef.current)
      chartsRef.current.diagnosedChart.setOption(histogramOption(getDiagnosedList10(), '确诊数前'))
    }

    if (dieChartRef.current) {
      if (chartsRef.current.dieChart) chartsRef.current.dieChart.dispose()
      chartsRef.current.dieChart = echarts.init(dieChartRef.current)
      chartsRef.current.dieChart.setOption(histogramOption(getDieList10(), '死亡数前'))
    }

    if (dayAddChartRef.current) {
      if (chartsRef.current.dayAddChart) chartsRef.current.dayAddChart.dispose()
      chartsRef.current.dayAddChart = echarts.init(dayAddChartRef.current)
      chartsRef.current.dayAddChart.setOption(histogramOption(getDayAddList10(), '当日新增前'))
    }

    if (cureChartRef.current) {
      if (chartsRef.current.cureChart) chartsRef.current.cureChart.dispose()
      chartsRef.current.cureChart = echarts.init(cureChartRef.current)
      chartsRef.current.cureChart.setOption(histogramOption(getCureList(), '治愈数前'))
    }

    if (locIncrProTopChartRef.current) {
      if (chartsRef.current.locIncrProTopChart) chartsRef.current.locIncrProTopChart.dispose()
      chartsRef.current.locIncrProTopChart = echarts.init(locIncrProTopChartRef.current)
      chartsRef.current.locIncrProTopChart.setOption(histogramOption(getLocIncrProTop(), '本地新增前'))
    }

    if (jwsrTopChartRef.current) {
      if (chartsRef.current.jwsrTopChart) chartsRef.current.jwsrTopChart.dispose()
      chartsRef.current.jwsrTopChart = echarts.init(jwsrTopChartRef.current)
      chartsRef.current.jwsrTopChart.setOption(histogramOption(getJwsrTop(), '境外输入前'))
    }
  }

  const chinaMapInit = () => {
    if (!chinaMapRef.current || !allData.list) return

    const list = JSON.parse(JSON.stringify(allData.list))
    const echartData: any[] = []
    list.forEach((l: any) => {
      echartData.push({
        name: l.name,
        value: l.econNum,
        allNum: l.value,
        deathNum: l.deathNum,
        cureNum: l.cureNum,
        conadd: isNaN(Number(l.conadd)) ? 0 : Number(l.conadd),
        jwsrNum: l.jwsrNum,
      })
    })

    if (chartsRef.current.chinaMapChart) chartsRef.current.chinaMapChart.dispose()
    chartsRef.current.chinaMapChart = echarts.init(chinaMapRef.current)

    const option: echarts.EChartsOption = {
      title: {
        text: '国内各省现存分布',
        left: 'center',
        top: '1%',
        textStyle: {
          color: '#fff',
        },
      },
      visualMap: {
        min: 0,
        max: 500,
        left: '5%',
        bottom: '5%',
        text: ['高', '低'],
        textStyle: {
          color: '#fff',
        },
        calculable: true,
        inRange: {
          color: ['#fff', '#f00'],
        },
      },
      tooltip: {
        padding: 10,
        enterable: true,
        transitionDuration: 1,
        backgroundColor: 'rgb(0,0,0,.8)',
        borderRadius: 0,
        textStyle: {
          color: '#fff',
        },
        formatter: (params: any) => {
          let tipString = ''
          if (params.data && params.data.value) {
            tipString =
              "<div style='font-size:25px;font-weight:900;margin:10px 0px'>" +
              params.data.name +
              '</div>' +
              "<div style='color:#f00;font-weight:900;'>现存：" +
              params.data.value +
              '</div>' +
              "<div style='color:#888;font-weight:900;'>累计：" +
              params.data.allNum +
              '</div>' +
              "<div style='color:#888;font-weight:900;'>死亡：" +
              params.data.deathNum +
              '</div>' +
              "<div style='color:#888;font-weight:900;'>治愈：" +
              params.data.cureNum +
              '</div>' +
              "<div style='color:#888;font-weight:900;'>较昨日新增：" +
              params.data.conadd +
              '</div>' +
              "<div style='color:#888;font-weight:900;'>境外输入：" +
              params.data.jwsrNum +
              '</div>'
          }
          return tipString
        },
      },
      grid: {
        top: '15%',
        left: '10%',
        right: '10%',
        bottom: '15%',
      },
      xAxis: {
        type: 'category',
        data: echartData.slice(0, 20).map((d) => d.name),
        axisLabel: {
          color: '#fff',
          rotate: 45,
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
          type: 'bar',
          data: echartData.slice(0, 20).map((d) => d.value),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#ff6a6a' },
              { offset: 1, color: '#ffd889' },
            ]),
          },
          label: {
            show: true,
            position: 'top',
            color: '#fff',
          },
        },
      ],
    }

    chartsRef.current.chinaMapChart.setOption(option)
  }

  const historyLineChartFun = (list: HistoryListItem[]) => {
    if (!historyLineDivRef.current || !list) return

    const lineData = JSON.parse(JSON.stringify(list))
    lineData.reverse()

    if (chartsRef.current.historyLineChart) chartsRef.current.historyLineChart.dispose()
    chartsRef.current.historyLineChart = echarts.init(historyLineDivRef.current)

    const option: echarts.EChartsOption = {
      grid: {
        left: '8%',
      },
      title: {
        text: '国内历史数据',
        left: 'center',
        top: '5%',
        textStyle: {
          color: '#fff',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,.5)',
        borderWidth: 0,
        trigger: 'axis',
        textStyle: {
          color: '#fff',
          fontWeight: 'bolder',
        },
        axisPointer: {
          type: 'cross',
        },
      },
      legend: {
        icon: 'rect',
        data: ['确诊数', '治愈数', '死亡数', '境外输入'],
        textStyle: {
          color: '#fff',
        },
        orient: 'vertical',
        top: '15%',
        right: '2%',
      },
      xAxis: {
        data: lineData.map((item: any) => item.ymd),
        axisLabel: {
          color: '#fff',
        },
      },
      yAxis: {
        axisLabel: {
          color: '#fff',
        },
      },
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
          name: '确诊数',
          type: 'line',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          lineStyle: {
            color: '#f4c25e',
          },
          itemStyle: {
            color: '#f4c25e',
          },
          data: lineData.map((item: any) => item.cn_conNum),
        },
        {
          name: '治愈数',
          type: 'line',
          lineStyle: {
            color: '#48c56b',
          },
          itemStyle: {
            color: '#48c56b',
          },
          data: lineData.map((item: any) => item.cn_cureNum),
        },
        {
          name: '死亡数',
          type: 'line',
          lineStyle: {
            color: '#ff6a6a',
          },
          itemStyle: {
            color: '#ff6a6a',
          },
          data: lineData.map((item: any) => item.cn_deathNum),
        },
        {
          name: '境外输入',
          type: 'line',
          lineStyle: {
            color: '#9574fb',
          },
          itemStyle: {
            color: '#9574fb',
          },
          data: lineData.map((item: any) => item.cn_jwsrNum),
        },
      ],
    }

    chartsRef.current.historyLineChart.setOption(option)
  }

  const initChart = () => {
    if (allData) {
      setAddcon(Number(allData.gntotal))
      setAddcure(Number(allData.curetotal))
      setAddDie(Number(allData.deathtotal))
    }
    chinaMapInit()
    initHistogram()
    historyLineChartFun(historylist)
  }

  return (
    <div className="chinaEchart-drawer">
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
          <span style={{ margin: 'auto 0', fontWeight: 900, fontSize: 25, color: '#fff' }}>国内分析</span>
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
          className="echartDiv"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            height: 'calc(100vh - 100px)',
            overflow: 'auto',
          }}
        >
          <div className="top-div" style={{ display: 'flex', height: 500, width: '99%', margin: '10px auto' }}>
            <div
              className="num-div"
              style={{
                display: 'flex',
                flexDirection: 'column',
                width: '37%',
                margin: 'auto',
                height: '96%',
              }}
            >
              <div
                className="addconDiv"
                style={{
                  margin: 'auto 0',
                  width: '100%',
                  height: '23%',
                  textAlign: 'center',
                  padding: '15px 0',
                  border: `2px solid ${dvColor[0]}`,
                }}
              >
                <p style={{ margin: 5, fontWeight: 900, color: '#ffd889' }}>国内确诊数</p>
                <div style={{ fontSize: 50, fontWeight: 900, color: '#ffd889' }}>
                  <AddNumber value={addcon} time={10} thousandSign />
                </div>
                <p className="add-p" style={{ margin: 5, fontWeight: 900, color: '#ffd889' }}>
                  今日{daily.addcon_new}
                </p>
              </div>
              <div
                className="addcureDiv"
                style={{
                  margin: 'auto 0',
                  width: '100%',
                  height: '23%',
                  textAlign: 'center',
                  padding: '15px 0',
                  border: `2px solid ${dvColor[0]}`,
                }}
              >
                <p style={{ margin: 5, fontWeight: 900, color: '#48c56b' }}>国内治愈数</p>
                <div style={{ fontSize: 50, fontWeight: 900, color: '#48c56b' }}>
                  <AddNumber value={addcure} time={10} thousandSign />
                </div>
                <p style={{ margin: 5, fontWeight: 900, color: '#48c56b' }}>今日{daily.addcure_new}</p>
              </div>
              <div
                className="addDieDiv"
                style={{
                  margin: 'auto 0',
                  width: '100%',
                  height: '23%',
                  textAlign: 'center',
                  padding: '15px 0',
                  border: `2px solid ${dvColor[0]}`,
                }}
              >
                <p style={{ margin: 5, fontWeight: 900, color: '#ff6a6a' }}>国内死亡数</p>
                <div style={{ fontSize: 50, fontWeight: 900, color: '#ff6a6a' }}>
                  <AddNumber value={addDie} time={10} thousandSign />
                </div>
                <p style={{ margin: 5, fontWeight: 900, color: '#ff6a6a' }}>今日{daily.adddeath_new}</p>
              </div>
            </div>
            <div
              className="china-map-div"
              style={{ width: '60%', height: '96%', margin: 'auto', border: `2px solid ${dvColor[0]}` }}
            >
              <div ref={chinaMapRef} className="china-map" style={{ height: '100%', width: '100%' }} />
            </div>
          </div>

          <div
            className="histogram-div"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              width: '98%',
              margin: '0 auto',
            }}
          >
            {[
              { ref: diagnosedChartRef, id: 'diagnosedChart' },
              { ref: dieChartRef, id: 'dieChart' },
              { ref: dayAddChartRef, id: 'dayAddChart' },
              { ref: cureChartRef, id: 'cureChart' },
              { ref: locIncrProTopChartRef, id: 'locIncrProTopChart' },
              { ref: jwsrTopChartRef, id: 'jwsrTopChart' },
            ].map((item) => (
              <div
                key={item.id}
                className="histogram-dv"
                style={{
                  margin: '5px auto',
                  padding: '5px 0',
                  height: 200,
                  width: '32%',
                  border: `2px solid ${dvColor[0]}`,
                }}
              >
                <div ref={item.ref} style={{ height: '100%', width: '98%', margin: '0 0 0 2%' }} />
              </div>
            ))}
          </div>

          <div
            className="historyLineDiv-dv"
            style={{
              height: 300,
              width: '99%',
              margin: '10px auto',
              border: `2px solid ${dvColor[0]}`,
            }}
          >
            <div ref={historyLineDivRef} style={{ height: '100%', width: '100%' }} />
          </div>
        </div>
      </Drawer>
    </div>
  )
}

export default ChinaEchartDrawer
