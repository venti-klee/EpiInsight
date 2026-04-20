import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomeView from './views/HomeView'
import { ConfigProvider } from 'antd'

const App: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#7b52f7',
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeView />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  )
}

export default App
