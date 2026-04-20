import axios, { AxiosRequestConfig } from 'axios'

function createServe(config: AxiosRequestConfig) {
  const serve = axios.create({
    timeout: 5000,
  })

  serve.interceptors.request.use(
    (config) => {
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  serve.interceptors.response.use(
    (response) => {
      return response
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  return serve(config)
}

export default createServe
