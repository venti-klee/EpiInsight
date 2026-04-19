import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { MeshLine, MeshLineMaterial } from 'three.meshline';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import gsap from 'gsap';
import * as echarts from 'echarts';
import { Button, Drawer, Spin, Icon } from 'antd';
import { SettingOutlined, CloseOutlined, ListOutlined, BarChartOutlined, ReloadOutlined } from '@ant-design/icons';
import './Sphere.scss';
import countryPosition from '../assets/json/countryPosition.json';
import tempData from '../assets/json/tempWorldData.json';
import tempProvinceData from '../assets/json/tempProvinceData.json';
import tempIpData from '../assets/json/tempIpData.json';
import PK from '../../package.json';
import { AllData, CountryData, ProvinceData, UserMsg, Config } from '../types';

// 图片资源
const universeImg = require('../assets/img/universe.jpg');
const starImg = require('../assets/img/star.jpg');
const earthImg = require('../assets/img/earth.jpg');
const earthNightImg = require('../assets/img/earthNight.jpg');
const ringImg = require('../assets/img/ring_explosion.jpg');
const earthGlowImg = require('../assets/img/earth-glow.jpg');
const normalImg = require('../assets/img/earthNormal.jpg');
const virusImg = require('../assets/img/virus1.png');
const earthGrayscale = require('../assets/img/map_inverted.png');
const wordImg = require('../assets/img/word.png');
const xlsxImg = require('../assets/img/xlsx.png');
const onImg = require('../assets/img/on.png');
const offImg = require('../assets/img/off.png');
const lzImg = require('../assets/img/lz.png');
const hyImg = require('../assets/img/hy.png');
const bzImg = require('../assets/img/bz.png');

// 默认配置
const defaultConfig: Config = {
  sphereType: '粒子',
  isDrag: true,
  isZoom: true,
  isTag: true,
  autoRotate: true,
  rotateSpeed: 10,
  sysVer: PK.version,
  dataType: '离线',
  sysColor: ['#7b52f7', '#c5b2ff'],
};

