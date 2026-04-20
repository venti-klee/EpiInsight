import * as echarts from 'echarts'

interface AutoToolTipOptions {
  interval?: number
  loopSeries?: boolean
  seriesIndex?: number
  updateData?: (() => void) | null
}

export const autoToolTip = (
  chart: echarts.ECharts,
  chartOption: echarts.EChartsOption,
  options: AutoToolTipOptions
) => {
  const defaultOptions: Required<AutoToolTipOptions> = {
    interval: 2000,
    loopSeries: false,
    seriesIndex: 0,
    updateData: null,
  }

  if (!chart || !chartOption) {
    return { clearLoop: () => {} }
  }

  let dataIndex = 0
  let seriesIndex = 0
  let timeTicket: number | null = 0
  const seriesLen = (chartOption.series as any[]).length
  let dataLen = 0
  let chartType: string = ''
  let first = true

  if (options) {
    options.interval = options.interval || defaultOptions.interval
    options.loopSeries = options.loopSeries || defaultOptions.loopSeries
    options.seriesIndex = options.seriesIndex ?? defaultOptions.seriesIndex
    options.updateData = options.updateData || defaultOptions.updateData
  } else {
    options = defaultOptions
  }

  if (options.seriesIndex < 0 || options.seriesIndex >= seriesLen) {
    seriesIndex = 0
  } else {
    seriesIndex = options.seriesIndex
  }

  function showTip() {
    if (
      dataIndex === 0 &&
      !first &&
      typeof options.updateData === 'function'
    ) {
      options.updateData()
      chart.setOption(chartOption)
    }

    const series = chartOption.series as any[]
    chartType = series[seriesIndex].type
    dataLen = series[seriesIndex].data.length

    const tipParams: any = { seriesIndex: seriesIndex }
    switch (chartType) {
      case 'map':
      case 'pie':
      case 'chord':
        tipParams.name = series[seriesIndex].data[dataIndex].name
        break
      case 'radar':
        tipParams.seriesIndex = seriesIndex
        tipParams.dataIndex = dataIndex
        break
      default:
        tipParams.dataIndex = dataIndex
        break
    }

    if (
      chartType === 'pie' ||
      chartType === 'radar' ||
      chartType === 'map' ||
      chartType === 'scatter' ||
      chartType === 'line' ||
      chartType === 'bar' ||
      chartType === 'graph'
    ) {
      chart.dispatchAction({
        type: 'downplay',
        seriesIndex: options.loopSeries
          ? seriesIndex === 0
            ? seriesLen - 1
            : seriesIndex - 1
          : seriesIndex,
        dataIndex: dataIndex === 0 ? dataLen - 1 : dataIndex - 1,
      })

      chart.dispatchAction({
        type: 'highlight',
        seriesIndex: seriesIndex,
        dataIndex: dataIndex,
      })
    }

    tipParams.type = 'showTip'
    chart.dispatchAction(tipParams)

    dataIndex = (dataIndex + 1) % dataLen
    if (options.loopSeries && dataIndex === 0 && !first) {
      seriesIndex = (seriesIndex + 1) % seriesLen
    }

    first = false
  }

  function autoShowTip() {
    showTip()
    timeTicket = window.setInterval(showTip, options.interval!)
  }

  function stopAutoShow() {
    if (timeTicket) {
      clearInterval(timeTicket)
      timeTicket = 0

      if (
        chartType === 'pie' ||
        chartType === 'radar' ||
        chartType === 'map' ||
        chartType === 'scatter' ||
        chartType === 'line' ||
        chartType === 'bar' ||
        chartType === 'graph'
      ) {
        chart.dispatchAction({
          type: 'downplay',
          seriesIndex: options.loopSeries
            ? seriesIndex === 0
              ? seriesLen - 1
              : seriesIndex - 1
            : seriesIndex,
          dataIndex: dataIndex === 0 ? dataLen - 1 : dataIndex - 1,
        })
      }
    }
  }

  const zRender = chart.getZr()

  function zRenderMouseMove(param: any) {
    if (param.event) {
      param.event.cancelBubble = true
    }
    stopAutoShow()
  }

  function zRenderGlobalOut() {
    if (!timeTicket) {
      autoShowTip()
    }
  }

  chart.on('mousemove', stopAutoShow)
  zRender.on('mousemove', zRenderMouseMove)
  zRender.on('globalout', zRenderGlobalOut)

  autoShowTip()

  return {
    clearLoop: () => {
      if (timeTicket) {
        clearInterval(timeTicket)
        timeTicket = 0
      }
      chart.off('mousemove', stopAutoShow)
      zRender.off('mousemove', zRenderMouseMove)
      zRender.off('globalout', zRenderGlobalOut)
    },
  }
}
