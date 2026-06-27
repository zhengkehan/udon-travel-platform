import { useEffect, useState, useCallback } from 'react'
import {
  Table, Select, Input, Space, Tag, Button, Drawer,
  Descriptions, Typography, Tooltip,
} from 'antd'
import { SearchOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import type { Order, PageResult } from '../../api/order'
import { getOrderList } from '../../api/order'

// ==================== 常量 ====================

/** 订单状态 — 颜色按需定义 */
const STATUS_CONFIG: Record<number, { color: string; label: string }> = {
  0: { color: 'orange',   label: '待支付' },   // 橙色
  1: { color: 'green',    label: '已支付' },   // 绿色
  2: { color: 'blue',     label: '已核销' },   // 蓝色
  3: { color: 'red',      label: '已取消' },   // 红色
}

const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([k, v]) => ({
  value: Number(k),
  label: v.label,
}))

/** 票型 */
const TICKET_LABEL: Record<number, string> = {
  1: '🧑 成人票',
  2: '👶 儿童票',
}

// ==================== 组件 ====================

/**
 * 订单管理页
 *
 * 表格展示 + 状态筛选 + 编号搜索 + 详情 Drawer
 */
export default function OrderPage() {
  const [pageData, setPageData] = useState<PageResult<Order>>({
    list: [], total: 0, page: 1, pageSize: 10, totalPages: 0,
  })
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState({
    page: 1,
    pageSize: 10,
    status: undefined as number | undefined,
    orderNo: '',
  })

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [detail, setDetail] = useState<Order | null>(null)

  // ==================== 数据请求 ====================

  const fetchList = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getOrderList({
        page: query.page,
        pageSize: query.pageSize,
        status: query.status,
        orderNo: query.orderNo || undefined,
      })
      setPageData(res)
    } catch {
      // request 拦截器已 toast
    } finally {
      setLoading(false)
    }
  }, [query])

  useEffect(() => { fetchList() }, [fetchList])

  /** 打开详情 Drawer */
  const openDetail = (record: Order) => {
    setDetail(record)
    setDrawerOpen(true)
  }

  // ==================== 表格列定义 ====================

  const columns: ColumnsType<Order> = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      width: 210,
      ellipsis: true,
      fixed: 'left',
      render: (no: string) => (
        <Typography.Text copyable={{ text: no }} style={{ fontFamily: 'monospace', fontSize: 12 }}>
          {no}
        </Typography.Text>
      ),
    },
    {
      title: '线路名称',
      // 关联对象嵌套取值
      dataIndex: ['travelLine', 'name'],
      width: 200,
      ellipsis: true,
      render: (_: any, record: Order) => (
        <Tooltip title={record.travelLine?.name}>
          {record.travelLine?.name ? (
            record.travelLine.name
          ) : (
            <Typography.Text type="secondary" italic>线路已删除</Typography.Text>
          )}
        </Tooltip>
      ),
    },
    {
      title: '联系人',
      dataIndex: 'contactName',
      width: 90,
    },
    {
      title: '手机号',
      dataIndex: 'contactPhone',
      width: 130,
    },
    {
      title: '票型',
      dataIndex: 'ticketType',
      width: 100,
      align: 'center',
      render: (v: number) => TICKET_LABEL[v] ?? v,
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      width: 60,
      align: 'center',
    },
    {
      title: '金额',
      dataIndex: 'totalAmount',
      width: 110,
      align: 'right',
      sorter: (a, b) => Number(a.totalAmount) - Number(b.totalAmount),
      render: (v: any) => (
        <span style={{ color: '#cf1322', fontWeight: 600 }}>
          ¥{Number(v).toFixed(2)}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      align: 'center',
      // 表头内置筛选器
      filters: STATUS_OPTIONS.map((s) => ({ text: s.label, value: s.value })),
      onFilter: (value, record) => record.status === Number(value),
      render: (s: number) => {
        const cfg = STATUS_CONFIG[s]
        return <Tag color={cfg?.color}>{cfg?.label ?? s}</Tag>
      },
    },
    {
      title: '下单时间',
      dataIndex: 'createTime',
      width: 170,
      sorter: (a, b) =>
        new Date(a.createTime).getTime() - new Date(b.createTime).getTime(),
      defaultSortOrder: 'descend',
      render: (t: string) =>
        new Date(t).toLocaleString('zh-CN', {
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => openDetail(record)}
        >
          详情
        </Button>
      ),
    },
  ]

  // ==================== 渲染 ====================

  return (
    <div>
      {/* ─── 检索栏 ─── */}
      <div
        style={{
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <Space wrap>
          <Input
            placeholder="搜索订单编号"
            allowClear
            prefix={<SearchOutlined />}
            style={{ width: 240 }}
            value={query.orderNo}
            onChange={(e) => setQuery((q) => ({ ...q, orderNo: e.target.value }))}
            onPressEnter={() => setQuery((q) => ({ ...q, page: 1 }))}
          />

          <Select
            placeholder="筛选状态"
            allowClear
            style={{ width: 130 }}
            value={query.status}
            onChange={(v) => setQuery((q) => ({ ...q, status: v, page: 1 }))}
            options={STATUS_OPTIONS}
          />

          <Tooltip title="刷新">
            <Button icon={<ReloadOutlined />} onClick={fetchList} />
          </Tooltip>
        </Space>

        <Typography.Text type="secondary">
          共 {pageData.total} 条订单
        </Typography.Text>
      </div>

      {/* ─── 表格 ─── */}
      <Table<Order>
        rowKey="id"
        columns={columns}
        dataSource={pageData.list}
        loading={loading}
        scroll={{ x: 1300 }}
        pagination={{
          current: pageData.page,
          pageSize: pageData.pageSize,
          total: pageData.total,
          showSizeChanger: true,
          showQuickJumper: true,
          pageSizeOptions: ['10', '20', '50'],
          showTotal: (total) => `共 ${total} 条订单`,
          onChange: (page, pageSize) =>
            setQuery((q) => ({ ...q, page, pageSize })),
        }}
        locale={{ emptyText: '暂无订单数据' }}
      />

      {/* ─── 详情 Drawer ─── */}
      <Drawer
        title="订单详情"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={520}
        destroyOnClose
      >
        {detail && (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {/* 基本信息 */}
            <Descriptions title="基本信息" column={2} bordered size="small">
              <Descriptions.Item label="订单编号" span={2}>
                <Typography.Text copyable code>
                  {detail.orderNo}
                </Typography.Text>
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={STATUS_CONFIG[detail.status]?.color}>
                  {STATUS_CONFIG[detail.status]?.label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="下单时间">
                {new Date(detail.createTime).toLocaleString('zh-CN')}
              </Descriptions.Item>
            </Descriptions>

            {/* 关联线路 */}
            <Descriptions title="关联线路" column={1} bordered size="small">
              <Descriptions.Item label="线路名称">
                {detail.travelLine?.name || (
                  <Typography.Text type="secondary" italic>
                    线路已删除
                  </Typography.Text>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="线路 ID">
                <Typography.Text copyable style={{ fontFamily: 'monospace', fontSize: 12 }}>
                  {detail.lineId}
                </Typography.Text>
              </Descriptions.Item>
            </Descriptions>

            {/* 票务信息 */}
            <Descriptions title="票务信息" column={2} bordered size="small">
              <Descriptions.Item label="票型">
                {TICKET_LABEL[detail.ticketType]}
              </Descriptions.Item>
              <Descriptions.Item label="数量">
                {detail.quantity} 张
              </Descriptions.Item>
              <Descriptions.Item label="订单金额" span={2}>
                <Typography.Text strong style={{ color: '#cf1322', fontSize: 18 }}>
                  ¥{Number(detail.totalAmount).toFixed(2)}
                </Typography.Text>
              </Descriptions.Item>
            </Descriptions>

            {/* 联系人 */}
            <Descriptions title="联系人" column={2} bordered size="small">
              <Descriptions.Item label="姓名">
                {detail.contactName}
              </Descriptions.Item>
              <Descriptions.Item label="手机号">
                {detail.contactPhone}
              </Descriptions.Item>
            </Descriptions>

            {/* 用户 */}
            <Descriptions title="关联用户" column={1} bordered size="small">
              <Descriptions.Item label="用户 ID">
                <Typography.Text copyable style={{ fontFamily: 'monospace', fontSize: 12 }}>
                  {detail.userId}
                </Typography.Text>
              </Descriptions.Item>
            </Descriptions>
          </Space>
        )}
      </Drawer>
    </div>
  )
}
