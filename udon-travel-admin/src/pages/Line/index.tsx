import { useEffect, useState, useCallback } from 'react'
import {
  Table, Button, Modal, Form, Input, InputNumber, Select, DatePicker,
  Space, Popconfirm, Image, message, Switch, Tooltip,
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  ReloadOutlined, SearchOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import type { ColumnsType } from 'antd/es/table'
import type { TravelLine, PageResult } from '../../api/line'
import { getLineList, createLine, updateLine, deleteLine } from '../../api/line'

/** 状态映射 */
const STATUS_CONFIG: Record<number, { color: string; label: string }> = {
  0: { color: 'default', label: '已下架' },
  1: { color: 'green',   label: '上架中' },
}

/** 表单初始值 */
const INITIAL_VALUES = { status: 1, stock: 0, adultPrice: 0, childPrice: 0 }

/**
 * 线路管理页
 */
export default function LinePage() {
  const [pageData, setPageData] = useState<PageResult<TravelLine>>({
    list: [], total: 0, page: 1, pageSize: 10, totalPages: 0,
  })
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState({
    page: 1, pageSize: 10, keyword: '', status: undefined as number | undefined,
  })
  const [modalOpen, setModalOpen] = useState(false)
  const [editingLine, setEditingLine] = useState<TravelLine | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm()

  // ======================== 数据 ========================

  const fetchList = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getLineList(query)
      setPageData(res)
    } catch { /* request 已 toast */ } finally {
      setLoading(false)
    }
  }, [query])

  useEffect(() => { fetchList() }, [fetchList])

  // ======================== 弹窗 ========================

  const openCreate = () => {
    setEditingLine(null)
    form.resetFields()
    form.setFieldsValue(INITIAL_VALUES)
    setModalOpen(true)
  }

  const openEdit = (record: TravelLine) => {
    setEditingLine(record)
    form.setFieldsValue({
      ...record,
      adultPrice: Number(record.adultPrice),
      childPrice: Number(record.childPrice),
      departureDate: record.departureDate ? dayjs(record.departureDate) : undefined,
    })
    setModalOpen(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      setSubmitting(true)

      const payload = {
        ...values,
        departureDate: values.departureDate
          ? dayjs(values.departureDate).format('YYYY-MM-DD')
          : undefined,
      }

      if (editingLine) {
        await updateLine({ id: editingLine.id, ...payload })
        message.success('更新成功')
      } else {
        await createLine(payload)
        message.success('创建成功')
      }
      setModalOpen(false)
      fetchList()
    } catch { /* 校验 / 接口异常已 toast */ } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    await deleteLine(id)
    message.success('已删除')
    fetchList()
  }

  const handleToggleStatus = async (record: TravelLine, checked: boolean) => {
    const newStatus = checked ? 1 : 0
    await updateLine({
      id: record.id,
      name: record.name,
      adultPrice: Number(record.adultPrice),
      childPrice: Number(record.childPrice),
      stock: record.stock,
      status: newStatus,
    })
    message.success(`已切换为「${STATUS_CONFIG[newStatus].label}」`)
    fetchList()
  }

  // ======================== 表格列 ========================

  const columns: ColumnsType<TravelLine> = [
    {
      title: 'ID', dataIndex: 'id', width: 100, ellipsis: true,
      render: (id: string) => (
        <Tooltip title={id}>
          <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{id.slice(0, 8)}…</span>
        </Tooltip>
      ),
    },
    {
      title: '封面', dataIndex: 'coverImage', width: 80,
      render: (url: string) =>
        url ? (
          <Image src={url} width={52} height={36} style={{ borderRadius: 4, objectFit: 'cover' }} preview={{ mask: '查看' }} />
        ) : (
          <span style={{ color: '#ccc', fontSize: 12 }}>暂无</span>
        ),
    },
    { title: '名称', dataIndex: 'name', width: 200, ellipsis: true },
    {
      title: '成人价', dataIndex: 'adultPrice', width: 100, align: 'right',
      sorter: (a, b) => Number(a.adultPrice) - Number(b.adultPrice),
      render: (v: any) => <span style={{ color: '#cf1322', fontWeight: 500 }}>¥{Number(v).toFixed(2)}</span>,
    },
    {
      title: '儿童价', dataIndex: 'childPrice', width: 100, align: 'right',
      sorter: (a, b) => Number(a.childPrice) - Number(b.childPrice),
      render: (v: any) => <span style={{ color: '#d48806', fontWeight: 500 }}>¥{Number(v).toFixed(2)}</span>,
    },
    {
      title: '库存', dataIndex: 'stock', width: 80, align: 'center',
      sorter: (a, b) => a.stock - b.stock,
      render: (s: number) => (
        <span style={{ color: s <= 10 ? '#ff4d4f' : undefined, fontWeight: s <= 10 ? 600 : undefined }}>{s}</span>
      ),
    },
    { title: '出发日期', dataIndex: 'departureDate', width: 110, align: 'center', render: (v: string) => v || '-' },
    {
      title: '状态', dataIndex: 'status', width: 90, align: 'center',
      render: (s: number, record) => (
        <Switch
          checked={s === 1}
          checkedChildren="上架"
          unCheckedChildren="下架"
          onChange={(checked) => handleToggleStatus(record, checked)}
        />
      ),
    },
    {
      title: '操作', key: 'action', width: 180, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>编辑</Button>
          <Popconfirm
            title="确认删除？"
            description={`确定删除「${record.name}」？`}
            okText="确认" cancelText="取消"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  // ======================== 渲染 ========================

  return (
    <div>
      {/* 工具栏 */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <Space wrap>
          <Input
            placeholder="搜索线路名称"
            allowClear
            prefix={<SearchOutlined />}
            style={{ width: 220 }}
            value={query.keyword}
            onChange={(e) => setQuery((q) => ({ ...q, keyword: e.target.value }))}
            onPressEnter={() => setQuery((q) => ({ ...q, page: 1 }))}
          />
          <Select
            placeholder="状态下拉"
            allowClear
            style={{ width: 130 }}
            value={query.status}
            onChange={(v) => setQuery((q) => ({ ...q, status: v, page: 1 }))}
            options={[
              { label: '上架中', value: 1 },
              { label: '已下架', value: 0 },
            ]}
          />
          <Tooltip title="刷新"><Button icon={<ReloadOutlined />} onClick={fetchList} /></Tooltip>
        </Space>

        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>新增线路</Button>
      </div>

      {/* 表格 */}
      <Table<TravelLine>
        rowKey="id"
        columns={columns}
        dataSource={pageData.list}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{
          current: pageData.page,
          pageSize: pageData.pageSize,
          total: pageData.total,
          showSizeChanger: true,
          showQuickJumper: true,
          pageSizeOptions: ['5', '10', '20', '50'],
          showTotal: (t) => `共 ${t} 条`,
          onChange: (p, ps) => setQuery((q) => ({ ...q, page: p, pageSize: ps })),
        }}
        locale={{ emptyText: '暂无线路数据' }}
      />

      {/* 新增 / 编辑 Modal */}
      <Modal
        title={editingLine ? `编辑 — ${editingLine.name}` : '新增线路'}
        open={modalOpen}
        width={680}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        confirmLoading={submitting}
        destroyOnClose
        maskClosable={false}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }} scrollToFirstError>
          <Form.Item name="name" label="线路名称" rules={[{ required: true, max: 128 }]}>
            <Input placeholder="例：桂林山水·3日精品游" />
          </Form.Item>

          <Form.Item name="description" label="线路描述">
            <Input.TextArea rows={3} placeholder="行程亮点、住宿标准、包含项目等" showCount maxLength={2000} />
          </Form.Item>

          <Space size="middle" wrap>
            <Form.Item name="adultPrice" label="成人票价（元）"
              rules={[{ required: true, type: 'number', min: 0, max: 99_999_999.99 }]}>
              <InputNumber prefix="¥" precision={2} min={0} max={99_999_999.99} style={{ width: 170 }} placeholder="1280.00" />
            </Form.Item>
            <Form.Item name="childPrice" label="儿童票价（元）"
              rules={[{ required: true, type: 'number', min: 0, max: 99_999_999.99 }]}>
              <InputNumber prefix="¥" precision={2} min={0} max={99_999_999.99} style={{ width: 170 }} placeholder="680.00" />
            </Form.Item>
            <Form.Item name="stock" label="库存（张）"
              rules={[{ required: true, type: 'number', min: 0, max: 999_999 }]}>
              <InputNumber min={0} max={999_999} precision={0} style={{ width: 130 }} placeholder="100" />
            </Form.Item>
            <Form.Item name="status" label="上架">
              <Select style={{ width: 120 }} options={[{ label: '上架', value: 1 }, { label: '下架', value: 0 }]} />
            </Form.Item>
          </Space>

          <Form.Item name="departureDate" label="出发日期">
            <DatePicker style={{ width: 200 }} placeholder="选择出发日期" format="YYYY-MM-DD" />
          </Form.Item>

          <Form.Item name="coverImage" label="封面 URL" rules={[{ type: 'url', message: '请输入合法 URL' }]}>
            <Input placeholder="https://cdn.xxx.com/image.jpg" />
          </Form.Item>

          <Form.Item noStyle shouldUpdate>
            {({ getFieldValue }) => {
              const url = getFieldValue('coverImage')
              return url ? (
                <Image
                  src={url}
                  width={200} height={120}
                  style={{ borderRadius: 6, objectFit: 'cover', marginBottom: 8 }}
                />
              ) : null
            }}
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
