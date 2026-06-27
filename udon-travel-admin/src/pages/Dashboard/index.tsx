import { useEffect, useState, useMemo } from 'react'
import { Card, Col, Row, Statistic, Table, Tag, Spin, Typography, Empty } from 'antd'
import {
  ShoppingCartOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  RiseOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  getStatistics, getRecentOrders, getWeeklyTrend,
  type DashboardStats, type RecentOrder, type TrendItem,
} from '../../api/statistics'

// ==================== 常量 ====================

/** 订单状态映射 */
const STATUS_CONFIG: Record<number, { color: string; label: string }> = {
  0: { color: 'processing',  label: '待支付' },
  1: { color: 'success',     label: '已支付' },
  2: { color: 'blue',        label: '已核销' },
  3: { color: 'default',     label: '已取消' },
}

/** 卡片配置（便于扩展） */
const CARD_LIST: Array<{
  key: string
  title: string
  icon: React.ReactNode
  color: string
  field: keyof DashboardStats
  prefix?: string
  suffix?: string
  formatter?: (v: number) => string
}> = [
  {
    key: 'todayOrders', title: '今日订单', field: 'totalOrders',
    icon: <ShoppingCartOutlined style={{ color: '#faad14' }} />,
    color: '#fffbe6',
  },
  {
    key: 'todaySales', title: '今日销售额', field: 'todaySales',
    icon: <DollarOutlined style={{ color: '#52c41a' }} />,
    color: '#f6ffed', prefix: '¥', formatter: (v) => Number(v).toFixed(2),
  },
  {
    key: 'totalLines', title: '累计线路', field: 'totalLines',
    icon: <EnvironmentOutlined style={{ color: '#667eea' }} />,
    color: '#f0f0ff',
  },
  {
    key: 'totalUsers', title: '累计用户', field: 'totalUsers',
    icon: <TeamOutlined style={{ color: '#eb2f96' }} />,
    color: '#fff0f6',
  },
]

// ==================== 趋势图组件 ====================

/** 纯 CSS 柱状图 — 近 7 日订单趋势 */
function TrendChart({ data, loading }: { data: TrendItem[]; loading: boolean }) {
  if (loading) return <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spin /></div>
  if (!data || data.length === 0) return <Empty description="暂无趋势数据" style={{ padding: 40 }} />

  // 计算柱子高度的最大值
  const maxCount = Math.max(...data.map((d) => d.count), 1)
  const maxAmount = Math.max(...data.map((d) => d.amount), 1)

  return (
    <div style={{ padding: '8px 0 0' }}>
      {/* 图例 */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 20, marginBottom: 16, paddingRight: 8 }}>
        <span style={{ fontSize: 12, color: '#999' }}>
          <span style={{ display: 'inline-block', width: 10, height: 10, background: '#667eea', borderRadius: 2, marginRight: 4, verticalAlign: 'middle' }} />
          订单数
        </span>
        <span style={{ fontSize: 12, color: '#999' }}>
          <span style={{ display: 'inline-block', width: 10, height: 10, background: '#ffd666', borderRadius: 2, marginRight: 4, verticalAlign: 'middle' }} />
          销售额
        </span>
      </div>

      {/* 柱状区 */}
      <div style={{ display: 'flex', alignItems: 'flex-end', height: 160, gap: 8, padding: '0 4px' }}>
        {data.map((item) => {
          const barH = Math.max(4, (item.count / maxCount) * 130)
          const amountH = Math.max(4, (item.amount / maxAmount) * 130)
          return (
            <div
              key={item.date}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                minWidth: 0,
              }}
            >
              {/* 金额柱 */}
              <div
                style={{
                  width: '60%',
                  maxWidth: 28,
                  height: amountH,
                  background: 'linear-gradient(to top, #ffd666, #fff7e6)',
                  borderRadius: '4px 4px 0 0',
                  transition: 'height 0.5s ease',
                  marginBottom: 2,
                }}
                title={`¥${item.amount.toFixed(0)}`}
              />
              {/* 订单数柱 */}
              <div
                style={{
                  width: '60%',
                  maxWidth: 28,
                  height: barH,
                  background: 'linear-gradient(to top, #667eea, #b3b8ff)',
                  borderRadius: '4px 4px 0 0',
                  transition: 'height 0.5s ease',
                }}
                title={`${item.count} 单`}
              />
              {/* 日期标签 */}
              <span
                style={{
                  marginTop: 8,
                  fontSize: 11,
                  color: '#999',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.date}
              </span>
            </div>
          )
        })}
      </div>

      {/* 汇总 */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 16, paddingTop: 12, borderTop: '1px solid #f0f0f0' }}>
        <span style={{ fontSize: 13, color: '#666' }}>
          7 日订单总计 <strong style={{ color: '#667eea' }}>{data.reduce((s, d) => s + d.count, 0)}</strong> 单
        </span>
        <span style={{ fontSize: 13, color: '#666' }}>
          7 日销售总计 <strong style={{ color: '#ff4d4f' }}>¥{data.reduce((s, d) => s + d.amount, 0).toFixed(2)}</strong>
        </span>
      </div>
    </div>
  )
}

