import createServe from './http'
import { AxiosRequestConfig } from 'axios'

export function dataSource1(params: Record<string, any> = {}) {
  return createServe({
    method: 'GET',
    url: '/dataSource1',
    params,
  })
}

export function dataSource2(params: Record<string, any> = {}) {
  return createServe({
    method: 'GET',
    url: '/dataSource2',
    params,
  })
}

export function getIpMsg(params: Record<string, any> = {}) {
  return createServe({
    method: 'GET',
    url: '/getIpMsg',
    params,
  })
}
