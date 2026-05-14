import { Layout, Menu } from 'antd';
import {
  CheckSquareOutlined,
  UnorderedListOutlined,
  BarChartOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';

const { Sider, Content } = Layout;

const menuItems = [
  { key: '/', icon: <CheckSquareOutlined />, label: '今日打卡' },
  { key: '/habits', icon: <UnorderedListOutlined />, label: '习惯管理' },
  { key: '/stats', icon: <BarChartOutlined />, label: '统计报表' },
  { key: '/settings', icon: <SettingOutlined />, label: '设置' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={220}
        style={{
          background: '#fff',
          borderRight: '1px solid var(--color-gray-300)',
        }}
      >
        <div
          style={{
            height: 56,
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            fontWeight: 700,
            fontSize: 18,
            color: 'var(--color-primary-500)',
          }}
        >
          ✅ 习惯打卡
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderInlineEnd: 'none', marginTop: 4 }}
        />
      </Sider>
      <Content style={{ padding: 24, overflow: 'auto' }}>
        {children}
      </Content>
    </Layout>
  );
}
