import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Form, Input, Button, Card, message, Typography } from 'antd'
import { UserOutlined, LockOutlined, EnvironmentOutlined } from '@ant-design/icons'
import { setToken } from '../../utils/auth'

/**
 * 登录页
 *
 * 当前为 mock 实现，输入 admin / admin123 即可登录
 * TODO: 接入真实登录 API
 */
export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true)

    // 模拟登录延迟
    await new Promise((r) => setTimeout(r, 800))

    if (values.username === 'admin' && values.password === 'admin123') {
      setToken('mock-jwt-token')
      message.success('登录成功，欢迎回来')
      navigate('/dashboard')
    } else {
      message.error('用户名或密码错误')
    }

    setLoading(false)
  }

  return (
    <div style={styles.container}>
      {/* 装饰光晕 */}
      <div style={styles.glow1} />
      <div style={styles.glow2} />

      <Card
        style={styles.card}
        styles={{
          header: { textAlign: 'center', borderBottom: 'none', paddingBottom: 0 },
          body: { paddingTop: 12 },
        }}
        title={
          <div style={styles.cardTitle}>
            <EnvironmentOutlined style={{ fontSize: 28, color: '#667eea' }} />
            <Typography.Title level={3} style={{ margin: '8px 0 0' }}>
              乌东文旅
            </Typography.Title>
            <Typography.Text type="secondary">管理后台</Typography.Text>
          </div>
        }
      >
        <Form onFinish={onFinish} size="large" autoComplete="off">
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="用户名"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="密码"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              style={{ height: 44, fontSize: 16, borderRadius: 8 }}
            >
              登 录
            </Button>
          </Form.Item>
        </Form>

        <Typography.Text
          type="secondary"
          style={{ display: 'block', textAlign: 'center', marginTop: 16, fontSize: 12 }}
        >
          默认账号 admin / admin123
        </Typography.Text>
      </Card>
    </div>
  )
}

// ======================== 内联样式 ========================

const styles: Record<string, React.CSSProperties> = {
  container: {
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    overflow: 'hidden',
    position: 'relative',
  },
  glow1: {
    position: 'absolute',
    top: -120,
    right: -100,
    width: 400,
    height: 400,
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.06)',
    pointerEvents: 'none',
  },
  glow2: {
    position: 'absolute',
    bottom: -150,
    left: -80,
    width: 350,
    height: 350,
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.04)',
    pointerEvents: 'none',
  },
  card: {
    width: 400,
    borderRadius: 12,
    boxShadow: '0 8px 40px rgba(0,0,0,0.15)',
    position: 'relative',
    zIndex: 1,
  },
  cardTitle: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: 8,
  },
}
