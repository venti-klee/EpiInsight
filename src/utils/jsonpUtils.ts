export default function jsonp(url: string, callback: any, callBackName: string = 'val') {
  const script = document.createElement('script')
  const urlWithCallback = url + '?callback=' + callBackName
  script.setAttribute('src', urlWithCallback)
  document.head.appendChild(script)
  ;(window as any)[callBackName] = callback
}
