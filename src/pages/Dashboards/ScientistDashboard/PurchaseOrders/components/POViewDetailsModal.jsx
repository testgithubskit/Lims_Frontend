import React from 'react';
import { Modal, Table, Tag } from 'antd';
import { 
  UserOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  FileTextOutlined
} from '@ant-design/icons';

const POViewDetailsModal = ({ visible, onClose, selectedPO }) => {
  if (!selectedPO) return null;

  const getStatusConfig = (status) => {
    const configs = {
      'Pending': { color: 'orange', icon: <ClockCircleOutlined />, text: 'Not Started' },
      'In Progress': { color: 'blue', icon: <SyncOutlined spin />, text: 'In Progress' },
      'Completed': { color: 'green', icon: <CheckCircleOutlined />, text: 'Completed' }
    };
    return configs[status] || { color: 'default', icon: null, text: status };
  };

  const operatorColumns = [
    {
      title: 'Sl No',
      key: 'slno',
      width: 80,
      align: 'center',
      render: (text, record, index) => index + 1
    },
    {
      title: 'Assigned Operator',
      dataIndex: 'operator_name',
      key: 'operator_name',
      width: 220,
      render: (text, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <UserOutlined style={{ fontSize: 16, color: '#1890ff' }} />
          <div>
            <div style={{ fontWeight: 600 }}>{text}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>ID: {record.operator_id}</div>
          </div>
        </div>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 160,
      align: 'center',
      render: (status) => {
        const config = getStatusConfig(status);
        return (
          <Tag color={config.color} icon={config.icon} style={{ fontSize: 13, padding: '4px 12px' }}>
            {config.text}
          </Tag>
        );
      }
    },
    {
      title: 'Report',
      key: 'report',
      width: 140,
      align: 'center',
      render: (_, record) => {
        if (record.calibration_id) {
          return (
            <Tag color="green" icon={<FileTextOutlined />} style={{ fontSize: 13, padding: '4px 12px' }}>
              Generated
            </Tag>
          );
        }
        return <span style={{ color: '#999', fontSize: 13 }}>Not Generated</span>;
      }
    }
  ];

  return (
    <Modal
      title={
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 12,
          padding: '8px 0'
        }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <UserOutlined style={{ fontSize: 20, color: '#fff' }} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#262626' }}>
              Assigned Operators - {selectedPO.po_number}
            </div>
            <div style={{ fontSize: 12, color: '#8c8c8c', fontWeight: 400, marginTop: 2 }}>
              View operator assignments and their task status
            </div>
          </div>
        </div>
      }
      open={visible}
      onCancel={onClose}
      width={720}
      footer={null}
      bodyStyle={{ padding: '24px' }}
    >
      <Table
        dataSource={selectedPO.operatorDetails || []}
        columns={operatorColumns}
        rowKey="operator_id"
        pagination={false}
        bordered
        size="middle"
        style={{ borderRadius: 8, overflow: 'hidden' }}
        locale={{
          emptyText: (
            <div style={{ padding: 40, color: '#999' }}>
              <UserOutlined style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }} />
              <p style={{ fontSize: 14 }}>No operators assigned to this PO</p>
            </div>
          )
        }}
      />
    </Modal>
  );
};

export default POViewDetailsModal;