import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, Button, message, Tag, Table, Spin, Typography, Select } from 'antd';
import { 
  FileTextOutlined, 
  ReloadOutlined, 
  EyeOutlined, 
  PlayCircleOutlined
} from '@ant-design/icons';
import axios from 'axios';
import POViewModal from './POViewModal';

const { Title, Text } = Typography;
const { Option } = Select;

const OperatorActivities = ({ operator, onPOSelected }) => {
  const [loading, setLoading] = useState(false);
  const [activities, setActivities] = useState([]);
  const [selectedPO, setSelectedPO] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  const operatorId = operator?.employee_id;
  const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000';

  useEffect(() => {
    fetchActivities();
    
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const filteredActivities = useMemo(() => {
    if (statusFilter === 'all') {
      return activities;
    }
    return activities.filter(a => a.individualStatus === statusFilter);
  }, [statusFilter, activities]);

  const statusCounts = useMemo(() => ({
    pending: activities.filter(a => a.individualStatus === 'Pending').length,
    inProgress: activities.filter(a => a.individualStatus === 'In Progress').length,
    completed: activities.filter(a => a.individualStatus === 'Completed').length,
    total: activities.length
  }), [activities]);

  const fetchActivities = async () => {
    if (!operatorId) {
      message.error('Operator information missing. Please re-login.');
      return;
    }
    
    try {
      setLoading(true);
      
      const response = await axios.get(`${API_URL}/api/purchase-orders`);
      const allPOs = response.data.purchase_orders || [];
      
      const operatorPOs = allPOs.filter((po) => {
        if (!po.assigned_operator) return false;
        const operatorIds = po.assigned_operator.split(',').map(id => id.trim());
        return operatorIds.includes(operatorId);
      });
      
      const activitiesWithStatus = await Promise.all(
        operatorPOs.map(async (po) => {
          try {
            const statusRes = await axios.get(
              `${API_URL}/api/purchase-orders/${po.id}/operator-status`,
              { params: { operator_id: operatorId } }
            );
            
            const individualStatus = statusRes.data?.status || 'Pending';
            
            const myEquipment = (po.equipment_items || []).filter(item => {
              const assignedOps = item.assigned_operators || '';
              const opIds = assignedOps.split(',').map(id => id.trim());
              return opIds.includes(operatorId);
            });
            
            return {
              ...po,
              individualStatus,
              myEquipment
            };
          } catch (err) {
            console.error('Error fetching status for PO:', po.id, err);
            return {
              ...po,
              individualStatus: 'Pending',
              myEquipment: []
            };
          }
        })
      );
      
      setActivities(activitiesWithStatus);
      
    } catch (error) {
      console.error('Error fetching activities:', error);
      message.error('Failed to fetch activities');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = useCallback((po) => {
    setSelectedPO(po);
    setModalVisible(true);
  }, []);

  const handleStartTask = useCallback(async (po) => {
    try {
      await axios.put(
        `${API_URL}/api/purchase-orders/${po.id}/status`,
        null,
        {
          params: {
            status: 'In Progress',
            operator_id: operatorId,
          },
        }
      );
      
      message.success('Task started successfully!');
      await fetchActivities();
      
      if (onPOSelected) {
        onPOSelected(po);
      }
    } catch (error) {
      console.error('Error starting task:', error);
      message.error('Failed to start task');
    }
  }, [API_URL, operatorId, onPOSelected]);

  const handleContinue = useCallback((po) => {
    if (onPOSelected) {
      onPOSelected(po);
    }
  }, [onPOSelected]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'In Progress':
        return 'processing';
      case 'Pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const columns = useMemo(() => [
    {
      title: 'Sl No',
      key: 'slno',
      width: 70,
      align: 'center',
      render: (text, record, index) => index + 1,
      fixed: isMobile ? false : 'left'
    },
    {
      title: 'PO Number',
      dataIndex: 'po_number',
      key: 'po_number',
      width: 150,
      align: 'center',
      fixed: isMobile ? false : 'left',
      render: (text) => <strong style={{ color: '#1890ff' }}>{text}</strong>
    },
    {
      title: 'Equipment',
      key: 'equipment',
      width: 200,
      align: 'center',
      render: (_, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          {record.myEquipment.length === 0 ? (
            <span style={{ color: '#999' }}>-</span>
          ) : (
            record.myEquipment.map((item, idx) => (
              <Tag 
                key={idx} 
                color="blue"
              >
                {item.equipment_name}
              </Tag>
            ))
          )}
        </div>
      )
    },
    {
      title: 'Product Name',
      dataIndex: 'product_name',
      key: 'product_name',
      width: 150,
      align: 'center',
      render: (text) => text || 'N/A'
    },
    {
      title: 'Customer',
      dataIndex: 'customer_details',
      key: 'customer_details',
      width: 200,
      align: 'center',
      ellipsis: true,
      render: (text) => text?.substring(0, 40) + (text?.length > 40 ? '...' : '')
    },
    {
      title: 'Created Date',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 120,
      align: 'center',
      sorter: (a, b) => new Date(a.created_at) - new Date(b.created_at),
      render: (date) => new Date(date).toLocaleDateString()
    },
    {
      title: 'Status',
      key: 'status',
      width: 130,
      align: 'center',
      render: (_, record) => (
        <Tag color={getStatusColor(record.individualStatus)}>
          {record.individualStatus}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      align: 'center',
      fixed: isMobile ? false : 'right',
      render: (text, record) => {
        const status = record.individualStatus;
        
        return (
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            {status === 'Pending' && (
              <>
                <Button
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => handleViewDetails(record)}
                >
                  View
                </Button>
                <Button
                  size="small"
                  type="primary"
                  icon={<PlayCircleOutlined />}
                  onClick={() => handleStartTask(record)}
                  style={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none'
                  }}
                >
                  Start
                </Button>
              </>
            )}
            
            {status === 'In Progress' && (
              <>
                <Button
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => handleViewDetails(record)}
                >
                  View
                </Button>
                <Button
                  size="small"
                  type="primary"
                  style={{ background: '#52c41a', borderColor: '#52c41a' }}
                  onClick={() => handleContinue(record)}
                >
                  Continue
                </Button>
              </>
            )}
            
            {status === 'Completed' && (
              <Button
                size="small"
                icon={<EyeOutlined />}
                onClick={() => handleViewDetails(record)}
                style={{ minWidth: 120 }}
                type="default"
              >
                View Details
              </Button>
            )}
          </div>
        );
      }
    }
  ], [isMobile, handleViewDetails, handleStartTask, handleContinue]);

  if (loading) {
    return (
      <div style={{ 
        textAlign: 'center', 
        padding: 60,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Spin size="large" />
        <p style={{ marginTop: 16 }}>Loading your activities...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Card
        style={{
          flex: 1,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          overflow: 'hidden'
        }}
        bodyStyle={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: '24px',
          overflow: 'hidden'
        }}
      >
        <div style={{ marginBottom: 16 }}>
          <Title level={4} style={{ margin: 0, color: "#1890ff", marginBottom: 4 }}>
            <FileTextOutlined /> Assigned Tasks
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            View and manage your calibration activities
          </Text>
        </div>

        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          alignItems: 'center', 
          marginBottom: 24, 
          flexWrap: 'wrap', 
          gap: 12 
        }}>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 180 }}
            placeholder="Filter by status"
          >
            <Option value="all">All</Option>
            <Option value="Pending">Pending</Option>
            <Option value="In Progress">In Progress</Option>
            <Option value="Completed">Completed</Option>
          </Select>
          
          <Button icon={<ReloadOutlined />} onClick={fetchActivities}>
            Refresh
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={filteredActivities.map(activity => ({ ...activity, key: activity.id }))}
          loading={loading}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} activities`,
            pageSizeOptions: ['10', '20', '50', '100']
          }}
          scroll={{ x: 1400 }}
          bordered
          size={isMobile ? 'small' : 'middle'}
          locale={{
            emptyText: (
              <div style={{ padding: 40, color: '#999' }}>
                <FileTextOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                <p style={{ fontSize: 16 }}>No activities found</p>
                <p style={{ fontSize: 14 }}>Try changing the filter or check back later</p>
              </div>
            )
          }}
        />
      </Card>

      <POViewModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        selectedPO={selectedPO}
        isMobile={isMobile}
        operatorId={operatorId}
        onStartTask={handleStartTask}
        onContinueWork={handleContinue}
        hasCalibration={false}
      />
    </div>
  );
};

export default OperatorActivities;