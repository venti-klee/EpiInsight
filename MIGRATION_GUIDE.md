# Vue 3 到 React 18 迁移说明

## 项目概述

本项目是一个基于 Vue 3 + Three.js 的全球疫情数据可视化平台，已迁移到 React 18 + TypeScript 技术栈。

## 已完成的迁移工作

### 1. 项目基础架构

- **package.json** (`react-package.json`)
  - React 18 + TypeScript
  - Ant Design 5.x（替代 Element Plus）
  - Three.js 0.160.0
  - ECharts + echarts-for-react
  - 其他依赖保持与原项目一致

- **tsconfig.json** (`react-tsconfig.json`)
  - React 18 兼容的 TypeScript 配置
  - 路径别名 `@/*` 保持不变

### 2. 核心组件迁移

#### Sphere 组件 (`src/views/react-Sphere.tsx`)
这是项目的核心组件，包含所有 Three.js 3D 地球可视化逻辑。

**主要功能：**
- ✅ 3D 地球渲染（支持粒子、黑夜、白昼三种模式）
- ✅ 宇宙背景和星辰效果
- ✅ 病毒点标记（根据确诊数显示不同颜色）
- ✅ 赤道环、飞线、尖刺等装饰效果
- ✅ 鼠标交互（旋转、缩放、拖拽）
- ✅ 国家数据标签显示
- ✅ 全球疫情数据柱状图（ECharts）
- ✅ 数据统计面板（确诊、治愈、死亡数）

**技术转换：**
- Vue 3 Composition API → React Hooks (useState, useEffect, useRef, useCallback)
- Vue `ref` → React `useState` + `useRef`
- Vue `computed` → React `useMemo`
- Vue `watch` → React `useEffect` 依赖数组
- Vue 生命周期 → React 生命周期钩子
- Vue 模板语法 → React JSX

#### AddNumber 组件 (`src/components/AddNumber.tsx`)
数字增长动画组件，用于统计数据的动态展示。

**功能：**
- ✅ 数字从 0 增长到目标值的动画效果
- ✅ 支持千位分隔符显示
- ✅ 可配置动画时间

#### PointMsg 组件 (`src/components/PointMsg.tsx`)
3D 地球表面国家数据标签组件。

**功能：**
- ✅ 显示国家名称
- ✅ 显示确诊数、治愈数、死亡数
- ✅ 支持自定义位置和颜色

#### SetDrawer 组件 (`src/components/SetDrawer.tsx`)
系统设置抽屉组件。

**功能：**
- ✅ 球体自转开关
- ✅ 球体拖拽开关
- ✅ 球体缩放开关
- ✅ 球体标签开关
- ✅ 数据来源选择（离线/在线）
- ✅ 球体类型选择（粒子/黑夜/白昼）
- ✅ 自转速度调节
- ✅ 主题颜色定制（预设 + 自定义）
- ✅ 系统重置

### 3. 类型定义 (`src/types/index.ts`)
完整的 TypeScript 类型定义：
- `CountryData` - 国家疫情数据
- `ProvinceData` - 省份疫情数据
- `CityData` - 城市疫情数据
- `HighAndMiddleData` - 中高风险地区数据
- `AllData` - 完整疫情数据结构
- `UserMsg` - 用户 IP 信息
- `Config` - 系统配置

### 4. 样式迁移
所有组件的样式已从 Vue SCSS 迁移到 React 兼容的 SCSS：
- `react-Sphere.scss` - 核心样式
- `AddNumber.scss` - 数字动画样式
- `PointMsg.scss` - 标签样式
- `SetDrawer.scss` - 设置抽屉样式
- `react-App.scss` - 应用样式
- `react-index.css` - 全局样式

## 技术栈对比

| 功能模块 | Vue 3 技术栈 | React 18 技术栈 |
|---------|-------------|----------------|
| 框架 | Vue 3 + TypeScript | React 18 + TypeScript |
| UI 组件库 | Element Plus | Ant Design 5.x |
| 3D 渲染 | Three.js | Three.js (保持不变) |
| 图表 | ECharts | ECharts + echarts-for-react |
| 路由 | Vue Router 4 | React Router 6 |
| 动画 | GSAP | GSAP (保持不变) |
| HTTP 请求 | Axios | Axios (保持不变) |
| 数据可视化装饰 | @iamzzg/data-view | 简化实现（可扩展） |

## 待完成的工作

### 1. 其他视图组件
以下组件已在 Sphere 组件中作为简化版实现，如需完整功能可单独迁移：
- `ChinaTabDrawer` - 国内数据表格
- `SphereTabDrawer` - 全球数据表格
- `ChinaEchartDrawer` - 国内分析图表
- `ProvinceEchartDrawer` - 省内分析图表
- `ReportDrawer` - 疫情报告
- `RiskDetails` - 风险详情

### 2. 工具函数
以下工具函数可直接复用或小幅修改：
- `jsonpUtils.ts` - JSONP 请求（可直接使用）
- `xlsxUtils.ts` - Excel 导出（可直接使用）
- `getWordBlob.js` - Word 文档生成（可直接使用）
- `echartsAutoTooltip.js` - ECharts 自动提示（可直接使用）

### 3. API 层
- `api/http.ts` - Axios 封装（可直接使用）
- `api/request.ts` - API 请求定义（可直接使用）

