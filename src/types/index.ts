export interface CountryData {
  name: string;
  value: number;
  deathNum: number;
  cureNum: number;
  position?: [number, number];
  color?: string;
}

export interface ProvinceData {
  name: string;
  ename: string;
  value: number;
  econNum: number;
  deathNum: number;
  cureNum: number;
  asymp tomNum: number;
  jwsrNum: number;
  conadd: number;
  city: CityData[];
  isHM?: boolean;
  highAndMiddle?: HighAndMiddleData;
}

export interface CityData {
  name: string;
  conNum: number;
  econNum: number;
  deathNum: number;
  cureNum: number;
  asymptomNum: number;
  zerodays: number;
  conadd: number;
}

export interface HighAndMiddleData {
  province: string;
  province_total: number;
  [key: string]: any;
}

export interface AllData {
  mtime: string;
  worldlist: CountryData[];
  othertotal: {
    certain: number;
    recure: number;
    die: number;
    certain_inc: number;
    recure_inc: number;
    die_inc: number;
  };
  list: ProvinceData[];
  add_daily: any[];
  jwsrTop: any[];
  historylist: any[];
  highAndMiddle: HighAndMiddleData[];
  times?: number;
}

export interface UserMsg {
  pro: string;
  city: string;
  [key: string]: any;
}

export interface Config {
  sphereType: string;
  isDrag: boolean;
  isZoom: boolean;
  isTag: boolean;
  autoRotate: boolean;
  rotateSpeed: number;
  sysVer: string;
  dataType: string;
  sysColor: [string, string];
}
