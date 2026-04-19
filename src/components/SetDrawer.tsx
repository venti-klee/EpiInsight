import React, { useState, useEffect } from 'react';
import { Drawer, Form, Switch, Radio, Slider, Button, Popover } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import PK from '../../package.json';
import { Config } from '../types';
import './SetDrawer.scss';

// 图片资源
const onImg = require('../assets/img/on.png');
const offImg = require('../assets/img/off.png');
const lzImg = require('../assets/img/lz.png');
const hyImg = require('../assets/img/hy.png');
const bzImg = require('../assets/img/bz.png');

interface SetDrawerProps {
  isDrawer: boolean;
  onClose: () => void;
  onChangeSetData: (type: string, setData: { value: Config }) => void;
}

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

const colorList: [string, string][] = [
  ['#7b52f7', '#c5b2ff'],
  ['#414a89', '#b9c1ff'],
  ['#295eb5', '#a4c5fb'],
];

const sphereTypeList = ['粒子', '黑夜', '白昼'];
const dataTypeList = ['离线', '在线'];

const SetDrawer: React.FC<SetDrawerProps> = ({ isDrawer, onClose, onChangeSetData }) => {
  const [form] = Form.useForm();
  const [setData, setSetData] = useState<Config>(defaultConfig);
  const [colorType, setColorType] = useState<number | null>(null);

  useEffect(() => {
    if (isDrawer) {
      const config = sessionStorage.getItem('config');
      if (config) {
        const parsedConfig = JSON.parse(config) as Config;
        setSetData(parsedConfig);
        form.setFieldsValue(parsedConfig);
      }
    }
  }, [isDrawer, form]);

  const handleChange = (type: string, value: any) => {
    const updatedSetData = { ...setData, [type]: value };
    setSetData(updatedSetData);
    sessionStorage.setItem('config', JSON.stringify(updatedSetData));
    onChangeSetData(type, { value: updatedSetData });
  };

  const presetsColor = (item: [string, string]) => {
    if (window.confirm('确认使用该预设主题？')) {
      const updatedSetData = { ...setData, sysColor: item };
      setSetData(updatedSetData);
      sessionStorage.setItem('config', JSON.stringify(updatedSetData));
      window.location.reload();
    }
  };

  const sureColor = () => {
    sessionStorage.setItem('config', JSON.stringify(setData));
    window.location.reload();
  };

  const refreshPage = () => {
    if (window.confirm('确认重置所有设置？')) {
      sessionStorage.removeItem('config');
      window.location.reload();
    }
  };

  const colorContent = (
    <div>
      {colorList.map((item, index) => (
        <div 
          key={index} 
          className="color-div" 
          onClick={() => presetsColor(item)}
        >
          <div className="color1" style={{ backgroundColor: item[0] }}>主色</div>
          <div className="color2" style={{ backgroundColor: item[1] }}>副色</div>
        </div>
      ))}
    </div>
  );

  return (
    <Drawer
      title="系统设置"
      placement="left"
      onClose={onClose}
      open={isDrawer}
      width={500}
      className="set-drawer"
      styles={{
        body: { padding: 0, backgroundColor: 'rgba(0, 0, 0, 0.8)' }
      }}
    >
      <div className="drawer-div">
        <h2>系统设置</h2>
        
        <Form
          form={form}
          layout="vertical"
          initialValues={setData}
          className="set-form"
        >
          <Form.Item label="球体自转：" name="autoRotate">
            <Switch 
              checked={setData.autoRotate}
              onChange={(checked) => handleChange('autoRotate', checked)}
            />
          </Form.Item>

          <Form.Item label="球体拖拽：" name="isDrag">
            <Switch 
              checked={setData.isDrag}
              onChange={(checked) => handleChange('isDrag', checked)}
            />
          </Form.Item>

          <Form.Item label="球体缩放：" name="isZoom">
            <Switch 
              checked={setData.isZoom}
              onChange={(checked) => handleChange('isZoom', checked)}
            />
          </Form.Item>

          <Form.Item label="球体标签：" name="isTag">
            <Switch 
              checked={setData.isTag}
              onChange={(checked) => handleChange('isTag', checked)}
            />
          </Form.Item>

          <Form.Item label="数据来源：" name="dataType">
            <Radio.Group 
              value={setData.dataType}
              onChange={(e) => handleChange('dataType', e.target.value)}
            >
              {dataTypeList.map((item) => (
                <Radio.Button 
                  key={item} 
                  value={item}
                  disabled={item === '在线'}
                  title={item === '在线' ? '在线api失效' : ''}
                >
                  <div style={{ display: 'flex' }}>
                    <img 
                      src={item === '在线' ? onImg : offImg} 
                      alt={item} 
                      style={{ height: '18px', margin: 'auto 5px' }} 
                    />
                    <div style={{ margin: 'auto' }}>{item}</div>
                  </div>
                </Radio.Button>
              ))}
            </Radio.Group>
          </Form.Item>

          <Form.Item label="球体类型：" name="sphereType">
            <Radio.Group 
              value={setData.sphereType}
              onChange={(e) => handleChange('sphereType', e.target.value)}
            >
              {sphereTypeList.map((item) => (
                <Radio.Button key={item} value={item}>
                  <div style={{ display: 'flex' }}>
                    <img 
                      src={
                        item === '粒子' ? lzImg : 
                        item === '黑夜' ? hyImg : bzImg
                      } 
                      alt={item} 
                      style={{ height: '18px', margin: 'auto 5px' }} 
                    />
                    <div style={{ margin: 'auto' }}>{item}</div>
                  </div>
                </Radio.Button>
              ))}
            </Radio.Group>
          </Form.Item>

          {setData.autoRotate && (
            <Form.Item label="自转速度：" name="rotateSpeed">
              <Slider 
                min={1}
                max={100}
                value={setData.rotateSpeed}
                onChange={(value) => handleChange('rotateSpeed', value)}
              />
            </Form.Item>
          )}

          <Form.Item label="主题定制：">
            <Popover content={colorContent} trigger="click" placement="top">
              <Button className="presets-btn">预设</Button>
            </Popover>
            
            <input 
              id="colorInp" 
              style={{ height: 0, opacity: 0, width: 0, margin: 0, padding: 0 }}
              type="color"
              onChange={(e) => {
                if (colorType !== null) {
                  const updatedColor = [...setData.sysColor];
                  updatedColor[colorType] = e.target.value;
                  const updatedSetData = { ...setData, sysColor: updatedColor as [string, string] };
                  setSetData(updatedSetData);
                }
              }}
            />
            
            <Button 
              className="main-color" 
              style={{ backgroundColor: setData.sysColor[0], borderColor: setData.sysColor[0] }}
              onClick={() => {
                (document.getElementById('colorInp') as HTMLInputElement)?.click();
                setColorType(0);
              }}
            >
              主色
            </Button>
            
            <Button 
              className="secondary-color" 
              style={{ backgroundColor: setData.sysColor[1], borderColor: setData.sysColor[1] }}
              onClick={() => {
                (document.getElementById('colorInp') as HTMLInputElement)?.click();
                setColorType(1);
              }}
            >
              副色
            </Button>
            
            <Button className="sure-btn" onClick={sureColor}>
              确定
            </Button>
          </Form.Item>

          <Form.Item label="系统重置：">
            <Button 
              icon={<ReloadOutlined />}
              onClick={refreshPage}
              style={{ borderRadius: 0 }}
            >
              重置
            </Button>
          </Form.Item>
        </Form>

        <div className="ver-div">
          版本号：v{setData.sysVer}
        </div>
      </div>
    </Drawer>
  );
};

export default SetDrawer;