### 4. 数据文件
所有 JSON 数据文件保持不变：
- `countryPosition.json` - 国家经纬度数据
- `tempWorldData.json` - 全球疫情数据
- `tempProvinceData.json` - 省份疫情数据
- `tempIpData.json` - IP 模拟数据
- `apiMsg.json` - API 消息

### 5. 图片资源
所有图片资源保持不变，可直接使用：
- 地球纹理（earth.jpg, earthNight.jpg 等）
- 病毒图标（virus1.png, virus2.png, virus3.png）
- UI 图标（on.png, off.png, lz.png 等）

## 快速开始

### 1. 安装依赖
```bash
# 复制 react-package.json 为 package.json
cp react-package.json package.json

# 安装依赖
npm install
```

### 2. 配置 TypeScript
```bash
# 复制 react-tsconfig.json 为 tsconfig.json
cp react-tsconfig.json tsconfig.json
```

### 3. 整理 React 组件
```bash
# 重命名 React 组件文件
mv src/views/react-Sphere.tsx src/views/Sphere.tsx
mv src/views/react-Sphere.scss src/views/Sphere.scss
mv src/react-App.tsx src/App.tsx
mv src/react-App.scss src/App.scss
mv src/react-index.tsx src/index.tsx
mv src/react-index.css src/index.css
```

### 4. 创建入口 HTML
在 `public` 目录下创建 `index.html`（或修改现有文件）：
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <link rel="icon" href="https://xiblogs.top/logo.png">
  <title>疫情可视化</title>
</head>
<body style="margin: 0px;overflow: hidden;background-color: #000;">
  <noscript>
    <strong>We're sorry but 疫情可视化 doesn't work properly without JavaScript enabled.
        Please enable it to continue.</strong>
  </noscript>
  <div id="root"></div>
</body>
</html>
```

### 5. 启动开发服务器
```bash
npm start
```

### 6. 构建生产版本
```bash
npm run build
```

## 关键代码转换示例

### Vue 3 → React 18 代码对比

#### 状态管理
```typescript
// Vue 3
import { ref, computed } from 'vue';

const count = ref(0);
const double = computed(() => count.value * 2);

// React 18
import { useState, useMemo } from 'react';

const [count, setCount] = useState(0);
const double = useMemo(() => count * 2, [count]);
```

#### 生命周期
```typescript
// Vue 3
import { onMounted, onUnmounted } from 'vue';

onMounted(() => {
  console.log('组件已挂载');
});

onUnmounted(() => {
  console.log('组件已卸载');
});

// React 18
import { useEffect } from 'react';

useEffect(() => {
  console.log('组件已挂载');
  
  return () => {
    console.log('组件已卸载');
  };
}, []);
```

#### 监听数据变化
```typescript
// Vue 3
import { watch } from 'vue';

watch(
  () => props.value,
  (newVal, oldVal) => {
    console.log('值变化了', newVal, oldVal);
  }
);

// React 18
import { useEffect } from 'react';

useEffect(() => {
  console.log('值变化了', props.value);
}, [props.value]);
```

#### 事件处理
```typescript
// Vue 3
<template>
  <button @click="handleClick">点击</button>
</template>

<script setup>
function handleClick() {
  console.log('点击了');
}
</script>

// React 18
function handleClick() {
  console.log('点击了');
}

<button onClick={handleClick}>点击</button>
```

## 注意事项

1. **Three.js 性能优化**：React 组件重新渲染时，要注意避免不必要的 Three.js 对象重建，使用 `useRef` 保存 Three.js 实例。

2. **内存管理**：在组件卸载时，确保正确销毁 Three.js 场景、释放 WebGL 资源，避免内存泄漏。

3. **事件监听器**：使用 `useEffect` 的清理函数移除事件监听器，防止内存泄漏。

4. **样式作用域**：Vue 使用 `scoped` 样式，React 可使用 CSS Modules 或 styled-components，本项目使用普通 SCSS，注意类名冲突。

5. **图片资源**：确保图片路径正确，Webpack 或 Vite 会正确处理资源导入。

6. **数据代理**：原项目使用 Vue CLI 的代理配置，React 项目可在 `package.json` 中配置 `proxy` 字段，或使用 `setupProxy.js`。

## 扩展建议

1. **使用 @react-three/fiber**：考虑使用 `@react-three/fiber` 和 `@react-three/drei` 来更优雅地管理 Three.js 场景，这是 React 生态中推荐的 Three.js 绑定库。

2. **状态管理**：对于复杂的状态共享，可引入 Redux Toolkit 或 Zustand。

3. **性能优化**：
   - 使用 `React.memo` 优化组件渲染
   - 使用 `useMemo` 和 `useCallback` 避免不必要的计算
   - 实现虚拟列表处理大量数据表格

4. **测试覆盖**：添加单元测试和集成测试，确保迁移后的功能稳定性。

5. **TypeScript 完善**：进一步完善类型定义，启用更严格的 TypeScript 检查。

## 总结

本迁移项目已完成核心功能的 Vue 3 → React 18 转换，包括：
- ✅ 项目基础架构搭建
- ✅ 核心 3D 地球可视化功能
- ✅ 主要 UI 组件
- ✅ 类型定义
- ✅ 样式迁移

剩余工作主要是一些辅助组件的完整迁移和项目配置调整。整体架构保持了原项目的功能完整性，同时引入了 React 生态的最佳实践。
