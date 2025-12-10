import React from 'react';
import { Card, Statistic, Row, Col } from 'antd';
import { 
  FileTextOutlined, 
  ClockCircleOutlined, 
  CheckCircleOutlined, 
  SyncOutlined 
} from '@ant-design/icons';

const POStatisticsCards = ({ stats, completionRate }) => {
  return (
    <Row gutter={[20, 20]} style={{ marginBottom: 28 }}>
      <Col xs={24} sm={12} lg={6}>
        <Card
          bordered={false}
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 16,
            boxShadow: '0 8px 24px rgba(102, 126, 234, 0.35)',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          <div style={{ position: 'absolute', right: -20, top: -20, opacity: 0.1 }}>
            <FileTextOutlined style={{ fontSize: 120 }} />
          </div>
          <Statistic
            title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: 500 }}>Total Purchase Orders</span>}
            value={stats.total}
            prefix={<FileTextOutlined />}
            valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 'bold' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card
          bordered={false}
          style={{
            background: 'linear-gradient(135deg, #ff9a44 0%, #fc6076 100%)',
            borderRadius: 16,
            boxShadow: '0 8px 24px rgba(252, 96, 118, 0.35)',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          <div style={{ position: 'absolute', right: -20, top: -20, opacity: 0.1 }}>
            <ClockCircleOutlined style={{ fontSize: 120 }} />
          </div>
          <Statistic
            title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: 500 }}>Pending</span>}
            value={stats.pending}
            prefix={<ClockCircleOutlined />}
            valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 'bold' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card
          bordered={false}
          style={{
            background: 'linear-gradient(135deg, #17ead9 0%, #16cfd9ff 100%)',
            borderRadius: 16,
            boxShadow: '0 8px 24px rgba(96, 120, 234, 0.35)',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          <div style={{ position: 'absolute', right: -20, top: -20, opacity: 0.1 }}>
            <SyncOutlined style={{ fontSize: 120 }} />
          </div>
          <Statistic
            title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: 500 }}>In Progress</span>}
            value={stats.inProgress}
            prefix={<SyncOutlined spin={stats.inProgress > 0} />}
            valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 'bold' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card
          bordered={false}
          style={{
            background: 'linear-gradient(135deg, #11998e 0%, #3abdccff 100%)',
            borderRadius: 16,
            boxShadow: '0 8px 24px rgba(56, 239, 125, 0.35)',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          <div style={{ position: 'absolute', right: -20, top: -20, opacity: 0.1 }}>
            <CheckCircleOutlined style={{ fontSize: 120 }} />
          </div>
          <Statistic
            title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: 500 }}>Completed</span>}
            value={stats.completed}
            prefix={<CheckCircleOutlined />}
            valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 'bold' }}
            suffix={
              <span style={{ fontSize: 14, marginLeft: 8, opacity: 0.9 }}>
                ({completionRate}%)
              </span>
            }
          />
        </Card>
      </Col>
    </Row>
  );
};

export default POStatisticsCards;