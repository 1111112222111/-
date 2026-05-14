import { useEffect, useState } from 'react';
import {
  Card,
  Button,
  Switch,
  TimePicker,
  Space,
  Typography,
  Tag,
  Modal,
  Form,
  Input,
  ColorPicker,
  message,
  Row,
  Col,
  Alert,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  UploadOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { useCategoryStore } from '../stores/categoryStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useHabitStore } from '../stores/habitStore';
import { useCheckInStore } from '../stores/checkInStore';
import { exportToJSON, importFromJSON } from '../utils/export';
import type { Category } from '../db/schema';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

export default function SettingsPage() {
  const categories = useCategoryStore((s) => s.categories);
  const loadCategories = useCategoryStore((s) => s.loadCategories);
  const createCategory = useCategoryStore((s) => s.createCategory);
  const updateCategory = useCategoryStore((s) => s.updateCategory);
  const deleteCategory = useCategoryStore((s) => s.deleteCategory);

  const settings = useSettingsStore((s) => s.settings);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  const habits = useHabitStore((s) => s.habits);
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const loadToday = useCheckInStore((s) => s.loadToday);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catForm] = Form.useForm();

  useEffect(() => {
    loadCategories();
    loadSettings();
    loadHabits();
    loadToday();
  }, [loadCategories, loadSettings, loadHabits, loadToday]);

  const openCatCreate = () => {
    setEditingCat(null);
    catForm.resetFields();
    catForm.setFieldsValue({ color: 'var(--color-info-500)' });
    setCatModalOpen(true);
  };

  const openCatEdit = (cat: Category) => {
    setEditingCat(cat);
    catForm.setFieldsValue({ name: cat.name, icon: cat.icon, color: cat.color });
    setCatModalOpen(true);
  };

  const saveCategory = () => {
    catForm.validateFields().then(async (values) => {
      const colorStr = typeof values.color === 'string' ? values.color : values.color.toHexString();
      if (editingCat) {
        await updateCategory(editingCat.id, { name: values.name, icon: values.icon, color: colorStr });
        message.success('分类已更新');
      } else {
        await createCategory({ name: values.name, icon: values.icon, color: colorStr, sortOrder: categories.length + 1 });
        message.success('分类已添加');
      }
      setCatModalOpen(false);
    });
  };

  const handleDelete = async (id: string) => {
    await deleteCategory(id);
    message.success('分类已删除');
  };

  const handleExport = () => {
    const checkIns = [...useCheckInStore.getState().todayRecords.values()];
    const json = exportToJSON(habits, checkIns, categories);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habit-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('导出成功');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = importFromJSON(text);
        // 清空现有数据并导入
        const { db } = await import('../db/schema');
        await db.transaction('rw', db.habits, db.checkIns, db.categories, db.settings, async () => {
          await db.habits.clear();
          await db.checkIns.clear();
          await db.categories.clear();
          await db.habits.bulkAdd(data.habits);
          await db.checkIns.bulkAdd(data.checkIns);
          await db.categories.bulkAdd(data.categories.map((c: Category, i: number) => ({ ...c, sortOrder: i + 1 })));
        });
        await loadHabits();
        await loadCategories();
        await loadToday();
        message.success('数据导入成功');
      } catch (err) {
        message.error(err instanceof Error ? err.message : '导入失败');
      }
    };
    input.click();
  };

  const isPreset = (cat: Category) =>
    ['c1', 'c2', 'c3', 'c4', 'c5'].includes(cat.id);

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 20 }}>设置</Title>

      <Card
        title="分类标签管理"
        size="small"
        style={{ marginBottom: 24 }}
        extra={
          <Button size="small" type="dashed" icon={<PlusOutlined />} onClick={openCatCreate}>
            添加分类
          </Button>
        }
      >
        <Row gutter={[12, 12]}>
          {categories.map((cat) => (
            <Col span={12} key={cat.id}>
              <Card size="small" bodyStyle={{ padding: '10px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Space>
                    <div style={{ width: 32, height: 32, borderRadius: 6, background: cat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
                      {cat.icon}
                    </div>
                    <div>
                      <Text strong style={{ fontSize: 14 }}>{cat.name}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        {isPreset(cat) ? '预设' : '自定义'}
                      </Text>
                    </div>
                  </Space>
                  <Space size={4}>
                    {!isPreset(cat) ? (
                      <>
                        <Button size="small" type="text" icon={<EditOutlined />} onClick={() => openCatEdit(cat)} />
                        <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(cat.id)} />
                      </>
                    ) : (
                      <Tag style={{ fontSize: 11 }}>预设</Tag>
                    )}
                  </Space>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      <Card
        title="全局提醒设置"
        size="small"
        style={{ marginBottom: 24 }}
        extra={<BellOutlined style={{ color: 'var(--color-warning-500)' }} />}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <Text strong>静默时段</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>静默时段内不弹出打卡通知</Text>
          </div>
          <Switch
            checked={settings.quietModeEnabled}
            onChange={(v) => updateSettings({ quietModeEnabled: v })}
          />
        </div>
        {settings.quietModeEnabled && (
          <Space>
            <Text>从</Text>
            <TimePicker
              value={dayjs(settings.quietStart, 'HH:mm')}
              format="HH:mm"
              size="small"
              onChange={(t) => t && updateSettings({ quietStart: t.format('HH:mm') })}
            />
            <Text>到</Text>
            <TimePicker
              value={dayjs(settings.quietEnd, 'HH:mm')}
              format="HH:mm"
              size="small"
              onChange={(t) => t && updateSettings({ quietEnd: t.format('HH:mm') })}
            />
          </Space>
        )}
      </Card>

      <Card title="数据备份与恢复" size="small">
        <Alert
          message="所有数据均存储在本地。建议定期导出备份，以防数据丢失。"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Row gutter={16}>
          <Col span={12}>
            <Card size="small" bodyStyle={{ textAlign: 'center', padding: '20px 16px' }}>
              <DownloadOutlined style={{ fontSize: 28, color: 'var(--color-primary-500)', marginBottom: 8 }} />
              <br />
              <Text strong>导出备份</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>导出为 JSON 文件</Text>
              <br />
              <Button type="primary" size="small" style={{ marginTop: 12 }} onClick={handleExport}>
                导出
              </Button>
            </Card>
          </Col>
          <Col span={12}>
            <Card size="small" bodyStyle={{ textAlign: 'center', padding: '20px 16px' }}>
              <UploadOutlined style={{ fontSize: 28, color: 'var(--color-info-500)', marginBottom: 8 }} />
              <br />
              <Text strong>导入恢复</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>从 JSON 文件导入</Text>
              <br />
              <Button size="small" style={{ marginTop: 12 }} onClick={handleImport}>
                导入
              </Button>
            </Card>
          </Col>
        </Row>
      </Card>

      <Modal
        title={editingCat ? '编辑分类' : '添加分类'}
        open={catModalOpen}
        onOk={saveCategory}
        onCancel={() => setCatModalOpen(false)}
        okText="保存"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={catForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="名称" rules={[{ required: true, message: '请输入' }]}>
            <Input placeholder="如：阅读" maxLength={10} />
          </Form.Item>
          <Form.Item name="icon" label="图标 (Emoji)" rules={[{ required: true, message: '请选择' }]}>
            <Input placeholder="如：📖" maxLength={2} />
          </Form.Item>
          <Form.Item name="color" label="颜色" rules={[{ required: true }]}>
            <ColorPicker format="hex" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
