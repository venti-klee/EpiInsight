import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Button, Spin } from 'antd'
import {
  UnorderedListOutlined,
  BarChartOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import * as THREE from 'three'
import { MeshLine, MeshLineMaterial } from 'three.meshline'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import gsap from 'gsap'
import * as echarts from 'echarts'

import AddNumber from '@/components/AddNumber'
import PointMsg from '@/components/PointMsg'
import SetDrawer from '@/components/SetDrawer'
import SphereTabDrawer from '@/views/SphereTabDrawer'
import ChinaTabDrawer from '@/views/ChinaTabDrawer'
import ChinaEchartDrawer from '@/views/ChinaEchartDrawer'
import ProvinceEchartDrawer from '@/views/ProvinceEchartDrawer'
import ReportDrawer from '@/views/ReportDrawer'

import { dataSource1 } from '@/api/request'
import jsonp from '@/utils/jsonpUtils'
import { getWordBlob } from '@/utils/getWordBlob'
import countryPosition from '@/assets/json/countryPosition.json'
import tempData from '@/assets/json/tempWorldData.json'
import tempProvinceData from '@/assets/json/tempProvinceData.json'
import tempIpData from '@/assets/json/tempIpData.json'
import PK from '@/../package.json'

import universeImg from '@/assets/img/universe.jpg'
import starImg from '@/assets/img/star.jpg'
import earthImg from '@/assets/img/earth.jpg'
import earthNightImg from '@/assets/img/earthNight.jpg'
import ringImg from '@/assets/img/ring_explosion.jpg'
import earthGlowImg from '@/assets/img/earth-glow.jpg'
import normalImg from '@/assets/img/earthNormal.jpg'
import virusImg from '@/assets/img/virus1.png'
import earthGrayscale from '@/assets/img/map_inverted.png'
import wordImg from '@/assets/img/word.png'

import './Sphere.scss'

interface CountryData {
  name: string
  value: number
  deathNum: number
  cureNum: number
  citycode?: string
  position?: number[]
}

interface OtherTotal {
  certain?: number
  recure?: number
  die?: number
  certain_inc?: number
  recure_inc?: number
  die_inc?: number
}

interface AllData {
  mtime?: string
  othertotal?: OtherTotal
  worldlist?: CountryData[]
  list?: any[]
  add_daily?: any
  jwsrTop?: any[]
  historylist?: any[]
  highAndMiddle?: any[]
  locIncrProTop?: any[]
  times?: number
  gntotal?: number
  curetotal?: number
  deathtotal?: number
}

interface ReportData {
  blobData: Blob | null
  fileName: string | null
}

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

const Sphere: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [isDrawer, setIsDrawer] = useState(false)
  const [isSphere, setIsSphere] = useState(false)
  const [isChina, setIsChina] = useState(false)
  const [isEchart, setIsEchart] = useState(false)
  const [isReport, setIsReport] = useState(false)
  const [isProvinceEchartDrawer, setIsProvinceEchartDrawer] = useState(false)

  const [allData, setAllData] = useState<AllData>({})
  const [sphereData, setSphereData] = useState<CountryData[]>([])
  const [othertotal, setOthertotal] = useState<OtherTotal>({})
  const [currentPointData, setCurrentPointData] = useState<any>({})
  const [position, setPosition] = useState({ x: '', y: '' })
  const [dvColor, setDvColor] = useState<string[]>([])
  const [dataType, setDataType] = useState<string | null>(null)

  const [certain, setCertain] = useState(0)
  const [addcure, setAddcure] = useState(0)
  const [addDie, setAddDie] = useState(0)

  const [userMsg, setUserMsg] = useState<any>({})
  const [currentProvinceData, setCurrentProvinceData] = useState<any>({})
  const [reportData, setReportData] = useState<ReportData>({ blobData: null, fileName: null })

  const sphereDivRef = useRef<HTMLDivElement>(null)
  const histogramDivRef = useRef<HTMLDivElement>(null)

  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const orbitControlsRef = useRef<OrbitControls | null>(null)
  const earthGroupRef = useRef<THREE.Group | null>(null)
  const animationIdRef = useRef<number>(0)
  const histogramChartRef = useRef<echarts.ECharts | null>(null)

  const dotLineRingMeshRef = useRef<THREE.Points | null>(null)
  const flylineMeshRef = useRef<THREE.Mesh | null>(null)
  const expandRingMeshRef = useRef<THREE.Mesh | null>(null)

  const mouse = useRef(new THREE.Vector2())
  const raycaster = useRef(new THREE.Raycaster())
  const earthSize = 100
  const sliceNum = 50
  const sysBackgroundColor = 'rgb(255, 255, 255, .1)'

  const configRef = useRef<SetData | null>(null)

  const sysConfig = useCallback(() => {
    let setData: SetData = {
      sphereType: '粒子',
      isDrag: true,
      isZoom: true,
      isTag: true,
      autoRotate: true,
      rotateSpeed: 10,
      sysVer: PK.version,
      dataType: '离线',
      sysColor: ['#7b52f7', '#c5b2ff'],
    }

    const ss = sessionStorage.getItem('config')
    if (ss) {
      const savedConfig = JSON.parse(ss)
      if (savedConfig.sysVer === PK.version) {
        setData = savedConfig
      } else {
        sessionStorage.setItem('config', JSON.stringify(setData))
      }
    } else {
      sessionStorage.setItem('config', JSON.stringify(setData))
    }

    configRef.current = setData
    setDvColor(setData.sysColor)
    return setData
  }, [])

  const judgeDevice = useCallback(() => {
    const isMobile = navigator.userAgent.match(
      /(phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone)/i
    )
    if (isMobile) {
      alert('当前项目暂未适配移动端，请在PC端打开！')
    } else {
      const config = sysConfig()
      setDataType(config.dataType)
      getCOVID19Data()
    }
  }, [sysConfig])

  const decodingStr = (str: string) => {
    const repStr = str.replace(/\\/g, '%')
    const str1 = repStr.split('jsoncallback(')[1]
    const str2 = str1.split(');')[0]
    const unStr = decodeURIComponent(str2)
    return JSON.parse(unStr)
  }

  const getCOVID19Data = useCallback(() => {
    setIsLoading(true)
    const config = configRef.current
    if (config?.dataType === '在线') {
      dataSource1()
        .then((res) => {
          console.log('vue代理dataSource1获取数据')
          const decodingObj = decodingStr(res.data)
          setAllData(decodingObj.data)
          structureData(decodingObj.data)
          setIsLoading(false)
        })
        .catch(() => {
          jsonpGetData()
        })
    } else {
      console.log('使用tempData数据')
      setAllData(tempData.data)
      structureData(tempData.data)
      setIsLoading(false)
    }
  }, [])

  const jsonpGetData = () => {
    const jsonpUrl = import.meta.env.VITE_APP_1 || ''
    const callBackName = 'jsoncallback'
    jsonp(
      jsonpUrl,
      (res: any) => {
        if (res.status.msg === 'success') {
          console.log('jsonp获取数据')
          setAllData(res.data)
          structureData(res.data)
        } else {
          console.log('使用tempData数据')
          setAllData(tempData.data)
          structureData(tempData.data)
        }
        setIsLoading(false)
      },
      callBackName
    )
  }

  const structureData = (COVID19Data: AllData) => {
    const worldlist = JSON.parse(JSON.stringify(COVID19Data.worldlist || []))
    worldlist.forEach((w: any) => {
      for (const key in countryPosition) {
        if (w.name === key) {
          w.position = (countryPosition as any)[key]
        }
      }
      w.value = Number(w.value)
      w.deathNum = Number(w.deathNum)
      w.cureNum = Number(w.cureNum)
    })
    setSphereData(worldlist)
    if (COVID19Data.othertotal) {
      setOthertotal(COVID19Data.othertotal)
    }

    if (COVID19Data.list) {
      COVID19Data.list.forEach((l: any) => {
        l.value = Number(l.value)
        l.econNum = Number(l.econNum)
        l.deathNum = Number(l.deathNum)
        l.cureNum = Number(l.cureNum)
        l.jwsrNum = Number(l.jwsrNum)
        l.asymptomNum = Number(l.asymptomNum)
        if (l.city?.length !== 0) {
          l.city?.forEach((c: any) => {
            c.conNum = Number(c.conNum)
            c.econNum = Number(c.econNum)
            c.deathNum = Number(c.deathNum)
            c.cureNum = Number(c.cureNum)
            c.asymptomNum = Number(c.asymptomNum)
            c.zerodays = Number(c.zerodays)
          })
        }
      })
    }

    init(worldlist)
    setTimeout(() => {
      initEchart(worldlist, COVID19Data)
    }, 500)
  }

  const latLongToVector3 = (e: number, a: number, t: number, o: number) => {
    const r = (e * Math.PI) / 180
    const i = ((a - 180) * Math.PI) / 180
    const n = -(t + o) * Math.cos(r) * Math.cos(i)
    const s = (t + o) * Math.sin(r)
    const l = (t + o) * Math.cos(r) * Math.sin(i)
    return new THREE.Vector3(n, s, l)
  }

  const init = (data: CountryData[]) => {
    if (!sphereDivRef.current) return

    const dom = sphereDivRef.current
    const width = dom.clientWidth
    const height = dom.clientHeight

    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(45, width / height, 1, 1000)
    camera.position.set(0, 50, 350)
    camera.lookAt(0, 0, 0)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    })
    renderer.setClearColor(0x000000, 0.1)
    renderer.setSize(width, height)
    dom.appendChild(renderer.domElement)
    rendererRef.current = renderer

    const earthGroup = new THREE.Group()
    earthGroupRef.current = earthGroup
    earthGroup.name = '地球组'

    createUniverse(scene)
    createStars(scene)
    createLight(scene)
    createSphere(scene, earthGroup, data)
    createOrbitControls(camera, renderer)
    render(scene, camera, renderer)

    window.addEventListener('resize', onWindowResize)
  }

  const createUniverse = (scene: THREE.Scene) => {
    const universeGeometry = new THREE.SphereGeometry(500, 100, 100)
    const universeMaterial = new THREE.MeshLambertMaterial({
      map: new THREE.TextureLoader().load(universeImg),
      side: THREE.DoubleSide,
    })
    const universeMesh = new THREE.Mesh(universeGeometry, universeMaterial)
    universeMesh.name = '宇宙'
    scene.add(universeMesh)
  }

  const createStars = (scene: THREE.Scene) => {
    const positions: number[] = []
    const colors: number[] = []
    const starsGeometry = new THREE.BufferGeometry()

    for (let i = 0; i < 1000; i++) {
      const vertex = new THREE.Vector3()
      vertex.x = Math.random() * 2 - 1
      vertex.y = Math.random() * 2 - 1
      vertex.z = Math.random() * 2 - 1
      positions.push(vertex.x, vertex.y, vertex.z)
      const color = new THREE.Color()
      color.setRGB(255, 255, 255)
      colors.push(color.r, color.g, color.b)
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    starsGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))

    const starsMaterial = new THREE.PointsMaterial({
      map: new THREE.TextureLoader().load(starImg),
      size: 4,
      blending: THREE.AdditiveBlending,
      fog: true,
      depthTest: false,
    })

    const starsMesh = new THREE.Points(starsGeometry, starsMaterial)
    starsMesh.scale.set(1000, 1000, 1000)
    starsMesh.name = '星辰'
    scene.add(starsMesh)
  }

  const createLight = (scene: THREE.Scene) => {
    const lightColor = new THREE.Color(0xffffff)
    const ambient = new THREE.AmbientLight(lightColor)
    ambient.name = '环境光'
    scene.add(ambient)

    const directions = [
      [0, 0, 1000],
      [0, 0, -1000],
      [1000, 0, 0],
      [-1000, 0, 0],
      [0, 1000, 0],
      [0, -1000, 0],
    ]

    directions.forEach((dir) => {
      const directionalLight = new THREE.DirectionalLight(lightColor)
      directionalLight.position.set(dir[0], dir[1], dir[2])
      scene.add(directionalLight)
    })
  }

  const createSphere = (scene: THREE.Scene, earthGroup: THREE.Group, data: CountryData[]) => {
    const config = configRef.current
    const sphereType = config?.sphereType || '粒子'

    if (sphereType === '粒子') {
      createSpotSphere(earthGroup)
    } else {
      createWBSphere(earthGroup, sphereType)
    }

    createVirus(earthGroup, data)
    scene.add(earthGroup)
    earthGroup.translateY(-8)
  }

  const createWBSphere = (earthGroup: THREE.Group, sphereType: string) => {
    const earthGeometry = new THREE.SphereGeometry(earthSize, 100, 100)
    const nightColor = new THREE.Color(0x999999)
    const dayColor = new THREE.Color(0x444444)

    const earthMaterial = new THREE.MeshPhongMaterial({
      map: new THREE.TextureLoader().load(sphereType === '白昼' ? earthImg : earthNightImg),
      color: sphereType === '白昼' ? dayColor : nightColor,
      normalScale: new THREE.Vector2(0, 5),
      normalMap: new THREE.TextureLoader().load(normalImg),
    })

    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial)
    earthMesh.name = '地球'
    earthGroup.add(earthMesh)
  }

  const createSpotSphere = (earthGroup: THREE.Group) => {
    const config = configRef.current
    const globeBufferGeometry = new THREE.SphereGeometry(earthSize - 3, 50, 50)
    const globeInnerMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(config?.sysColor[0] || '#7b52f7'),
      transparent: true,
      opacity: 0.4,
      fog: new THREE.Fog(0x050505, 2000, 3500),
    })

    const globeInnerMesh = new THREE.Mesh(globeBufferGeometry, globeInnerMaterial)
    earthGroup.add(globeInnerMesh)
    createSpot(earthGroup)
  }

  const createSpot = (earthGroup: THREE.Group) => {
    const config = configRef.current
    const img = new Image()
    img.src = earthGrayscale

    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.drawImage(img, 0, 0, img.width, img.height)
      const canData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const globeCloudBufferGeometry = new THREE.BufferGeometry()
      const globeCloudVerticesArray: THREE.Vector3[] = []

      for (let o = 0; o < canData.data.length; o += 4) {
        const r = (o / 4) % canvas.width
        const i = (o / 4 - r) / canvas.width
        if ((o / 4) % 2 === 1 && i % 2 === 1) {
          if (0 === canData.data[o]) {
            const n = r
            const longitude = (i / (canvas.height / 180) - 90) / -1
            const latitude = n / (canvas.width / 360) - 180
            const s = latLongToVector3(longitude, latitude, earthSize, 0.1)
            globeCloudVerticesArray.push(s)
          }
        }
      }

      const l = new Float32Array(3 * globeCloudVerticesArray.length)
      for (let o = 0; o < globeCloudVerticesArray.length; o++) {
        l[3 * o] = globeCloudVerticesArray[o].x
        l[3 * o + 1] = globeCloudVerticesArray[o].y
        l[3 * o + 2] = globeCloudVerticesArray[o].z
      }

      const positionVal = new THREE.BufferAttribute(l, 3)
      globeCloudBufferGeometry.setAttribute('position', positionVal)

      const globeCloudMaterial = new THREE.PointsMaterial({
        color: new THREE.Color(config?.sysColor[1] || '#c5b2ff'),
        fog: true,
        size: 1.5,
        transparent: false,
      })

      const d = new Float32Array(3 * globeCloudVerticesArray.length)
      const c: THREE.Color[] = []
      for (let o = 0; o < globeCloudVerticesArray.length; o++) {
        c[o] = new THREE.Color(config?.sysColor[1] || '#c5b2ff')
        d[3 * o] = c[o].r
        d[3 * o + 1] = c[o].g
        d[3 * o + 2] = c[o].b
      }

      const color_val = new THREE.BufferAttribute(d, 3)
      globeCloudBufferGeometry.setAttribute('color', color_val)

      const globeCloud = new THREE.Points(globeCloudBufferGeometry, globeCloudMaterial)
      globeCloud.name = 'globeCloud'
      earthGroup.add(globeCloud)
    }
  }

  const createVirus = (earthGroup: THREE.Group, data: CountryData[]) => {
    const colors = [
      new THREE.Color(0xf9b8b8),
      new THREE.Color(0xfe4242),
      new THREE.Color(0xff0000),
    ]
    const virSize = 4

    const list = JSON.parse(JSON.stringify(data))
    list.forEach((e: any) => {
      e.value >= 10000000 && (e.color = colors[2])
      e.value >= 500000 && e.value < 10000000 && (e.color = colors[1])
      e.value < 500000 && (e.color = colors[0])

      if (e.position) {
        const virusMaterial = new THREE.SpriteMaterial({
          color: e.color,
          map: new THREE.TextureLoader().load(virusImg),
          transparent: true,
          depthWrite: true,
          fog: true,
        })
        const Sprite = new THREE.Sprite(virusMaterial)
        Sprite.scale.set(virSize, virSize, 1)

        const lat = e.position[1]
        const lon = e.position[0]
        const s = latLongToVector3(lat, lon, earthSize, 1)
        Sprite.position.set(s.x, s.y, s.z)
        ;(Sprite as any).dotData = e
        Sprite.name = '病毒'
        earthGroup.add(Sprite)
      }
    })

    createRings(earthGroup)
  }

  const createRings = (earthGroup: THREE.Group) => {
    const config = configRef.current
    const color = config?.sysColor[0] || '#7b52f7'

    createEquatorSolidRing(earthGroup, earthSize + 20, color)
    createEquatorFlyline(earthGroup, earthSize + 30, color)
    createEquatorDottedLineRing(earthGroup, earthSize + 35)
    createSpikes(earthGroup, earthSize + 40, color)
    createUpDownRing(earthGroup, earthSize - 50, earthSize - 40, color)
    createExpandRing(earthGroup, color)
    createSphereGlow(earthGroup, color)
  }

  const createEquatorSolidRing = (earthGroup: THREE.Group, r: number, color: string) => {
    const ringGeometry = new THREE.RingGeometry(r - 2, r + 2, 100)
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color),
      opacity: 0.3,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      transparent: true,
    })
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial)
    ringMesh.rotation.x = 90 * Math.PI / 180
    earthGroup.add(ringMesh)
  }

  const createEquatorFlyline = (earthGroup: THREE.Group, r: number, color: string) => {
    const geometry = new THREE.BufferGeometry()
    const path = new THREE.Path()
    path.arc(0, 0, r, 0, Math.PI * 2)
    const points = path.getPoints(100)
    geometry.setFromPoints(points)

    const line = new MeshLine()
    line.setGeometry(geometry)

    const material = new MeshLineMaterial({
      color: new THREE.Color(color),
      lineWidth: 1,
      dashArray: 0.5,
      dashRatio: 0.5,
      transparent: true,
    })

    const flylineMesh = new THREE.Mesh(line.geometry, material)
    flylineMesh.rotation.x = 90 * Math.PI / 180
    flylineMeshRef.current = flylineMesh
    earthGroup.add(flylineMesh)
  }

  const createEquatorDottedLineRing = (earthGroup: THREE.Group, r: number) => {
    const positions: number[] = []
    const ringPointGeometry = new THREE.BufferGeometry()
    const pointNum = 50
    const ringPointAngle = (2 * Math.PI) / pointNum

    for (let o = 0; o < 500; o++) {
      const n = new THREE.Vector3()
      n.x = r * Math.cos(ringPointAngle * o)
      n.y = 0
      n.z = r * Math.sin(ringPointAngle * o)
      positions.push(n.x, n.y, n.z)
    }

    ringPointGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))

    const config = configRef.current
    const ringPointMaterial = new THREE.PointsMaterial({
      size: 3,
      transparent: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })

    const dotLineRingMesh = new THREE.Points(ringPointGeometry, ringPointMaterial)
    dotLineRingMesh.name = '赤道虚线'
    dotLineRingMeshRef.current = dotLineRingMesh
    earthGroup.add(dotLineRingMesh)
  }

  const createSpikes = (earthGroup: THREE.Group, spikeRadius: number, color: string) => {
    const spikesVerticesArray: THREE.Vector3[] = []
    const spikesObject = new THREE.Group()
    spikesObject.name = '赤道尖刺'
    earthGroup.add(spikesObject)

    const spikeNum = 400
    const o = (2 * Math.PI) / spikeNum

    for (let s = 0; s < spikeNum; s++) {
      const r = new THREE.Vector3()
      r.x = spikeRadius * Math.cos(o * s)
      r.y = 0
      r.z = spikeRadius * Math.sin(o * s)
      r.normalize()
      r.multiplyScalar(spikeRadius)

      const i = r.clone()
      if (s % 10 === 1) {
        i.multiplyScalar(1.1)
      } else {
        i.multiplyScalar(1.05)
      }

      spikesVerticesArray.push(r)
      spikesVerticesArray.push(i)
    }

    const n = new Float32Array(3 * spikesVerticesArray.length)
    for (let s = 0; s < spikesVerticesArray.length; s++) {
      n[3 * s] = spikesVerticesArray[s].x
      n[3 * s + 1] = spikesVerticesArray[s].y
      n[3 * s + 2] = spikesVerticesArray[s].z
    }

    const spikesMaterial = new THREE.LineBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: 0.5,
    })

    const spikesBufferGeometry = new THREE.BufferGeometry()
    spikesBufferGeometry.setAttribute('position', new THREE.BufferAttribute(n, 3))

    const spikesMesh = new THREE.LineSegments(spikesBufferGeometry, spikesMaterial)
    spikesObject.add(spikesMesh)
  }

  const createUpDownRing = (earthGroup: THREE.Group, r1: number, r2: number, color: string) => {
    const ringsObject = new THREE.Group()
    ringsObject.name = '南北极环'
    earthGroup.add(ringsObject)

    const a = new THREE.RingGeometry(r1, r1 - 2, 100)
    const ringsOuterMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const o = new THREE.Mesh(a, ringsOuterMaterial)
    o.rotation.x = 90 * Math.PI / 180
    const r = o.clone()
    o.position.y = 95
    r.position.y = -95
    ringsObject.add(o)
    ringsObject.add(r)

    const t = new THREE.RingGeometry(r2, r2 - 2, 100)
    const ringsInnerMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const i = new THREE.Mesh(t, ringsInnerMaterial)
    i.rotation.x = 90 * Math.PI / 180
    const n = i.clone()
    i.position.y = 100
    n.position.y = -100
    ringsObject.add(i)
    ringsObject.add(n)
  }

  const createExpandRing = (earthGroup: THREE.Group, color: string) => {
    const ringMaterial = new THREE.MeshBasicMaterial({
      map: new THREE.TextureLoader().load(ringImg),
      color: new THREE.Color(color),
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const ringGeometry = new THREE.PlaneGeometry(earthSize * 2, earthSize * 2, 10, 10)
    const expandRingMesh = new THREE.Mesh(ringGeometry, ringMaterial)
    expandRingMesh.name = '放大环'
    expandRingMesh.rotation.x = 90 * Math.PI / 180
    expandRingMeshRef.current = expandRingMesh
    earthGroup.add(expandRingMesh)
  }

  const createSphereGlow = (earthGroup: THREE.Group, color: string) => {
    const glowMaterial = new THREE.SpriteMaterial({
      map: new THREE.TextureLoader().load(earthGlowImg),
      color: new THREE.Color(color),
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const glowSprite = new THREE.Sprite(glowMaterial)
    glowSprite.scale.set(earthSize * 3.2, earthSize * 3.2, 1)
    earthGroup.add(glowSprite)
  }

  const createOrbitControls = (camera: THREE.Camera, renderer: THREE.WebGLRenderer) => {
    const config = configRef.current
    const orbitControls = new OrbitControls(camera, renderer.domElement)
    orbitControls.autoRotate = config?.autoRotate || true
    orbitControls.enableRotate = config?.isDrag !== false
    orbitControls.enableZoom = config?.isZoom !== false
    orbitControls.autoRotateSpeed = (config?.rotateSpeed || 10) / 10
    orbitControls.enablePan = false
    orbitControls.enableDamping = true
    orbitControls.dampingFactor = 0.05
    orbitControls.minDistance = 250
    orbitControls.maxDistance = 400
    orbitControlsRef.current = orbitControls
  }

  const createExpandRingAnimation = () => {
    if (!expandRingMeshRef.current) return

    if (!gsap.isTweening(expandRingMeshRef.current.scale)) {
      gsap.fromTo(
        expandRingMeshRef.current.scale,
        { x: 1, y: 1 },
        { x: 2.7, y: 2.7, duration: 1.5 }
      )
      gsap.fromTo(
        expandRingMeshRef.current.material,
        { opacity: 1 },
        { opacity: 0, duration: 1.5 }
      )
    }
  }

  const render = (scene: THREE.Scene, camera: THREE.Camera, renderer: THREE.WebGLRenderer) => {
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate)

      if (sphereDivRef.current) {
        sphereDivRef.current.addEventListener('mousemove', onMousemove, false)
      }

      if (orbitControlsRef.current) {
        orbitControlsRef.current.update()
      }

      if (dotLineRingMeshRef.current) {
        dotLineRingMeshRef.current.rotation.y += 5
      }
      if (flylineMeshRef.current) {
        flylineMeshRef.current.rotation.z -= 0.15
      }

      createExpandRingAnimation()
      renderer.render(scene, camera)
    }

    animate()
  }

  const onMousemove = (e: MouseEvent) => {
    if (!sphereDivRef.current || !cameraRef.current || !sceneRef.current) return

    const dom = sphereDivRef.current
    const width = dom.clientWidth
    const height = dom.clientHeight

    mouse.current.x = (e.offsetX / width) * 2 - 1
    mouse.current.y = -(e.offsetY / height) * 2 + 1

    raycaster.current.setFromCamera(mouse.current, cameraRef.current)
    const intersects = raycaster.current.intersectObjects(sceneRef.current.children, true)

    const config = configRef.current
    if (intersects.length !== 0 && intersects[0].object.name === '病毒') {
      if (config?.isTag) {
        setCurrentPointData((intersects[0].object as any).dotData || {})
      }
      dom.style.cursor = 'pointer'
      setPosition({
        x: e.pageX + 20 + 'px',
        y: e.pageY + 'px',
      })
    } else {
      setCurrentPointData({})
      dom.style.cursor = 'move'
    }
  }

  const onWindowResize = () => {
    if (cameraRef.current && rendererRef.current && sphereDivRef.current) {
      cameraRef.current.aspect = window.innerWidth / window.innerHeight
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(window.innerWidth, window.innerHeight)
    }

    if (sphereData.length > 0) {
      initEchart(sphereData, allData)
    }

    if (histogramChartRef.current) {
      setTimeout(() => {
        histogramChartRef.current?.resize()
      }, 100)
    }
  }

  const sortFun = (arr: any[]) => {
    return [...arr].sort((a, b) => Number(b.value) - Number(a.value))
  }

  const initEchart = (data: CountryData[], allDataVal: AllData) => {
    const sortList = sortFun(data)
    histogramChartFun(sortList.slice(0, sliceNum))

    if (allDataVal.othertotal) {
      setCertain(Number(allDataVal.othertotal.certain || 0))
      setAddcure(Number(allDataVal.othertotal.recure || 0))
      setAddDie(Number(allDataVal.othertotal.die || 0))
    }
  }

  const histogramChartFun = (list: any[]) => {
    if (!histogramDivRef.current) return

    if (histogramChartRef.current) {
      histogramChartRef.current.dispose()
    }

    histogramChartRef.current = echarts.init(histogramDivRef.current)

    const option: echarts.EChartsOption = {
      backgroundColor: '',
      title: {
        text: `累计确诊前${sliceNum}国家`,
        left: 'center',
        top: '3%',
        textStyle: {
          color: '#fff',
        },
      },
      grid: {
        top: '0%',
        left: '25%',
        right: '5%',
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
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        backgroundColor: 'rgba(0,0,0,.5)',
        textStyle: {
          color: '#fff',
          fontWeight: 'bolder',
        },
        borderWidth: 0,
      },
      series: [
        {
          data: [],
          type: 'bar',
          animationDuration: 2000,
          animationEasing: 'cubicInOut',
          showBackground: true,
          backgroundStyle: {
            color: sysBackgroundColor,
          },
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 1, 1, 1, [
              {
                offset: 0,
                color: dvColor[0] || '#7b52f7',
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

    histogramChartRef.current.setOption(option)
  }

  const getLocationMsg = () => {
    if (dataType === '在线') {
      const jsonpUrl = import.meta.env.VITE_APP_3 || ''
      jsonp(jsonpUrl, (res: any) => {
        setUserMsg(res)
        getProvinceData()
      })
    } else {
      setUserMsg(tempIpData)
      getProvinceData()
    }
  }

  const getProvinceData = () => {
    const pro = userMsg.pro
    let ePro = ''

    if (dataType === '在线') {
      allData.list?.forEach((l: any) => {
        if (pro.search(l.name) >= 0) {
          ePro = l.ename
        }
      })

      jsonp(
        import.meta.env.VITE_APP_5 || '',
        (res: any) => {
          setCurrentProvinceData(res.data)
        },
        'val1',
        `mod=province&province=${ePro}`
      )
    } else {
      setCurrentProvinceData(tempProvinceData.data)
    }
  }

  const provinceAnalyze = () => {
    setIsProvinceEchartDrawer(true)
  }

  const openPreview = async () => {
    setIsLoading(true)

    const tempData = JSON.parse(JSON.stringify(currentProvinceData))
    const currentDate = currentProvinceData.cachetime?.split(' ')[0] || ''

    const wordData: any = {
      wordName: '',
      hasCityData: true,
      currentDate: currentDate,
      version: PK.version,
      currentCityData: {},
      overviewData: {
        name: tempData.province,
        contotal: tempData.contotal,
        econNum: tempData.econNum,
        curetotal: tempData.curetotal,
        deathtotal: tempData.deathtotal,
        conadd: tempData.conadd ? tempData.conadd : 0,
      },
      tabData: [],
      sourceUrl: window.location.href,
    }

    tempData.city?.forEach((c: any, index: number) => {
      c.index = index + 1
      wordData.tabData.push(c)
      if (userMsg.city?.search(c.name) !== -1) {
        wordData.hasCityData = true
        wordData.currentCityData = c
        wordData.wordName = c.name
      }
    })

    if (!wordData.wordName) {
      wordData.hasCityData = false
      wordData.wordName = wordData.overviewData.name
    }

    try {
      const res = await getWordBlob('docx/word.docx', wordData)
      setIsLoading(false)
      setReportData({
        fileName: wordData.wordName + '疫情报告.docx',
        blobData: res as Blob,
      })
      setIsReport(true)
    } catch (error) {
      setIsLoading(false)
      console.error('生成报告失败:', error)
    }
  }

  const changeSetData = (type: string, setData: SetData) => {
    if (type === 'sphereType') {
      destroyScene()
      init(sphereData)
    } else if (type === 'autoRotate' && orbitControlsRef.current) {
      orbitControlsRef.current.autoRotate = setData.autoRotate
    } else if (type === 'isDrag' && orbitControlsRef.current) {
      orbitControlsRef.current.enableRotate = setData.isDrag
    } else if (type === 'isZoom' && orbitControlsRef.current) {
      orbitControlsRef.current.enableZoom = setData.isZoom
    } else if (type === 'rotateSpeed' && orbitControlsRef.current) {
      orbitControlsRef.current.autoRotateSpeed = setData.rotateSpeed / 10
    } else if (type === 'dataType') {
      window.location.reload()
    }
  }

  const destroyScene = () => {
    if (earthGroupRef.current) {
      earthGroupRef.current.translateY(8)
      clearGroup(earthGroupRef.current)
    }
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current)
    }
    if (rendererRef.current) {
      rendererRef.current.forceContextLoss()
      rendererRef.current.dispose()
    }
    if (sceneRef.current) {
      sceneRef.current.clear()
    }
    if (sphereDivRef.current) {
      sphereDivRef.current.innerHTML = ''
    }

    sceneRef.current = null
    cameraRef.current = null
    orbitControlsRef.current = null
    rendererRef.current = null
  }

  const clearGroup = (group: THREE.Group) => {
    const clearCache = (item: any) => {
      item.geometry?.dispose()
      item.material?.dispose()
    }

    const removeObj = (obj: any) => {
      const arr = obj.children?.filter((x: any) => x) || []
      arr.forEach((item: any) => {
        if (item.children?.length) {
          removeObj(item)
        } else {
          clearCache(item)
          item.clear?.()
        }
      })
      obj.clear?.()
    }

    removeObj(group)
  }

  useEffect(() => {
    judgeDevice()

    return () => {
      destroyScene()
      if (histogramChartRef.current) {
        histogramChartRef.current.dispose()
      }
      window.removeEventListener('resize', onWindowResize)
    }
  }, [judgeDevice])

  useEffect(() => {
    if (allData.times) {
      getLocationMsg()
    }
  }, [allData])

  return (
    <div className="sphere-container">
      <Spin spinning={isLoading} tip="数据加载中...">
        <div className="top-div">
          <div className="name-div" style={{ backgroundColor: sysBackgroundColor }}>
            <div className="sys-name">疫情可视化</div>
          </div>
          <div className="sys-msg" style={{ backgroundColor: sysBackgroundColor }}>
            <span>
              {dataType}数据截止{allData.mtime}
            </span>
          </div>
        </div>

        <div ref={sphereDivRef} id="sphereDiv" />

        <div className="sphereDataDiv">
          <p>累计确诊前{sliceNum}国家</p>
          <div className="histogramDivDiv">
            <div ref={histogramDivRef} id="histogramDiv" />
          </div>
        </div>

        <div className="set-div">
          <SettingOutlined
            style={{ fontSize: 40, color: '#777777', cursor: 'pointer' }}
            onClick={() => setIsDrawer(true)}
          />
        </div>

        <div className="numDiv">
          <div className="addconDiv" style={{ backgroundColor: sysBackgroundColor }}>
            <div className="tit">全球现存确诊</div>
            <AddNumber value={certain} time={10} thousandSign />
            <div className="day-tit">今日{othertotal.certain_inc}</div>
          </div>
          <div className="addcureDiv" style={{ backgroundColor: sysBackgroundColor }}>
            <div className="tit">全球累计治愈</div>
            <AddNumber value={addcure} time={10} thousandSign />
            <div className="day-tit">今日{othertotal.recure_inc}</div>
          </div>
          <div className="addDieDiv" style={{ backgroundColor: sysBackgroundColor }}>
            <div className="tit">全球累计死亡</div>
            <AddNumber value={addDie} time={10} thousandSign />
            <div className="day-tit">今日{othertotal.die_inc}</div>
          </div>
        </div>

        <div className="btn-div">
          <Button
            className="btn"
            style={{ backgroundColor: dvColor[0] || '#7b52f7', borderColor: dvColor[0] || '#7b52f7', color: '#fff' }}
            onClick={() => setIsSphere(true)}
          >
            <UnorderedListOutlined style={{ marginRight: 10 }} />
            全球数据
          </Button>
          <Button
            className="btn"
            style={{ backgroundColor: dvColor[0] || '#7b52f7', borderColor: dvColor[0] || '#7b52f7', color: '#fff' }}
            onClick={() => setIsChina(true)}
          >
            <UnorderedListOutlined style={{ marginRight: 10 }} />
            国内数据
          </Button>
          <Button
            className="btn"
            style={{ backgroundColor: dvColor[0] || '#7b52f7', borderColor: dvColor[0] || '#7b52f7', color: '#fff' }}
            onClick={() => setIsEchart(true)}
          >
            <BarChartOutlined style={{ marginRight: 10 }} />
            国内分析
          </Button>
          <Button
            className="btn"
            style={{ backgroundColor: dvColor[0] || '#7b52f7', borderColor: dvColor[0] || '#7b52f7', color: '#fff' }}
            onClick={provinceAnalyze}
          >
            <BarChartOutlined style={{ marginRight: 10 }} />
            省内分析
          </Button>
          <Button
            className="btn"
            style={{ backgroundColor: dvColor[0] || '#7b52f7', borderColor: dvColor[0] || '#7b52f7', color: '#fff' }}
            onClick={openPreview}
          >
            <img src={wordImg} alt="word" style={{ height: 20, marginRight: 10 }} />
            生成报告
          </Button>
        </div>

        <PointMsg
          dvColor={dvColor}
          position={position}
          currentPointData={currentPointData}
        />

        <SetDrawer
          isDrawer={isDrawer}
          onClose={() => setIsDrawer(false)}
          onChangeSetData={changeSetData}
        />

        <SphereTabDrawer
          dvColor={dvColor}
          isSphere={isSphere}
          sphereData={sphereData}
          onClose={() => setIsSphere(false)}
        />

        <ChinaTabDrawer
          dvColor={dvColor}
          allData={allData as any}
          isChina={isChina}
          list={allData.list || []}
          onClose={() => setIsChina(false)}
        />

        <ChinaEchartDrawer
          dvColor={dvColor}
          sphereData={sphereData}
          daily={allData.add_daily || {}}
          jwsrTop={allData.jwsrTop || []}
          historylist={allData.historylist || []}
          isEchart={isEchart}
          allData={allData as any}
          onClose={() => setIsEchart(false)}
        />

        <ProvinceEchartDrawer
          dvColor={dvColor}
          isProvinceEchartDrawer={isProvinceEchartDrawer}
          currentProvinceData={currentProvinceData}
          onClose={() => setIsProvinceEchartDrawer(false)}
        />

        <ReportDrawer
          dvColor={dvColor}
          isReport={isReport}
          reportData={reportData}
          onClose={() => setIsReport(false)}
        />
      </Spin>
    </div>
  )
}

export default Sphere
