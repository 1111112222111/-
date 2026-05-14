/* 阶段 3 原型 — 路由配置。原型代码仅用于验证交互流程，开发阶段重写。 */

import { ConfigProvider, App as AntApp } from 'antd';
import { Routes, Route } from 'react-router-dom';
import { themeConfig } from './theme';
import AppLayout from './components/AppLayout';
import DesignSystem from './pages/DesignSystem';
import TodayPage from './pages/TodayPage';
import HabitsPage from './pages/HabitsPage';
import StatsPage from './pages/StatsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <ConfigProvider theme={themeConfig}>
      <AntApp>
        <Routes>
          <Route path="/design-system" element={<DesignSystem />} />
          <Route
            path="/*"
            element={
              <AppLayout>
                <Routes>
                  <Route path="/" element={<TodayPage />} />
                  <Route path="/habits" element={<HabitsPage />} />
                  <Route path="/stats" element={<StatsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Routes>
              </AppLayout>
            }
          />
        </Routes>
      </AntApp>
    </ConfigProvider>
  );
}
