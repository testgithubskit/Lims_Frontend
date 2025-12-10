import React from 'react';
import { Modal, Button, Card, Table, Tag, Avatar, Progress, Spin, Row, Col } from 'antd';
import {
  TeamOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  ClockCircleOutlined,
  FileDoneOutlined,
  UserOutlined
} from '@ant-design/icons';

const POOperatorModal = ({ 
  visible, 
  onClose, 
  operatorDetails,
  operatorLoading,
  onViewReport 
}) => {
  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <TeamOutlined style={{ fontSize: 20, color: '#fff' }} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>Operator Status & Reports</div>
            <div style={{ fontSize: 12, color: '#8c8c8c', fontWeight: 400 }}>
              Track individual operator progress
            </div>
          </div>
        </div>
      }
      open={visible}
      onCancel={onClose}
      width={850}
      footer={[
        <Button 
          key="close" 
          type="primary"
          onClick={onClose}
          style={{ 
            borderRadius: 8,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none'
          }}
        >
          Close
        </Button>
      ]}
    >
      {operatorLoading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Spin size="large" />
          <p style={{ marginTop: 20, color: '#666' }}>Loading operator details...</p>
        </div>
      ) : operatorDetails ? (
        <div>
          <Card 
            style={{ 
              marginBottom: 24, 
              background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%)',
              borderRadius: 12,
              border: 'none'
            }}
          >
            <Row gutter={24} align="middle">
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: 28, 
                    fontWeight: 'bold', 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    {operatorDetails.po_number}
                  </div>
                  <div style={{ color: '#8c8c8c', fontSize: 13 }}>PO Number</div>
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 'bold', color: '#667eea' }}>
                    {operatorDetails.total_operators}
                  </div>
                  <div style={{ color: '#8c8c8c', fontSize: 13 }}>Total Operators</div>
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Progress 
                    type="circle" 
                    percent={Math.round((operatorDetails.completed_count / operatorDetails.total_operators) * 100)}
                    width={70}
                    strokeColor={{
                      '0%': '#667eea',
                      '100%': '#38ef7d',
                    }}
                    format={() => (
                      <span style={{ fontSize: 14, fontWeight: 600 }}>
                        {operatorDetails.completed_count}/{operatorDetails.total_operators}
                      </span>
                    )}
                  />
                  <div style={{ color: '#8c8c8c', fontSize: 13, marginTop: 8 }}>Progress</div>
                </div>
              </Col>
            </Row>
          </Card>

          <Table
            dataSource={operatorDetails.operator_details}
            rowKey="operator_id"
            pagination={false}
            bordered
            style={{ borderRadius: 12, overflow: 'hidden' }}
          >
            <Table.Column
              title="Operator"
              key="operator"
              render={(_, record) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar 
                    size={44} 
                    icon={<UserOutlined />} 
                    style={{ 
                      background: record.calibration_id 
                        ? 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
                        : 'linear-gradient(135deg, #ff9a44 0%, #fc6076 100%)'
                    }} 
                  />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{record.operator_name}</div>
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>ID: {record.operator_id}</div>
                  </div>
                </div>
              )}
            />
            <Table.Column
              title="Status"
              key="status"
              width={140}
              align="center"
              render={(_, record) => {
                const status = record.status || 'Pending';
                return (
                  <Tag
                    icon={
                      status === 'Completed'
                        ? <CheckCircleOutlined />
                        : status === 'In Progress'
                        ? <SyncOutlined spin />
                        : <ClockCircleOutlined />
                    }
                    color={
                      status === 'Completed'
                        ? 'success'
                        : status === 'In Progress'
                        ? 'processing'
                        : 'warning'
                    }
                    style={{ fontSize: 13, padding: '4px 14px', borderRadius: 20 }}
                  >
                    {status}
                  </Tag>
                );
              }}
            />
            <Table.Column
              title="Completed At"
              key="completed_at"
              width={180}
              render={(_, record) => (
                record.completed_at ? (
                  <span style={{ color: '#38ef7d', fontWeight: 500 }}>
                    {new Date(record.completed_at).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                ) : (
                  <span style={{ color: '#bfbfbf' }}>—</span>
                )
              )}
            />
            <Table.Column
              title="Report"
              key="report"
              width={120}
              align="center"
              render={(_, record) => (
                <Button
                  type="primary"
                  size="small"
                  icon={<FileDoneOutlined />}
                  disabled={!record.calibration_id}
                  onClick={() => onViewReport(record.calibration_id, record.operator_name, record.calibration_type)}
                  style={{ 
                    borderRadius: 8,
                    background: record.calibration_id 
                      ? 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' 
                      : undefined,
                    border: 'none'
                  }}
                >
                  View
                </Button>
              )}
            />
          </Table>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 60, color: '#bfbfbf' }}>
          <TeamOutlined style={{ fontSize: 48, marginBottom: 16 }} />
          <p>No operator details available</p>
        </div>
      )}
    </Modal>
  );
};

export default POOperatorModal;