const Sphere: React.FC = () => {
  // Three.js 相关引用
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const orbitControlsRef = useRef<OrbitControls | null>(null);
  const earthGroupRef = useRef<THREE.Group>(new THREE.Group());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  
  // 动画相关
  const animationIdRef = useRef<number>(0);
  const histogramChartRef = useRef<echarts.ECharts | null>(null);
  
  // DOM 引用
  const sphereDivRef = useRef<HTMLDivElement>(null);
  const histogramDivRef = useRef<HTMLDivElement>(null);
  
  // 状态
  const [isLoading, setIsLoading] = useState(false);
  const [mobileDiv, setMobileDiv] = useState(true);
  const [isSphere, setIsSphere] = useState(false);
  const [isChina, setIsChina] = useState(false);
  const [isEchart, setIsEchart] = useState(false);
  const [isReport, setIsReport] = useState(false);
  const [isDrawer, setIsDrawer] = useState(false);
  const [isProvinceEchartDrawer, setIsProvinceEchartDrawer] = useState(false);
  
  // 数据状态
  const [allData, setAllData] = useState<AllData>({} as AllData);
  const [sphereData, setSphereData] = useState<CountryData[]>([]);
  const [currentPointData, setCurrentPointData] = useState<CountryData>({} as CountryData);
  const [position, setPosition] = useState({ x: '', y: '' });
  const [certain, setCertain] = useState(0);
  const [addcure, setAddcure] = useState(0);
  const [addDie, setAddDie] = useState(0);
  const [userMsg, setUserMsg] = useState<UserMsg>({} as UserMsg);
  const [currentProvinceData, setCurrentProvinceData] = useState<ProvinceData>({} as ProvinceData);
  const [reportData, setReportData] = useState({ blobData: null as any, fileName: null as any });
  const [dataType, setDataType] = useState<string | null>(null);
  
  // 配置状态
  const [dvColor, setDvColor] = useState<string[]>([]);
  const [sysBackgroundColor, setSysBackgroundColor] = useState('rgb(255, 255, 255, .1)');
  const [sliceNum] = useState(50);
  const [earthSize] = useState(100);
  
  // 其他引用
  const dotLineRingMeshRef = useRef<THREE.Points | null>(null);
  const flylineMeshRef = useRef<THREE.Mesh | null>(null);
  const expandRingMeshRef = useRef<THREE.Mesh | null>(null);

  // 初始化配置
  useEffect(() => {
    sysConfig();
    judgeDevice();
  }, []);

  // 监听 allData 变化
  useEffect(() => {
    if (allData.times) {
      getLocationMsg();
    }
  }, [allData]);

  // 系统配置
  const sysConfig = useCallback(() => {
    let config = sessionStorage.getItem('config');
    if (config) {
      const parsedConfig = JSON.parse(config) as Config;
      const cuVer = PK.version;
      const ssVer = parsedConfig.sysVer;
      const isUpDate = cuVer !== ssVer;
      
      if (isUpDate) {
        sessionStorage.removeItem('config');
        sessionStorage.setItem('config', JSON.stringify(defaultConfig));
        setDvColor(defaultConfig.sysColor);
        setDataType(defaultConfig.dataType);
      } else {
        setDvColor(parsedConfig.sysColor);
        setDataType(parsedConfig.dataType);
      }
    } else {
      sessionStorage.setItem('config', JSON.stringify(defaultConfig));
      setDvColor(defaultConfig.sysColor);
      setDataType(defaultConfig.dataType);
    }
  }, []);

  // 判断设备
  const judgeDevice = useCallback(() => {
    const isMobile = navigator.userAgent.match(
      /(phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone)/i
    );
    
    if (isMobile) {
      alert('当前项目暂未适配移动端，请在 PC 端打开！');
    } else {
      setMobileDiv(false);
      const config = sessionStorage.getItem('config');
      if (config) {
        const parsedConfig = JSON.parse(config) as Config;
        setDvColor(parsedConfig.sysColor);
      }
      getCOVID19Data();
    }
  }, []);

  // 获取疫情数据
  const getCOVID19Data = useCallback(() => {
    setIsLoading(true);
    const config = sessionStorage.getItem('config');
    const currentDataType = config ? JSON.parse(config).dataType : '离线';
    setDataType(currentDataType);
    
    if (currentDataType === '在线') {
      // 在线数据获取（API 已失效，使用离线数据）
      console.log('使用 tempData 数据');
      setAllData(tempData.data as AllData);
      structureData(tempData.data as AllData);
      setIsLoading(false);
    } else {
      console.log('使用 tempData 数据');
      setAllData(tempData.data as AllData);
      structureData(tempData.data as AllData);
      setIsLoading(false);
    }
  }, []);

  // 构造球体数据
  const structureData = useCallback((COVID19Data: AllData) => {
    const worldlist = JSON.parse(JSON.stringify(COVID19Data.worldlist)) as CountryData[];
    
    worldlist.forEach((w: CountryData) => {
      for (const key in countryPosition) {
        if (w.name === key) {
          w.position = (countryPosition as any)[key];
        }
      }
      w.value = Number(w.value);
      w.deathNum = Number(w.deathNum);
      w.cureNum = Number(w.cureNum);
    });
    
    setSphereData(worldlist);
    
    // 国内省份数据类型转换
    const updatedAllData = { ...COVID19Data };
    updatedAllData.list.forEach((l: ProvinceData) => {
      l.value = Number(l.value);
      l.econNum = Number(l.econNum);
      l.deathNum = Number(l.deathNum);
      l.cureNum = Number(l.cureNum);
      l.asymptomNum = Number(l.asymptomNum);
      l.jwsrNum = Number(l.jwsrNum);
      
      if (l.city.length !== 0) {
        l.city.forEach((c: any) => {
          c.conNum = Number(c.conNum);
          c.econNum = Number(c.econNum);
          c.deathNum = Number(c.deathNum);
          c.cureNum = Number(c.cureNum);
          c.asymptomNum = Number(c.asymptomNum);
          c.zerodays = Number(c.zerodays);
        });
      }
    });
    
    setAllData(updatedAllData);
    
    // 初始化 Three.js 和图表
    init(worldlist);
    setTimeout(() => {
      initEchart(worldlist);
    }, 500);
  }, [earthSize]);

  // 初始化 Three.js 场景
  const init = useCallback((data: CountryData[]) => {
    if (!sphereDivRef.current) return;
    
    const dom = sphereDivRef.current;
    const width = dom.clientWidth;
    const height = dom.clientHeight;
    
    // 创建场景
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    
    // 创建相机
    const camera = new THREE.PerspectiveCamera(45, width / height, 1, 1000);
    camera.position.set(0, 50, 350);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;
    
    // 创建渲染器
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    renderer.setClearColor(0x000000, 0.1);
    renderer.setSize(width, height);
    dom.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    
    // 创建地球组
    const earthGroup = new THREE.Group();
    earthGroup.name = '地球组';
    earthGroupRef.current = earthGroup;
    
    // 创建宇宙、星辰、光源、球体
    createUniverse(scene);
    createStars(scene);
    createLight(scene);
    createSphere(data, earthGroup);
    createOrbitControls(camera, renderer);
    render(scene, camera, renderer);
    
    // 窗口大小变化监听
    window.addEventListener('resize', onWindowResize);
  }, [earthSize, dvColor]);

  // 创建宇宙
  const createUniverse = useCallback((scene: THREE.Scene) => {
    const universeGeometry = new THREE.SphereGeometry(500, 100, 100);
    const universeMaterial = new THREE.MeshLambertMaterial({
      map: new THREE.TextureLoader().load(universeImg),
      side: THREE.DoubleSide,
    });
    const universeMesh = new THREE.Mesh(universeGeometry, universeMaterial);
    universeMesh.name = '宇宙';
    scene.add(universeMesh);
  }, []);

  // 创建星辰
  const createStars = useCallback((scene: THREE.Scene) => {
    const positions: number[] = [];
    const colors: number[] = [];
    const starsGeometry = new THREE.BufferGeometry();
    
    for (let i = 0; i < 1000; i++) {
      const vertex = new THREE.Vector3();
      vertex.x = Math.random() * 2 - 1;
      vertex.y = Math.random() * 2 - 1;
      vertex.z = Math.random() * 2 - 1;
      positions.push(vertex.x, vertex.y, vertex.z);
      
      const color = new THREE.Color();
      color.setRGB(255, 255, 255);
      colors.push(color.r, color.g, color.b);
    }
    
    starsGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );
    starsGeometry.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(colors, 3)
    );
    
    const starsMaterial = new THREE.PointsMaterial({
      map: new THREE.TextureLoader().load(starImg),
      size: 4,
      blending: THREE.AdditiveBlending,
      fog: true,
      depthTest: false,
    });
    
    const starsMesh = new THREE.Points(starsGeometry, starsMaterial);
    starsMesh.scale.set(1000, 1000, 1000);
    starsMesh.name = '星辰';
    scene.add(starsMesh);
  }, []);

  // 创建光源
  const createLight = useCallback((scene: THREE.Scene) => {
    const lightColor = new THREE.Color(0xffffff);
    const ambient = new THREE.AmbientLight(lightColor);
    ambient.name = '环境光';
    scene.add(ambient);
    
    const directionalLight1 = new THREE.DirectionalLight(lightColor);
    directionalLight1.position.set(0, 0, 1000);
    scene.add(directionalLight1);
    
    const directionalLight2 = new THREE.DirectionalLight(lightColor);
    directionalLight2.position.set(0, 0, -1000);
    scene.add(directionalLight2);
    
    const directionalLight3 = new THREE.DirectionalLight(lightColor);
    directionalLight3.position.set(1000, 0, 0);
    scene.add(directionalLight3);
    
    const directionalLight4 = new THREE.DirectionalLight(lightColor);
    directionalLight4.position.set(-1000, 0, 0);
    scene.add(directionalLight4);
    
    const directionalLight5 = new THREE.DirectionalLight(lightColor);
    directionalLight5.position.set(0, 1000, 0);
    scene.add(directionalLight5);
    
    const directionalLight6 = new THREE.DirectionalLight(lightColor);
    directionalLight6.position.set(0, -1000, 0);
    scene.add(directionalLight6);
  }, []);

  // 创建球体
  const createSphere = useCallback((data: CountryData[], earthGroup: THREE.Group) => {
    const config = sessionStorage.getItem('config');
    const sphereType = config ? JSON.parse(config).sphereType : '粒子';
    
    if (sphereType === '粒子') {
      createSpotSphere(earthGroup);
    } else {
      createWBSphere(sphereType, earthGroup);
    }
    
    earthGroup.name = '地球组';
    createVirus(data, earthGroup);
    sceneRef.current?.add(earthGroup);
    earthGroup.translateY(-8);
  }, [earthSize, dvColor]);

  // 创建白昼黑夜球体
  const createWBSphere = useCallback((sphereType: string, earthGroup: THREE.Group) => {
    const earthGeometry = new THREE.SphereGeometry(earthSize, 100, 100);
    const nightColor = new THREE.Color(0x999999);
    const dayColor = new THREE.Color(0x444444);
    
    const earthMaterial = new THREE.MeshPhongMaterial({
      map: new THREE.TextureLoader().load(
        sphereType === '白昼' ? earthImg : earthNightImg
      ),
      color: sphereType === '白昼' ? dayColor : nightColor,
      normalScale: new THREE.Vector2(0, 5),
      normalMap: new THREE.TextureLoader().load(normalImg),
    });
    
    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    earthMesh.name = '地球';
    earthGroup.add(earthMesh);
  }, [earthSize]);

  // 创建斑点球体
  const createSpotSphere = useCallback((earthGroup: THREE.Group) => {
    const globeBufferGeometry = new THREE.SphereGeometry(earthSize - 3, 50, 50);
    const globeInnerMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(dvColor[0] || '#7b52f7'),
      transparent: true,
      opacity: 0.4,
      fog: new THREE.Fog(0x050505, 2000, 3500),
    });
    
    const globeInnerMesh = new THREE.Mesh(globeBufferGeometry, globeInnerMaterial);
    earthGroup.add(globeInnerMesh);
    createSpot(earthGroup);
  }, [earthSize, dvColor]);

  // 创建球面斑点
  const createSpot = useCallback((earthGroup: THREE.Group) => {
    const img = new Image();
    img.src = earthGrayscale;
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      ctx.drawImage(img, 0, 0, img.width, img.height);
      const canData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const globeCloudBufferGeometry = new THREE.BufferGeometry();
      const globeCloudVerticesArray: THREE.Vector3[] = [];
      let o = 0;
      
      for (o = 0; o < canData.data.length; o += 4) {
        const r = (o / 4) % canvas.width;
        const i = Math.floor((o / 4 - r) / canvas.width);
        
        if ((o / 4) % 2 === 1 && i % 2 === 1) {
          if (0 === canData.data[o]) {
            const n = r;
            const longitude = ((i / (canvas.height / 180) - 90) / -1);
            const latitude = n / (canvas.width / 360) - 180;
            const s = latLongToVector3(longitude, latitude, earthSize, 0.1);
            globeCloudVerticesArray.push(s);
          }
        }
      }
      
      const l = new Float32Array(3 * globeCloudVerticesArray.length);
      for (o = 0; o < globeCloudVerticesArray.length; o++) {
        l[3 * o] = globeCloudVerticesArray[o].x;
        l[3 * o + 1] = globeCloudVerticesArray[o].y;
        l[3 * o + 2] = globeCloudVerticesArray[o].z;
      }
      
      const positionVal = new THREE.BufferAttribute(l, 3);
      globeCloudBufferGeometry.setAttribute('position', positionVal);
      
      const globeCloudMaterial = new THREE.PointsMaterial({
        color: new THREE.Color(dvColor[1] || '#c5b2ff'),
        fog: true,
        size: 1.5,
        transparent: false,
      });
      
      const d = new Float32Array(3 * globeCloudVerticesArray.length);
      const c: THREE.Color[] = [];
      for (o = 0; o < globeCloudVerticesArray.length; o++) {
        c[o] = new THREE.Color(dvColor[1] || '#c5b2ff');
        d[3 * o] = c[o].r;
        d[3 * o + 1] = c[o].g;
        d[3 * o + 2] = c[o].b;
      }
      
      const color_val = new THREE.BufferAttribute(d, 3);
      globeCloudBufferGeometry.setAttribute('color', color_val);
      
      const globeCloud = new THREE.Points(
        globeCloudBufferGeometry,
        globeCloudMaterial
      );
      globeCloud.name = 'globeCloud';
      earthGroup.add(globeCloud);
    };
  }, [earthSize, dvColor]);

  // 经纬度坐标变换
  const latLongToVector3 = useCallback((e: number, a: number, t: number, o: number) => {
    const r = (e * Math.PI) / 180;
    const i = ((a - 180) * Math.PI) / 180;
    const n = -(t + o) * Math.cos(r) * Math.cos(i);
    const s = (t + o) * Math.sin(r);
    const l = (t + o) * Math.cos(r) * Math.sin(i);
    return new THREE.Vector3(n, s, l);
  }, []);

  // 创建病毒
  const createVirus = useCallback((data: CountryData[], earthGroup: THREE.Group) => {
    const colors = [
      new THREE.Color(0xf9b8b8),
      new THREE.Color(0xfe4242),
      new THREE.Color(0xff0000),
    ];
    const virSize = 4;
    const list = JSON.parse(JSON.stringify(data)) as CountryData[];
    
    list.forEach((e: CountryData) => {
      if (e.value >= 10000000) {
        e.color = colors[2].getStyle();
      } else if (e.value >= 500000 && e.value < 10000000) {
        e.color = colors[1].getStyle();
      } else {
        e.color = colors[0].getStyle();
      }
      
      if (e.position) {
        const virusMaterial = new THREE.SpriteMaterial({
          color: new THREE.Color(e.color),
          map: new THREE.TextureLoader().load(virusImg),
          transparent: true,
          depthWrite: true,
          fog: true,
        });
        
        const Sprite = new THREE.Sprite(virusMaterial);
        Sprite.scale.set(virSize, virSize, 1);
        
        const lat = e.position[1];
        const lon = e.position[0];
        const s = latLongToVector3(lat, lon, earthSize, 1);
        Sprite.position.set(s.x, s.y, s.z);
        (Sprite as any).dotData = e;
        Sprite.name = '病毒';
        earthGroup.add(Sprite);
      }
    });
    
    createRings(earthGroup);
  }, [earthSize, dvColor, latLongToVector3]);

  // 创建环
  const createRings = useCallback((earthGroup: THREE.Group) => {
    createEquatorSolidRing(earthGroup, earthSize + 20);
    createEquatorFlyline(earthGroup, earthSize + 30);
    createEquatorDottedLineRing(earthGroup, earthSize + 35);
    createSpikes(earthGroup, earthSize + 40);
    createUpDownRing(earthGroup, earthSize - 50, earthSize - 40);
    createExpandRing(earthGroup);
    createSphereGlow(earthGroup);
  }, [earthSize, dvColor]);

  // 创建赤道实线环
  const createEquatorSolidRing = useCallback((earthGroup: THREE.Group, r: number) => {
    const ringGeometry = new THREE.RingGeometry(r - 2, r + 2, 100);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: dvColor[0] || '#7b52f7',
      opacity: 0.3,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.rotation.x = 90 * Math.PI / 180;
    earthGroup.add(ringMesh);
  }, [dvColor]);

  // 创建赤道飞线
  const createEquatorFlyline = useCallback((earthGroup: THREE.Group, r: number) => {
    const geometry = new THREE.BufferGeometry();
    const path = new THREE.Path();
    path.arc(0, 0, r, 0, Math.PI * 2);
    const points = path.getPoints(100);
    geometry.setFromPoints(points);
    
    const line = new MeshLine();
    line.setGeometry(geometry);
    
    const material = new MeshLineMaterial({
      color: dvColor[0] || '#7b52f7',
      lineWidth: 1,
      dashArray: 0.5,
      dashRatio: 0.5,
      transparent: true,
    });
    
    const flylineMesh = new THREE.Mesh(line.geometry, material);
    flylineMesh.rotation.x = 90 * Math.PI / 180;
    flylineMeshRef.current = flylineMesh;
    earthGroup.add(flylineMesh);
  }, [dvColor]);

  // 创建赤道虚线环
  const createEquatorDottedLineRing = useCallback((earthGroup: THREE.Group, r: number) => {
    const positions: number[] = [];
    const ringPointGeometry = new THREE.BufferGeometry();
    const pointNum = 50;
    const ringPointAngle = (2 * Math.PI) / pointNum;
    
    for (let o = 0; o < 500; o++) {
      const n = new THREE.Vector3();
      n.x = r * Math.cos(ringPointAngle * o);
      n.y = 0;
      n.z = r * Math.sin(ringPointAngle * o);
      positions.push(n.x, n.y, n.z);
    }
    
    ringPointGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );
    
    const ringPointMaterial = new THREE.PointsMaterial({
      size: 3,
      transparent: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    
    const dotLineRingMesh = new THREE.Points(
      ringPointGeometry,
      ringPointMaterial
    );
    dotLineRingMesh.name = '赤道虚线';
    dotLineRingMeshRef.current = dotLineRingMesh;
    earthGroup.add(dotLineRingMesh);
  }, []);

  // 创建赤道尖刺
  const createSpikes = useCallback((earthGroup: THREE.Group, spikeRadius: number) => {
    const spikesVerticesArray: THREE.Vector3[] = [];
    const spikesObject = new THREE.Group();
    spikesObject.name = '赤道尖刺';
    earthGroup.add(spikesObject);
    
    const spikeNum = 400;
    const o = (2 * Math.PI) / spikeNum;
    
    for (let s = 0; s < spikeNum; s++) {
      const r = new THREE.Vector3();
      r.x = spikeRadius * Math.cos(o * s);
      r.y = 0;
      r.z = spikeRadius * Math.sin(o * s);
      r.normalize();
      r.multiplyScalar(spikeRadius);
      
      const i = r.clone();
      if (s % 10 === 1) {
        i.multiplyScalar(1.1);
      } else {
        i.multiplyScalar(1.05);
      }
      
      spikesVerticesArray.push(r);
      spikesVerticesArray.push(i);
    }
    
    const n = new Float32Array(3 * spikesVerticesArray.length);
    for (let s = 0; s < spikesVerticesArray.length; s++) {
      n[3 * s] = spikesVerticesArray[s].x;
      n[3 * s + 1] = spikesVerticesArray[s].y;
      n[3 * s + 2] = spikesVerticesArray[s].z;
    }
    
    const spikesMaterial = new THREE.LineBasicMaterial({
      color: dvColor[0] || '#7b52f7',
      transparent: true,
      opacity: 0.5,
    });
    
    const spikesBufferGeometry = new THREE.BufferGeometry();
    spikesBufferGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(n, 3)
    );
    
    const spikesMesh = new THREE.LineSegments(
      spikesBufferGeometry,
      spikesMaterial
    );
    spikesObject.add(spikesMesh);
  }, [dvColor]);

  // 创建上下环
  const createUpDownRing = useCallback((earthGroup: THREE.Group, r1: number, r2: number) => {
    const ringsObject = new THREE.Group();
    ringsObject.name = '南北极环';
    earthGroup.add(ringsObject);
    
    const a = new THREE.RingGeometry(r1, r1 - 2, 100);
    const ringsOuterMaterial = new THREE.MeshBasicMaterial({
      color: dvColor[0] || '#7b52f7',
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    
    const o = new THREE.Mesh(a, ringsOuterMaterial);
    o.rotation.x = 90 * Math.PI / 180;
    const r = o.clone();
    o.position.y = 95;
    r.position.y = -95;
    ringsObject.add(o);
    ringsObject.add(r);
    
    const t = new THREE.RingGeometry(r2, r2 - 2, 100);
    const ringsInnerMaterial = new THREE.MeshBasicMaterial({
      color: dvColor[0] || '#7b52f7',
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    
    const i = new THREE.Mesh(t, ringsInnerMaterial);
    i.rotation.x = 90 * Math.PI / 180;
    const n = i.clone();
    i.position.y = 100;
    n.position.y = -100;
    ringsObject.add(i);
    ringsObject.add(n);
  }, [dvColor]);

  // 创建渐变环
  const createExpandRing = useCallback((earthGroup: THREE.Group) => {
    const ringMaterial = new THREE.MeshBasicMaterial({
      map: new THREE.TextureLoader().load(ringImg),
      color: new THREE.Color(dvColor[0] || '#7b52f7'),
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    
    const ringGeometry = new THREE.PlaneGeometry(earthSize * 2, earthSize * 2, 10, 10);
    const expandRingMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    expandRingMesh.name = '放大环';
    expandRingMesh.rotation.x = 90 * Math.PI / 180;
    expandRingMeshRef.current = expandRingMesh;
    earthGroup.add(expandRingMesh);
  }, [earthSize, dvColor]);

  // 创建渐变环动画
  const createExpandRingAnimation = useCallback(() => {
    if (!expandRingMeshRef.current) return;
    
    if (!gsap.isTweening(expandRingMeshRef.current.scale)) {
      gsap.fromTo(
        expandRingMeshRef.current.scale,
        { x: 1, y: 1 },
        { x: 2.7, y: 2.7, duration: 1.5 }
      );
      
      gsap.fromTo(
        expandRingMeshRef.current.material,
        { opacity: 1 },
        { opacity: 0, duration: 1.5 }
      );
    }
  }, []);

  // 创建球体发光环
  const createSphereGlow = useCallback((earthGroup: THREE.Group) => {
    const glowMaterial = new THREE.SpriteMaterial({
      map: new THREE.TextureLoader().load(earthGlowImg),
      color: new THREE.Color(dvColor[0] || '#7b52f7'),
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    
    const glowSprite = new THREE.Sprite(glowMaterial);
    glowSprite.scale.set(earthSize * 3.2, earthSize * 3.2, 1);
    earthGroup.add(glowSprite);
  }, [earthSize, dvColor]);

  // 创建鼠标控件
  const createOrbitControls = useCallback((camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer) => {
    const config = sessionStorage.getItem('config');
    const { autoRotate, isDrag, isZoom, rotateSpeed } = config
      ? JSON.parse(config)
      : { autoRotate: true, isDrag: true, isZoom: true, rotateSpeed: 10 };
    
    const orbitControls = new OrbitControls(camera, renderer.domElement);
    orbitControls.autoRotate = autoRotate;
    orbitControls.enableRotate = isDrag;
    orbitControls.enableZoom = isZoom;
    orbitControls.autoRotateSpeed = rotateSpeed / 10;
    orbitControls.enablePan = false;
    orbitControls.enableDamping = true;
    orbitControls.dampingFactor = 0.05;
    orbitControls.minDistance = 250;
    orbitControls.maxDistance = 400;
    
    orbitControlsRef.current = orbitControls;
  }, []);

  // 渲染
  const render = useCallback((scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer) => {
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      
      if (sphereDivRef.current) {
        sphereDivRef.current.addEventListener('mousemove', onMousemove, false);
      }
      
      orbitControlsRef.current?.update();
      
      if (dotLineRingMeshRef.current) {
        dotLineRingMeshRef.current.rotation.y += 5;
      }
      
      if (flylineMeshRef.current) {
        flylineMeshRef.current.rotation.z -= 0.15;
      }
      
      createExpandRingAnimation();
      renderer.render(scene, camera);
    };
    
    animate();
  }, [createExpandRingAnimation]);

  // 鼠标移动事件
  const onMousemove = useCallback((e: MouseEvent) => {
    if (!sphereDivRef.current || !sceneRef.current || !cameraRef.current) return;
    
    const dom = sphereDivRef.current;
    const width = dom.clientWidth;
    const height = dom.clientHeight;
    
    mouseRef.current.x = (e.offsetX / width) * 2 - 1;
    mouseRef.current.y = -(e.offsetY / height) * 2 + 1;
    
    raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
    const intersects = raycasterRef.current.intersectObjects(sceneRef.current.children);
    
    if (intersects.length !== 0 && intersects[0].object.name === '病毒') {
      const config = sessionStorage.getItem('config');
      const isTag = config ? JSON.parse(config).isTag : true;
      
      if (isTag) {
        setCurrentPointData((intersects[0].object as any).dotData);
      }
      
      dom.style.cursor = 'pointer';
      setPosition({
        x: e.pageX + 20 + 'px',
        y: e.pageY + 'px',
      });
    } else {
      setCurrentPointData({} as CountryData);
      dom.style.cursor = 'move';
    }
  }, []);

  // 窗口大小改变
  const onWindowResize = useCallback(() => {
    if (!cameraRef.current || !rendererRef.current) return;
    
    cameraRef.current.aspect = window.innerWidth / window.innerHeight;
    cameraRef.current.updateProjectionMatrix();
    rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    initEchart(sphereData);
  }, [sphereData]);

  // 初始化图表
  const initEchart = useCallback((data: CountryData[]) => {
    const sortList = sortFun(data);
    histogramChartFun(sortList.slice(0, sliceNum));
    
    if (allData.othertotal) {
      setCertain(Number(allData.othertotal.certain));
      setAddcure(Number(allData.othertotal.recure));
      setAddDie(Number(allData.othertotal.die));
    }
  }, [allData, sliceNum]);

  // 排序
  const sortFun = useCallback((arr: CountryData[]) => {
    const sortedArr = [...arr];
    for (let i = 0; i < sortedArr.length; i++) {
      for (let j = 0; j < sortedArr.length - 1 - i; j++) {
        if (Number(sortedArr[j].value) < Number(sortedArr[j + 1].value)) {
          const tmp = sortedArr[j];
          sortedArr[j] = sortedArr[j + 1];
          sortedArr[j + 1] = tmp;
        }
      }
    }
    return sortedArr;
  }, []);

  // 国家排名柱状图
  const histogramChartFun = useCallback((list: CountryData[]) => {
    if (!histogramDivRef.current) return;
    
    if (histogramChartRef.current) {
      histogramChartRef.current.dispose();
    }
    
    histogramChartRef.current = echarts.init(histogramDivRef.current);
    
    const option: any = {
      backgroundColor: '',
      title: {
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
        borderWidth: '0',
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
    };
    
    list.forEach((l: CountryData) => {
      option.yAxis.data.push(l.name);
      option.series[0].data.push(l.value);
    });
    
    option.yAxis.data.reverse();
    option.series[0].data.reverse();
    
    histogramChartRef.current.setOption(option);
  }, [dvColor, sysBackgroundColor]);

  // 获取用户 ip 信息
  const getLocationMsg = useCallback(() => {
    if (dataType === '在线') {
      // 在线数据获取（API 已失效，使用离线数据）
      setUserMsg(tempIpData as UserMsg);
      getProvinceData();
    } else {
      setUserMsg(tempIpData as UserMsg);
      getProvinceData();
    }
  }, [dataType]);

  // 获取当前省数据
  const getProvinceData = useCallback(() => {
    if (dataType === '在线') {
      // 在线数据获取（API 已失效，使用离线数据）
      setCurrentProvinceData(tempProvinceData.data as ProvinceData);
    } else {
      setCurrentProvinceData(tempProvinceData.data as ProvinceData);
    }
  }, [dataType, allData, userMsg]);

  // 点击省内分析
  const provinceAnalyze = useCallback(() => {
    setIsProvinceEchartDrawer(true);
  }, []);

  // 预览疫情报告
  const openPreview = useCallback(async () => {
    setIsLoading(true);
    // 报告生成功能（简化版）
    setIsLoading(false);
    setIsReport(true);
  }, [currentProvinceData, userMsg]);

  // 销毁场景
  const destroyScene = useCallback(() => {
    if (earthGroupRef.current) {
      earthGroupRef.current.translateY(8);
      clearGroup(earthGroupRef.current);
    }
    
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current);
    }
    
    if (rendererRef.current) {
      rendererRef.current.forceContextLoss();
      rendererRef.current.dispose();
    }
    
    if (sceneRef.current) {
      sceneRef.current.clear();
      sceneRef.current = null;
    }
    
    cameraRef.current = null;
    orbitControlsRef.current = null;
    
    if (sphereDivRef.current) {
      sphereDivRef.current.innerHTML = '';
    }
    
    rendererRef.current = null;
  }, []);

  // 销毁组数据
  const clearGroup = useCallback((group: THREE.Group) => {
    const clearCache = (item: any) => {
      if (item.geometry) {
        item.geometry.dispose();
      }
      if (item.material) {
        item.material.dispose();
      }
    };
    
    const removeObj = (obj: any) => {
      const arr = obj.children.filter((x: any) => x);
      arr.forEach((item: any) => {
        if (item.children.length) {
          removeObj(item);
        } else {
          clearCache(item);
          item.clear();
        }
      });
      obj.clear();
    };
    
    removeObj(group);
  }, []);

  // 设置切换
  const changeSetData = useCallback((type: string, setData: any) => {
    if (type === 'sphereType') {
      destroyScene();
      init(sphereData);
    } else if (type === 'autoRotate' && orbitControlsRef.current) {
      orbitControlsRef.current.autoRotate = setData.value.autoRotate;
    } else if (type === 'isDrag' && orbitControlsRef.current) {
      orbitControlsRef.current.enableRotate = setData.value.isDrag;
    } else if (type === 'isZoom' && orbitControlsRef.current) {
      orbitControlsRef.current.enableZoom = setData.value.isZoom;
    } else if (type === 'rotateSpeed' && orbitControlsRef.current) {
      orbitControlsRef.current.autoRotateSpeed = setData.value.rotateSpeed / 10;
    } else if (type === 'dataType') {
      window.location.reload();
    }
  }, [destroyScene, init, sphereData]);

  // 清理
  useEffect(() => {
    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      window.removeEventListener('resize', onWindowResize);
      if (histogramChartRef.current) {
        histogramChartRef.current.dispose();
      }
    };
  }, [onWindowResize]);

  return (
    <div className="sphere-container" style={{ backgroundColor: '#000' }}>
      {mobileDiv && (
        <div className="mobile-div" />
      )}
      
      <div className="top-div">
        <div className="name-div" style={{ backgroundColor: sysBackgroundColor }}>
          <div className="sys-name">疫情可视化</div>
        </div>
        <div className="sys-msg" style={{ backgroundColor: sysBackgroundColor }}>
          <span>{dataType}数据截止{allData.mtime}</span>
        </div>
      </div>
      
      <div ref={sphereDivRef} id="sphereDiv" />
      
      <div className="sphere-data-div">
        <p>累计确诊前{sliceNum}国家</p>
        <div className="histogram-div">
          <div ref={histogramDivRef} id="histogramDiv" />
        </div>
      </div>
      
      <div className="set-div">
        <SettingOutlined 
          style={{ fontSize: '40px', color: '#777777', cursor: 'pointer' }} 
          onClick={() => setIsDrawer(true)}
        />
      </div>
      
      <div className="num-div">
        <div className="add-con-div" style={{ backgroundColor: sysBackgroundColor }}>
          <div className="tit">全球现存确诊</div>
          <div className="certain-div">{certain.toLocaleString()}</div>
          <div className="day-tit">今日{allData.othertotal?.certain_inc}</div>
        </div>
        <div className="add-cure-div" style={{ backgroundColor: sysBackgroundColor }}>
          <div className="tit">全球累计治愈</div>
          <div className="add-cure-div">{addcure.toLocaleString()}</div>
          <div className="day-tit">今日{allData.othertotal?.recure_inc}</div>
        </div>
        <div className="add-die-div" style={{ backgroundColor: sysBackgroundColor }}>
          <div className="tit">全球累计死亡</div>
          <div className="add-die-div">{addDie.toLocaleString()}</div>
          <div className="day-tit">今日{allData.othertotal?.die_inc}</div>
        </div>
      </div>
      
      <div className="btn-div">
        <Button 
          type="primary" 
          style={{ margin: '10px', borderRadius: 0, backgroundColor: dvColor[0] || '#7b52f7' }}
          onClick={() => setIsSphere(true)}
        >
          <ListOutlined style={{ marginRight: '10px' }} />
          全球数据
        </Button>
        <Button 
          type="primary" 
          style={{ margin: '10px', borderRadius: 0, backgroundColor: dvColor[0] || '#7b52f7' }}
          onClick={() => setIsChina(true)}
        >
          <ListOutlined style={{ marginRight: '10px' }} />
          国内数据
        </Button>
        <Button 
          type="primary" 
          style={{ margin: '10px', borderRadius: 0, backgroundColor: dvColor[0] || '#7b52f7' }}
          onClick={() => setIsEchart(true)}
        >
          <BarChartOutlined style={{ marginRight: '10px' }} />
          国内分析
        </Button>
        <Button 
          type="primary" 
          style={{ margin: '10px', borderRadius: 0, backgroundColor: dvColor[0] || '#7b52f7' }}
          onClick={provinceAnalyze}
        >
          <BarChartOutlined style={{ marginRight: '10px' }} />
          省内分析
        </Button>
        <Button 
          type="primary" 
          style={{ margin: '10px', borderRadius: 0, backgroundColor: dvColor[0] || '#7b52f7' }}
          onClick={openPreview}
        >
          <img src={wordImg} alt="word" style={{ height: '20px', marginRight: '10px' }} />
          生成报告
        </Button>
      </div>
      
      {/* 设置抽屉 */}
      <Drawer
        title="系统设置"
        placement="left"
        onClose={() => setIsDrawer(false)}
        open={isDrawer}
        width={500}
      >
        {/* 设置内容简化版 */}
        <div>
          <p>球体类型：粒子/黑夜/白昼</p>
          <p>自动旋转：开/关</p>
          <p>主题颜色：可定制</p>
        </div>
      </Drawer>
      
      {/* 其他抽屉组件（简化版） */}
      <Drawer
        title="全球数据"
        placement="bottom"
        onClose={() => setIsSphere(false)}
        open={isSphere}
        height="100%"
      >
        <div>全球数据表格（简化版）</div>
      </Drawer>
      
      <Drawer
        title="国内数据"
        placement="bottom"
        onClose={() => setIsChina(false)}
        open={isChina}
        height="100%"
      >
        <div>国内数据表格（简化版）</div>
      </Drawer>
      
      <Drawer
        title="国内分析"
        placement="bottom"
        onClose={() => setIsEchart(false)}
        open={isEchart}
        height="100%"
      >
        <div>国内分析图表（简化版）</div>
      </Drawer>
      
      <Drawer
        title="省内分析"
        placement="bottom"
        onClose={() => setIsProvinceEchartDrawer(false)}
        open={isProvinceEchartDrawer}
        height="100%"
      >
        <div>省内分析图表（简化版）</div>
      </Drawer>
      
      <Drawer
        title="疫情报告"
        placement="bottom"
        onClose={() => setIsReport(false)}
        open={isReport}
        height="100%"
      >
        <div>疫情报告（简化版）</div>
      </Drawer>
      
      {/* 加载状态 */}
      {isLoading && (
        <div className="loading-overlay">
          <Spin size="large" tip="数据加载中..." />
        </div>
      )}
      
      {/* 点标签 */}
      {Object.keys(currentPointData).length > 0 && (
        <div 
          className="point-msg" 
          style={{ position: 'absolute', left: position.x, top: position.y, zIndex: 100 }}
        >
          <div style={{ backgroundColor: 'rgba(0,0,0,0.8)', color: '#fff', padding: '10px', borderRadius: '4px' }}>
            <div>{currentPointData.name}</div>
            <div>确诊: {currentPointData.value}</div>
            <div>死亡: {currentPointData.deathNum}</div>
            <div>治愈: {currentPointData.cureNum}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sphere;