// ==================== 生成 mock 趋势数据 ====================
// 当后端 /admin/statistics/trend 未实现时使用

function generateMockTrend(): TrendItem[] {
  const now = new Date()
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (6 - i))
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return {
      date: `${mm}-${dd}`,
      count: Math.floor(Math.random() * 30) + 5,
      amount: Math.floor(Math.random() * 20_000) + 1_000,
    }
  })
}

// ==================== 页面组件 ====================

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [trendData, setTrendData] = useState<TrendItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [s, ro, tr] = await Promise.allSettled([
        getStatistics(),
        getRecentOrders(),
        getWeeklyTrend(),
      ])

      if (s.status === 'fulfilled') setStats(s.value)
      if (ro.status === 'fulfilled') setRecentOrders(ro.value?.list ?? [])

      // 后端未实现趋势接口时用 mock 降级
      if (tr.status === 'fulfilled' && tr.value) {
        setTrendData(tr.value)
      } else {
        setTrendData(generateMockTrend())
      }
    } catch {
      // 错误已由 request 拦截器 toast
    } finally {
      setLoading(false)
    }
  }

  // ==================== 表格列 ====================

  const orderColumns = useMemo<ColumnsType<RecentOrder>>(() => [
    {
      title: '订单编号', dataIndex: 'orderNo', width: 200, ellipsis: true,
      render: (v: string) => (
        <Typography.Text copyable={{ text: v }} style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</Typography.Text>
      ),
    },
    {
      title: '线路', dataIndex: 'lineName', width: 180, ellipsis: true,
    },
    {
      title: '联系人', dataIndex: 'contactName', width: 90,
    },
    {
      title: '金额', dataIndex: 'totalAmount', width: 110, align: 'right',
      render: (v: number) => <span style={{ color: '#cf1322', fontWeight: 600 }}>¥{Number(v).toFixed(2)}</span>,
    },
    {
      title: '状态', dataIndex: 'status', width: 90, align: 'center',
      render: (s: number) => {
        const c = STATUS_CONFIG[s]
        return <Tag color={c?.color}>{c?.label ?? s}</Tag>
      },
    },
    {
      title: '时间', dataIndex: 'createTime', width: 110,
      render: (t: string) => new Date(t).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }),
    },
  ], [])

  // ==================== 渲染 ====================

  return (
    <Spin spinning={loading}>
      {/* ========== 统计卡片 ========== */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {CARD_LIST.map((card) => (
          <Col xs={24} sm={12} lg={6} key={card.key}>
            <Card hoverable bodyStyle={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Statistic
                  title={card.title}
                  value={
                    stats
                      ? card.formatter
                        ? card.formatter((stats[card.field] as number) ?? 0)
                        : (stats[card.field] as number) ?? 0
                      : '-'
                  }
                  prefix={card.prefix}
                  valueStyle={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: card.key === 'todaySales' ? '#3f8600' : card.key === 'todayOrders' ? '#faad14' : undefined,
                  }}
                />
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: card.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                  }}
                >
                  {card.icon}
                </div>
              </div>
              {/* 副指标 */}
              {card.key === 'totalLines' && stats && (
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  上架 <span style={{ color: '#52c41a', fontWeight: 500 }}>{stats.activeLines}</span> 条
                </Typography.Text>
              )}
              {card.key === 'todayOrders' && stats && (
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  待支付 <span style={{ color: '#ff4d4f', fontWeight: 500 }}>{stats.pendingOrders}</span> 单
                </Typography.Text>
              )}
            </Card>
          </Col>
        ))}
      </Row>

      {/* ========== 图表 + 最新订单 ========== */}
      <Row gutter={[16, 16]}>
        {/* 近 7 日趋势 */}
        <Col xs={24} lg={12}>
          <Card
            title={<><RiseOutlined /> 近 7 日订单趋势</>}
            style={{ marginBottom: 16 }}
          >
            <TrendChart data={trendData} loading={loading} />
          </Card>
        </Col>

        {/* 最新订单 Top 10 */}
        <Col xs={24} lg={12}>
          <Card title="📋 最新订单（Top 10）" style={{ marginBottom: 16 }}>
            <Table<RecentOrder>
              rowKey="orderNo"
              columns={orderColumns}
              dataSource={recentOrders}
              loading={loading}
              pagination={false}
              scroll={{ x: 700 }}
              size="small"
              locale={{ emptyText: '暂无订单' }}
            />
          </Card>
        </Col>
      </Row>
    </Spin>
  )
}
