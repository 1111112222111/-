import {
  Button,
  Card,
  Input,
  Select,
  Tag,
  Badge,
  Checkbox,
  Switch,
  Progress,
  Space,
  Divider,
  Typography,
  Row,
  Col,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  FireOutlined,
  TrophyOutlined,
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

const categoryColors: Record<string, string> = {
  '🏃 运动': '#1677ff',
  '📚 学习': '#722ed1',
  '💼 工作': '#fa8c16',
  '🧘 健康': '#00a33b',
  '🎯 其他': '#8c8c8c',
};

export default function DesignSystem() {
  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 24px' }}>
      <Title level={2} style={{ marginBottom: 8 }}>Design System — 习惯打卡</Title>
      <Text type="secondary">阶段 2 产物 · 组件状态预览 · 全部使用 Design Token</Text>
      <Divider />

      {/* ════════════════════════════════════════════════════════════
          字号层级
          ════════════════════════════════════════════════════════════ */}
      <Section title="字号层级">
        <Space direction="vertical" size="middle">
          <div><Text style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.3 }}>xxl · 32px · 大标题</Text></div>
          <div><Text style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.3 }}>xl · 24px · 页面标题</Text></div>
          <div><Text style={{ fontSize: 20, fontWeight: 500, lineHeight: 1.3 }}>lg · 20px · 区块标题</Text></div>
          <div><Text style={{ fontSize: 16, fontWeight: 500 }}>md · 16px · 卡片标题</Text></div>
          <div><Text style={{ fontSize: 14 }}>base · 14px · 正文</Text></div>
          <div><Text style={{ fontSize: 13 }}>sm · 13px · 辅助文字</Text></div>
          <div><Text style={{ fontSize: 12, color: '#8c8c8c' }}>xs · 12px · 说明文字 / 时间戳</Text></div>
        </Space>
      </Section>

      <Divider />

      {/* ════════════════════════════════════════════════════════════
          品牌色 & 功能色
          ════════════════════════════════════════════════════════════ */}
      <Section title="品牌色 & 功能色">
        <Row gutter={[8, 8]}>
          {[
            { label: 'Primary 500', hex: '#00a33b', css: '--color-primary-500' },
            { label: 'Primary 300', hex: '#4dc481', css: '--color-primary-300' },
            { label: 'Primary 100', hex: '#b3e6c8', css: '--color-primary-100' },
            { label: 'Success', hex: '#00a33b', css: '--color-success-500' },
            { label: 'Warning', hex: '#fa8c16', css: '--color-warning-500' },
            { label: 'Error', hex: '#f5222d', css: '--color-error-500' },
            { label: 'Info', hex: '#1677ff', css: '--color-info-500' },
          ].map((c) => (
            <Col span={3} key={c.label}>
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: 64, height: 64, borderRadius: 8,
                    background: c.hex, margin: '0 auto 6px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  }}
                />
                <Text style={{ fontSize: 12, display: 'block' }}>{c.label}</Text>
                <Text type="secondary" style={{ fontSize: 11 }}>{c.hex}</Text>
              </div>
            </Col>
          ))}
        </Row>
      </Section>

      <Section title="中性色阶">
        <Row gutter={[4, 4]}>
          {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((n) => (
            <Col span={2} key={n}>
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: 48, height: 48, borderRadius: 6,
                    background: n >= 600 ? '#ffffff' : undefined,
                    border: '1px solid var(--color-gray-300)',
                    backgroundColor: n < 600
                      ? ['#fafafa', '#f5f5f5', '#f0f0f0', '#e8e8e8', '#d9d9d9',
                         '#bfbfbf', '#8c8c8c', '#595959', '#434343', '#262626'][(n - 50) / 50]
                      : ['#8c8c8c', '#595959', '#434343', '#262626'][(n - 600) / 100],
                    margin: '0 auto 4px',
                  }}
                />
                <Text style={{ fontSize: 10, display: 'block' }}>{n}</Text>
              </div>
            </Col>
          ))}
        </Row>
      </Section>

      <Section title="分类标签色">
        <Space size="middle">
          {Object.entries(categoryColors).map(([name, color]) => (
            <Tag key={name} color={color}>{name}</Tag>
          ))}
        </Space>
      </Section>

      <Section title="热力图色阶">
        <Space size={4}>
          {[
            { level: 0, hex: '#f0f0f0', label: '无记录' },
            { level: 1, hex: '#b3e6c8', label: '少' },
            { level: 2, hex: '#80d5a5', label: '中' },
            { level: 3, hex: '#4dc481', label: '多' },
            { level: 4, hex: '#00a33b', label: '满' },
          ].map((h) => (
            <div key={h.level} style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: 32, height: 32, borderRadius: 3,
                  background: h.hex, margin: '0 auto 2px',
                }}
              />
              <Text style={{ fontSize: 10 }}>{h.label}</Text>
            </div>
          ))}
        </Space>
      </Section>

      <Divider />

      {/* ════════════════════════════════════════════════════════════
          按钮
          ════════════════════════════════════════════════════════════ */}
      <Section title="按钮">
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Space wrap>
            <Button type="primary">主要按钮</Button>
            <Button type="primary" disabled>主要禁用</Button>
            <Button type="primary" loading>加载中</Button>
            <Button type="primary" icon={<CheckCircleOutlined />}>带图标</Button>
            <Button type="primary" size="small">小号主要</Button>
          </Space>
          <Space wrap>
            <Button>默认按钮</Button>
            <Button disabled>默认禁用</Button>
            <Button loading>加载中</Button>
            <Button icon={<CloseCircleOutlined />}>带图标</Button>
            <Button size="small">小号默认</Button>
          </Space>
          <Space wrap>
            <Button type="dashed">虚线按钮</Button>
            <Button type="text">文字按钮</Button>
            <Button type="link">链接按钮</Button>
            <Button danger>危险按钮</Button>
            <Button danger disabled>危险禁用</Button>
          </Space>
          <Space wrap>
            <Button shape="circle" type="primary" icon={<CheckCircleOutlined />} />
            <Button shape="round" type="primary">圆角按钮</Button>
            <Button size="large" type="primary">大号按钮</Button>
          </Space>
        </Space>
      </Section>

      <Divider />

      {/* ════════════════════════════════════════════════════════════
          输入框
          ════════════════════════════════════════════════════════════ */}
      <Section title="输入框 & 选择器">
        <Space direction="vertical" size="middle" style={{ width: 360 }}>
          <Input placeholder="默认输入框" />
          <Input placeholder="聚焦状态 (点击)" />
          <Input placeholder="禁用状态" disabled />
          <Input placeholder="错误状态" status="error" />
          <Input prefix={<FireOutlined />} placeholder="带前缀图标" />
          <Input.TextArea placeholder="多行文本" rows={2} />
          <Select
            style={{ width: '100%' }}
            placeholder="选择器"
            options={[
              { value: 'daily', label: '每日打卡' },
              { value: 'count', label: '计数打卡' },
              { value: 'timed', label: '定时打卡' },
            ]}
          />
        </Space>
      </Section>

      <Divider />

      {/* ════════════════════════════════════════════════════════════
          卡片
          ════════════════════════════════════════════════════════════ */}
      <Section title="卡片">
        <Row gutter={[16, 16]}>
          <Col span={8}>
            <Card size="small" title="小卡片 · 完成状态"
              hoverable
              extra={<CheckCircleOutlined style={{ color: 'var(--color-success-500)', fontSize: 18 }} />}
            >
              <Text type="secondary">已完成 · 点击可撤销</Text>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" title="小卡片 · 待完成"
              hoverable
              extra={<CloseCircleOutlined style={{ color: 'var(--color-gray-400)', fontSize: 18 }} />}
            >
              <Text type="secondary">点击完成打卡</Text>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" title="小卡片 · 计数中"
              hoverable
            >
              <Progress percent={60} size="small" strokeColor="var(--color-primary-500)" />
              <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>3/5 杯水</Text>
            </Card>
          </Col>
        </Row>
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={12}>
            <Card title="标准卡片">
              <Paragraph>用于习惯详情、统计面板等场景</Paragraph>
              <Space>
                <Button type="primary" size="small">操作</Button>
                <Button size="small">取消</Button>
              </Space>
            </Card>
          </Col>
          <Col span={12}>
            <Card title="含标签卡片" extra={<Tag color="blue">🏃 运动</Tag>}>
              <Paragraph>分类标签 + 操作区</Paragraph>
              <Space>
                <Text strong>连续 7 天</Text>
                <Text type="secondary">最长 21 天</Text>
              </Space>
            </Card>
          </Col>
        </Row>
      </Section>

      <Divider />

      {/* ════════════════════════════════════════════════════════════
          标签 & 徽章
          ════════════════════════════════════════════════════════════ */}
      <Section title="标签 & 徽章">
        <Space wrap size="middle">
          {Object.entries(categoryColors).map(([name, color]) => (
            <Tag key={name} color={color}>{name}</Tag>
          ))}
          <Tag color="green">已完成</Tag>
          <Tag color="orange">待打卡</Tag>
          <Tag color="red">已中断</Tag>
          <Tag>默认标签</Tag>
          <Divider type="vertical" />
          <Badge count={7} overflowCount={99}>
            <Tag color="blue">连续天数</Tag>
          </Badge>
          <Badge count={3} overflowCount={99} style={{ backgroundColor: 'var(--color-primary-500)' }}>
            <Tag color="purple">今日待办</Tag>
          </Badge>
          <Badge dot>
            <Tag color="red">有提醒</Tag>
          </Badge>
        </Space>
      </Section>

      <Divider />

      {/* ════════════════════════════════════════════════════════════
          勾选 / 开关
          ════════════════════════════════════════════════════════════ */}
      <Section title="打卡交互控件">
        <Row gutter={32}>
          <Col span={8}>
            <Card size="small" title="每日模式">
              <Space direction="vertical">
                <Checkbox checked>已完成</Checkbox>
                <Checkbox>未完成</Checkbox>
                <Checkbox indeterminate>部分完成</Checkbox>
                <Checkbox disabled>已归档</Checkbox>
              </Space>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" title="开关">
              <Space direction="vertical">
                <Space><Switch checked /><Text>开启提醒</Text></Space>
                <Space><Switch /><Text>关闭提醒</Text></Space>
                <Space><Switch disabled /><Text>禁用</Text></Space>
                <Space><Switch size="small" checked /><Text>小号开关</Text></Space>
              </Space>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" title="Streak 展示">
              <Space direction="vertical" align="center" style={{ width: '100%' }}>
                <div style={{ textAlign: 'center' }}>
                  <FireOutlined style={{ fontSize: 28, color: '#fa8c16' }} />
                  <div style={{ fontSize: 32, fontWeight: 700, color: '#fa8c16' }}>7</div>
                  <Text type="secondary">连续天数</Text>
                </div>
                <Space>
                  <TrophyOutlined style={{ color: '#fa8c16' }} />
                  <Text>最长 <strong>21</strong> 天</Text>
                </Space>
              </Space>
            </Card>
          </Col>
        </Row>
      </Section>

      <Divider />

      {/* ════════════════════════════════════════════════════════════
          进度条
          ════════════════════════════════════════════════════════════ */}
      <Section title="进度条">
        <Space direction="vertical" style={{ width: 400 }}>
          <div>
            <Text style={{ fontSize: 13 }}>今日完成率</Text>
            <Progress percent={80} strokeColor="var(--color-primary-500)" />
          </div>
          <div>
            <Text style={{ fontSize: 13 }}>本周完成率</Text>
            <Progress percent={60} strokeColor="var(--color-warning-500)" />
          </div>
          <div>
            <Text style={{ fontSize: 13 }}>计数目标 · 3/5 杯</Text>
            <Progress percent={60} size="small" strokeColor="var(--color-primary-300)" />
          </div>
          <div>
            <Text style={{ fontSize: 13 }}>小型进度条</Text>
            <Progress percent={100} size="small" strokeColor="var(--color-success-500)" />
          </div>
        </Space>
      </Section>

      <Divider />

      {/* ════════════════════════════════════════════════════════════
          间距
          ════════════════════════════════════════════════════════════ */}
      <Section title="间距标尺">
        <Space direction="vertical" size="small">
          {[
            { name: 'xxs', px: 4 },
            { name: 'xs', px: 8 },
            { name: 'sm', px: 12 },
            { name: 'md', px: 16 },
            { name: 'lg', px: 24 },
            { name: 'xl', px: 32 },
            { name: 'xxl', px: 48 },
          ].map((s) => (
            <Space key={s.name}>
              <Text style={{ fontSize: 12, width: 48, color: '#8c8c8c' }}>{s.name}</Text>
              <div
                style={{
                  width: s.px, height: 16,
                  background: 'var(--color-primary-300)',
                  borderRadius: 2,
                }}
              />
              <Text style={{ fontSize: 12 }}>{s.px}px</Text>
            </Space>
          ))}
        </Space>
      </Section>

      <Divider />

      {/* ════════════════════════════════════════════════════════════
          圆角 & 阴影
          ════════════════════════════════════════════════════════════ */}
      <Section title="圆角 & 阴影">
        <Row gutter={[16, 16]}>
          {['sm (4px)', 'md (6px)', 'lg (8px)', 'xl (12px)', 'full (9999px)'].map((label, i) => (
            <Col span={4} key={label}>
              <div
                style={{
                  width: 80, height: 48,
                  background: '#fff',
                  margin: '0 auto 8px',
                  borderRadius: [4, 6, 8, 12, 9999][i],
                  boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 11 }}>{label}</Text>
              </div>
            </Col>
          ))}
        </Row>
        <Row gutter={[16, 16]} style={{ marginTop: 8 }}>
          {[
            { label: 'sm', shadow: '0 1px 2px 0 rgba(0,0,0,0.05)' },
            { label: 'md', shadow: '0 4px 6px -1px rgba(0,0,0,0.07)' },
            { label: 'lg', shadow: '0 10px 15px -3px rgba(0,0,0,0.08)' },
            { label: 'card', shadow: '0 1px 3px 0 rgba(0,0,0,0.06)' },
          ].map((s) => (
            <Col span={6} key={s.label}>
              <div
                style={{
                  width: '100%', height: 64,
                  background: '#fff', borderRadius: 8,
                  margin: '0 auto',
                  boxShadow: s.shadow,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 13 }}>{s.label}</Text>
              </div>
            </Col>
          ))}
        </Row>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <Title level={5} style={{ marginBottom: 12, color: '#8c8c8c', fontWeight: 400 }}>
        {title}
      </Title>
      {children}
    </div>
  );
}
