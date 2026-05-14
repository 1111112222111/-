import { useEffect, useState } from 'react';
import {
  Card,
  Button,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  TimePicker,
  Tag,
  Space,
  Typography,
  Row,
  Col,
  Dropdown,
  message,
  Empty,
} from 'antd';
import {
  PlusOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import { useHabitStore } from '../stores/habitStore';
import { useCategoryStore } from '../stores/categoryStore';
import type { Habit } from '../db/schema';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

export default function HabitsPage() {
  const habits = useHabitStore((s) => s.habits);
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const createHabit = useHabitStore((s) => s.createHabit);
  const updateHabit = useHabitStore((s) => s.updateHabit);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);
  const toggleArchive = useHabitStore((s) => s.toggleArchive);
  const categories = useCategoryStore((s) => s.categories);
  const loadCategories = useCategoryStore((s) => s.loadCategories);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'active' | 'archived'>('active');
  const [form] = Form.useForm();

  useEffect(() => {
    loadHabits();
    loadCategories();
  }, [loadHabits, loadCategories]);

  const filtered = habits.filter((h) => {
    if (filterMode === 'all') return true;
    if (filterMode === 'active') return !h.archived;
    return h.archived;
  });

  const openCreate = () => {
    setEditingId(null);
    form.resetFields();
    form.setFieldsValue({ mode: 'daily', targetValue: 1, categoryId: 'c5' });
    setModalOpen(true);
  };

  const openEdit = (habit: Habit) => {
    setEditingId(habit.id);
    form.setFieldsValue({
      name: habit.name,
      mode: habit.mode,
      targetValue: habit.targetValue,
      unit: habit.unit,
      categoryId: habit.categoryId,
      reminderTimes: habit.reminderTimes.map((t) => dayjs(t, 'HH:mm')),
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    form.validateFields().then(async (values) => {
      if (editingId) {
        await updateHabit(editingId, {
          name: values.name,
          mode: values.mode,
          targetValue: values.targetValue,
          unit: values.unit ?? '',
          categoryId: values.categoryId,
          reminderTimes: (values.reminderTimes ?? []).map((t: dayjs.Dayjs) => t.format('HH:mm')),
        });
        message.success('已更新');
      } else {
        await createHabit({
          name: values.name,
          mode: values.mode,
          targetValue: values.targetValue,
          unit: values.unit ?? '',
          categoryId: values.categoryId,
          reminderTimes: (values.reminderTimes ?? []).map((t: dayjs.Dayjs) => t.format('HH:mm')),
          color: categories.find((c) => c.id === values.categoryId)?.color ?? '#8c8c8c',
        });
        message.success('习惯已创建');
      }
      setModalOpen(false);
    });
  };

  const handleArchive = async (id: string) => {
    await toggleArchive(id);
    message.success('已更新');
  };

  const handleDelete = async (id: string) => {
    await deleteHabit(id);
    message.success('已删除');
  };

  const getCategoryInfo = (catId: string) =>
    categories.find((c) => c.id === catId) ?? categories[categories.length - 1];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <Title level={3} style={{ margin: 0 }}>习惯管理</Title>
        <Space>
          <Select
            value={filterMode}
            onChange={setFilterMode}
            size="small"
            style={{ width: 100 }}
            options={[
              { value: 'active', label: '活跃' },
              { value: 'all', label: '全部' },
              { value: 'archived', label: '已归档' },
            ]}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新建习惯
          </Button>
        </Space>
      </div>

      {filtered.length === 0 ? (
        <Empty description="暂无习惯" />
      ) : (
        <Row gutter={[12, 12]}>
          {filtered.map((habit) => {
            const cat = getCategoryInfo(habit.categoryId);
            return (
              <Col span={12} key={habit.id}>
                <Card
                  size="small"
                  hoverable
                  style={{
                    background: habit.archived ? 'var(--color-gray-100)' : undefined,
                    borderStyle: habit.archived ? 'dashed' : undefined,
                  }}
                  bodyStyle={{ padding: '14px 16px' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Space align="start">
                        <Text strong style={{ fontSize: 15 }} delete={habit.archived}>
                          {habit.name}
                        </Text>
                        {habit.archived && <Tag color="default">已归档</Tag>}
                      </Space>
                      <div style={{ marginTop: 6 }}>
                        <Space size={4} wrap>
                          {cat && (
                            <Tag color={cat.color}>
                              {cat.icon} {cat.name}
                            </Tag>
                          )}
                          <Tag>
                            {habit.mode === 'daily'
                              ? '每日打卡'
                              : habit.mode === 'count'
                                ? `计数 · ${habit.targetValue}${habit.unit}/天`
                                : `定时 · ${habit.reminderTimes.join(' ')}`}
                          </Tag>
                        </Space>
                      </div>
                    </div>
                    <Dropdown
                      menu={{
                        items: [
                          { key: 'edit', icon: <EditOutlined />, label: '编辑', onClick: () => openEdit(habit) },
                          { key: 'archive', icon: <InboxOutlined />, label: habit.archived ? '取消归档' : '归档', onClick: () => handleArchive(habit.id) },
                          { type: 'divider' },
                          { key: 'delete', icon: <DeleteOutlined />, label: '删除', danger: true, onClick: () => handleDelete(habit.id) },
                        ],
                      }}
                    >
                      <Button type="text" size="small" icon={<MoreOutlined />} />
                    </Dropdown>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      <Modal
        title={editingId ? '编辑习惯' : '新建习惯'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText="保存"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="习惯名称" rules={[{ required: true, message: '请输入名称' }]}>
            <Input placeholder="如：晨跑 30 分钟" maxLength={30} />
          </Form.Item>
          <Form.Item name="mode" label="打卡模式" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'daily', label: '每日打卡 — 完成/未完成' },
                { value: 'count', label: '计数打卡 — 记录次数/数量' },
                { value: 'timed', label: '定时打卡 — 固定时间完成' },
              ]}
            />
          </Form.Item>
          <Form.Item shouldUpdate noStyle>
            {({ getFieldValue }) => {
              const mode = getFieldValue('mode');
              return (
                <Form.Item name="targetValue" label="每日目标">
                  <InputNumber
                    min={1}
                    max={999}
                    style={{ width: '100%' }}
                    addonAfter={
                      mode === 'count' ? (
                        <Form.Item name="unit" noStyle>
                          <Input placeholder="单位" style={{ width: 56 }} maxLength={4} />
                        </Form.Item>
                      ) : mode === 'timed' ? (
                        '点前完成'
                      ) : undefined
                    }
                  />
                </Form.Item>
              );
            }}
          </Form.Item>
          <Form.Item name="categoryId" label="分类" rules={[{ required: true }]}>
            <Select
              options={categories.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` }))}
            />
          </Form.Item>
          <Form.Item name="reminderTimes" label="每日提醒时间">
            <TimePicker placeholder="选择提醒时间" format="HH:mm" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
