import React, { useState, useEffect, useRef } from 'react'
import { Drawer, Form, Switch, Radio, Slider, Button, Popover } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import './SetDrawer.scss'

import onImg from '@/assets/img/on.png'
import offImg from '@/assets/img/off.png'
import lzImg from '@/assets/img/lz.png'
import hyImg from '@/assets/img/hy.png'
import bzImg from '@/assets/img/bz.png'
import PK from '@/../package.json'

interface SetData {
  sphereType: string
  isDrag: boolean
  isZoom: boolean
  isTag: boolean
  autoRotate: boolean
  rotateSpeed: number
  sysVer: string
  dataType: string
  sysColor: string[]
}

interface SetDrawerProps {
  isDrawer: boolean
  onClose: () => void
  onChangeSetData: (type: string, setData: SetData) => void
}

const SetDrawer: React.FC<SetDrawerProps> = ({ isDrawer, onClose, onChangeSetData }) => {
  const [visible, setVisible] = useState(false)
  const [setData, setSetData] = useState<SetData>({
    sphereType: '粒子',
    isDrag: true,
    isZoom: true,
    isTag: true,
    autoRotate: true,
    rotateSpeed: 10,
    sysVer: '',
    dataType: '',
    sysColor: ['#7b52f7', '#c5b2ff'],
  })
  const colorInputRef = useRef<HTMLInputElement>(null)
  const [colorType, setColorType] = useState<number>(0)

  const sphereTypeList = ['粒子', '黑夜', '白昼']
  const dataTypeList = ['离线', '在线']
  const colorList = [
    ['#7b52f7', '#c5b2ff'],
    ['#414a89', '#b9c1ff'],
    ['#295eb5', '#a4c5fb'],
  ]

  useEffect(() => {
    if (isDrawer) {
      setVisible(true)
      sysConfig()
    }
  }, [isDrawer])

  const sysConfig = () => {
    const currentVer = PK.version
    setData((prev) => ({ ...prev, sysVer: currentVer, dataType: dataTypeList[0] }))

    const ss = sessionStorage.getItem('config')
    if (ss) {
      const ssVer = JSON.parse(ss).sysVer
      if (currentVer !== ssVer) {
        sessionStorage.removeItem('config')
        sessionStorage.setItem('config', JSON.stringify({
          ...setData,
          sysVer: currentVer,
          dataType: dataTypeList[0],
        }))
      } else {
        setSetData(JSON.parse(ss))
      }
    } else {
      sessionStorage.setItem('config', JSON.stringify({
        ...setData,
        sysVer: currentVer,
        dataType: dataTypeList[0],
      }))
    }
  }

  const handleClose = () => {
    setVisible(false)
    onClose()
  }

  const changeSetData = (type: string) => {
    sessionStorage.setItem('config', JSON.stringify(setData))
    onChangeSetData(type, setData)
  }

  const changeColor = (type: number) => {
    setColorType(type)
    if (colorInputRef.current) {
      colorInputRef.current.value = setData.sysColor[type]
      colorInputRef.current.click()
    }
  }

  const updateColorVal = (e: React.ChangeEvent<HTMLInputElement>) => {
    setData((prev) => {
      const newColor = [...prev.sysColor]
      newColor[colorType] = e.target.value
      return { ...prev, sysColor: newColor }
    })
  }

  const presetsColor = (item: string[]) => {
    if (window.confirm('确认使用该预设主题？')) {
      setData((prev) => ({ ...prev, sysColor: item }))
      sureColor()
    }
  }

  const sureColor = () => {
    sessionStorage.setItem('config', JSON.stringify(setData))
    window.location.reload()
  }

  const refreshPage = () => {
    if (window.confirm('确认重置所有设置？')) {
      sessionStorage.removeItem('config')
      window.location.reload()
    }
  }

  const colorPopoverContent = (
    <div>
      {colorList.map((item, index) => (
        <div
          key={index}
          className="color-div"
          onClick={() => presetsColor(item)}
          style={{ display: 'flex', margin: '5px 0', cursor: 'pointer' }}
        >
          <div
            className="color1"
            style={{
              backgroundColor: item[0],
              padding: '7px 15px',
              fontWeight: 900,
              fontSize: 15,
              width: 80,
              color: '#fff',
              WebkitTextStroke: '1px #000',
            }}
          >
            主色
          </div>
          <div
            className="color2"
            style={{
              backgroundColor: item[1],
              padding: '7px 15px',
              fontWeight: 900,
              fontSize: 15,
              width: 80,
              color: '#fff',
              WebkitTextStroke: '1px #000',
            }}
          >
            副色
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="set-drawer">
      <Drawer
        open={visible}
        onClose={handleClose}
        placement="left"
        width={500}
        styles={{
          body: { padding: 0, backgroundColor: 'rgba(0, 0, 0, 0.8)' },
        }}
      >
        <div className="drawer-div" style={{ padding: '20px 40px', color: '#fff', fontSize: 15, fontWeight: 900 }}>
          <h2 style={{ margin: '0 0 30px 0' }}>系统设置</h2>
          <Form layout="vertical">
            <Form.Item label="球体自转：">
              <Switch
                checked={setData.autoRotate}
                onChange={(checked) => {
                  setData((prev) => ({ ...prev, autoRotate: checked }))
                  changeSetData('autoRotate')
                }}
              />
            </Form.Item>
            <Form.Item label="球体拖拽：">
              <Switch
                checked={setData.isDrag}
                onChange={(checked) => {
                  setData((prev) => ({ ...prev, isDrag: checked }))
                  changeSetData('isDrag')
                }}
              />
            </Form.Item>
            <Form.Item label="球体缩放：">
              <Switch
                checked={setData.isZoom}
                onChange={(checked) => {
                  setData((prev) => ({ ...prev, isZoom: checked }))
                  changeSetData('isZoom')
                }}
              />
            </Form.Item>
            <Form.Item label="球体标签：">
              <Switch
                checked={setData.isTag}
                onChange={(checked) => {
                  setData((prev) => ({ ...prev, isTag: checked }))
                }}
              />
            </Form.Item>
            <Form.Item label="数据来源：">
              <Radio.Group
                value={setData.dataType}
                onChange={(e) => {
                  setData((prev) => ({ ...prev, dataType: e.target.value }))
                  changeSetData('dataType')
                }}
              >
                {dataTypeList.map((item) => (
                  <Radio.Button key={item} value={item} disabled={item === '在线'}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {item === '在线' && <img src={onImg} alt="在线" style={{ height: 18, margin: 'auto 5px' }} />}
                      {item === '离线' && <img src={offImg} alt="离线" style={{ height: 18, margin: 'auto 5px' }} />}
                      <div>{item}</div>
                    </div>
                  </Radio.Button>
                ))}
              </Radio.Group>
            </Form.Item>
            <Form.Item label="球体类型：">
              <Radio.Group
                value={setData.sphereType}
                onChange={(e) => {
                  setData((prev) => ({ ...prev, sphereType: e.target.value }))
                  changeSetData('sphereType')
                }}
              >
                {sphereTypeList.map((item) => (
                  <Radio.Button key={item} value={item}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {item === '粒子' && <img src={lzImg} alt="粒子" style={{ height: 18, margin: 'auto 5px' }} />}
                      {item === '黑夜' && <img src={hyImg} alt="黑夜" style={{ height: 18, margin: 'auto 5px' }} />}
                      {item === '白昼' && <img src={bzImg} alt="白昼" style={{ height: 18, margin: 'auto 5px' }} />}
                      <div>{item}</div>
                    </div>
                  </Radio.Button>
                ))}
              </Radio.Group>
            </Form.Item>
            {setData.autoRotate && (
              <Form.Item label="自转速度：">
                <Slider
                  value={setData.rotateSpeed}
                  onChange={(value) => {
                    setData((prev) => ({ ...prev, rotateSpeed: value }))
                    changeSetData('rotateSpeed')
                  }}
                />
              </Form.Item>
            )}
            <Form.Item label="主题定制：">
              <Popover content={colorPopoverContent} trigger="click">
                <Button>预设</Button>
              </Popover>
              <input
                ref={colorInputRef}
                id="colorInp"
                type="color"
                style={{ height: 0, opacity: 0, width: 0, margin: 0, padding: 0 }}
                onChange={updateColorVal}
              />
              <Button
                style={{
                  backgroundColor: setData.sysColor[0],
                  borderColor: setData.sysColor[0],
                  color: '#fff',
                  fontWeight: 900,
                  marginLeft: 10,
                  WebkitTextStroke: '1px #000',
                }}
                onClick={() => changeColor(0)}
              >
                主色
              </Button>
              <Button
                style={{
                  backgroundColor: setData.sysColor[1],
                  borderColor: setData.sysColor[1],
                  color: '#fff',
                  fontWeight: 900,
                  WebkitTextStroke: '1px #000',
                }}
                onClick={() => changeColor(1)}
              >
                副色
              </Button>
              <Button onClick={sureColor}>确定</Button>
            </Form.Item>
            <Form.Item label="系统重置：">
              <Button
                onClick={refreshPage}
                style={{ backgroundColor: '#555555', borderColor: '#555555', color: '#fff' }}
                icon={<ReloadOutlined />}
              >
                重置
              </Button>
            </Form.Item>
          </Form>
          <div
            className="ver-div"
            style={{
              position: 'absolute',
              right: 0,
              bottom: 0,
              margin: '0 0 10px 0',
              fontWeight: 900,
              color: '#aaa',
            }}
          >
            版本号：v{setData.sysVer}
          </div>
        </div>
      </Drawer>
    </div>
  )
}

export default SetDrawer
