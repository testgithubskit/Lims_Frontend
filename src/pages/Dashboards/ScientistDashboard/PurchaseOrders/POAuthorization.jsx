import React, { useState, useEffect } from 'react';
import { Button, message, Table, Card, Tag, Space, Modal } from 'antd';
import { 
  ReloadOutlined, 
  EyeOutlined,
  ShoppingOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import axios from 'axios';

const POAuthorization = ({ scientistId }) => {
  const [loading, setLoading] = useState(false);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [activeFilter, setActiveFilter] = useState('total');
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedPO, setSelectedPO] = useState(null);
  
  const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000';

  useEffect(() => {
    fetchAuthorizationData();
  }, [scientistId]);

  useEffect(() => {
    filterOrders();
  }, [activeFilter, purchaseOrders]);

  const fetchAuthorizationData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/api/purchase-orders/scientist/my-pos?scientist_id=${scientistId}`
      );
      
      const pos = response.data.purchase_orders || [];
      
      // Fetch operator details AND calibration approval status for each PO
      const posWithStatus = await Promise.all(pos.map(async (po) => {
        try {
          // Get operator individual status
          const detailsResponse = await axios.get(
            `${API_URL}/api/purchase-orders/${po.id}/operator-details`
          );
          
          // Get calibration approval status
          const calibrationsResponse = await axios.get(
            `${API_URL}/api/approvals/po/${po.id}/calibrations`
          );
          
          const operatorDetails = detailsResponse.data.operator_details || [];
          const calibrations = calibrationsResponse.data.calibrations || [];
          
          // Group calibrations by operator_id and get latest status for each
          const latestCalibrations = {};
          calibrations.forEach(cal => {
            const key = `${cal.operator_employee_id}_${cal.calibration_type}`;
            if (!latestCalibrations[key] || 
                new Date(cal.created_at) > new Date(latestCalibrations[key].created_at)) {
              latestCalibrations[key] = cal;
            }
          });
          
          // Merge operator details with latest calibration approval status
          const enrichedOperatorDetails = operatorDetails.map(op => {
            const key = `${op.operator_id}_${op.calibration_type}`;
            const latestCal = latestCalibrations[key];
            
            return {
              ...op,
              scientist_approval_status: latestCal?.approval_status || null,
              scientist_remarks: latestCal?.scientist_remarks || null
            };
          });
          
          return {
            ...po,
            operatorDetails: enrichedOperatorDetails
          };
        } catch (error) {
          console.error(`Error fetching details for PO ${po.id}:`, error);
          return {
            ...po,
            operatorDetails: []
          };
        }
      }));
      
      setPurchaseOrders(posWithStatus);
    } catch (error) {
      console.error('Error fetching authorization data:', error);
      message.error('Failed to fetch authorization data');
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    if (activeFilter === 'total') {
      // All POs sent to operators
      setFilteredOrders(purchaseOrders.filter(po => 
        po.workflow_stage === 'operator_assigned' || po.workflow_stage === 'completed'
      ));
    } else if (activeFilter === 'pending') {
      // No operators have started yet (all are in Pending status)
      setFilteredOrders(purchaseOrders.filter(po => {
        if (po.workflow_stage !== 'operator_assigned') return false;
        return po.operatorDetails?.every(op => op.status === 'Pending');
      }));
    } else if (activeFilter === 'in-progress') {
      // At least one operator started BUT NOT all completed AND approved by scientist
      setFilteredOrders(purchaseOrders.filter(po => {
        if (po.workflow_stage !== 'operator_assigned') return false;
        
        const details = po.operatorDetails || [];
        
        // Check if at least one operator has started
        const hasStarted = details.some(op => 
          op.status === 'In Progress' || op.status === 'Completed'
        );
        
        if (!hasStarted) return false;
        
        // Check if ALL operators have completed their tasks
        const allCompleted = details.every(op => op.status === 'Completed');
        
        if (!allCompleted) {
          // If not all completed, it's definitely in progress
          return true;
        }
        
        // If all completed, check if ALL are approved by scientist
        const allApproved = details.every(op => 
          op.scientist_approval_status === 'approved'
        );
        
        // In progress only if NOT all approved
        return !allApproved;
      }));
    } else if (activeFilter === 'completed') {
      // ALL operators completed AND ALL approved by scientist
      setFilteredOrders(purchaseOrders.filter(po => {
        const details = po.operatorDetails || [];
        
        if (details.length === 0) return false;
        
        // All operator tasks must be completed
        const allOpsCompleted = details.every(op => op.status === 'Completed');
        
        if (!allOpsCompleted) return false;
        
        // All completed tasks must be approved by scientist
        const allApproved = details.every(op => 
          op.scientist_approval_status === 'approved'
        );
        
        return allApproved;
      }));
    }
  };

  const handleViewDetails = (po) => {
    setSelectedPO(po);
    setDetailsModalVisible(true);
  };

  // Calculate stats based on corrected logic
  const stats = {
    total: purchaseOrders.filter(po => 
      po.workflow_stage === 'operator_assigned' || po.workflow_stage === 'completed'
    ).length,
    pending: purchaseOrders.filter(po => {
      if (po.workflow_stage !== 'operator_assigned') return false;
      return po.operatorDetails?.every(op => op.status === 'Pending');
    }).length,
    inProgress: purchaseOrders.filter(po => {
      if (po.workflow_stage !== 'operator_assigned') return false;
      
      const details = po.operatorDetails || [];
      const hasStarted = details.some(op => 
        op.status === 'In Progress' || op.status === 'Completed'
      );
      
      if (!hasStarted) return false;
      
      const allCompleted = details.every(op => op.status === 'Completed');
      
      if (!allCompleted) return true;
      
      const allApproved = details.every(op => 
        op.scientist_approval_status === 'approved'
      );
      
      return !allApproved;
    }).length,
    completed: purchaseOrders.filter(po => {
      const details = po.operatorDetails || [];
      
      if (details.length === 0) return false;
      
      const allOpsCompleted = details.every(op => op.status === 'Completed');
      
      if (!allOpsCompleted) return false;
      
      const allApproved = details.every(op => 
        op.scientist_approval_status === 'approved'
      );
      
      return allApproved;
    }).length
  };

  const columns = [
    {
      title: 'Sl No',
      key: 'slno',
      width: 70,
      align: 'center',
      render: (text, record, index) => index + 1
    },
    {
      title: 'PO Number',
      dataIndex: 'po_number',
      key: 'po_number',
      width: 140,
      align: 'center'
    },
    {
      title: 'Product Name',
      dataIndex: 'product_name',
      key: 'product_name',
      width: 180,
      align: 'center'
    },
    {
      title: 'Customer Details',
      dataIndex: 'customer_details',
      key: 'customer_details',
      width: 200,
      align: 'center',
      ellipsis: true
    },
    {
      title: 'Overall Status',
      key: 'overall_status',
      width: 150,
      align: 'center',
      render: (_, record) => {
        const details = record.operatorDetails || [];
        
        if (details.length === 0) {
          return <Tag color="default">No Operators</Tag>;
        }
        
        const allPending = details.every(op => op.status === 'Pending');
        const allCompleted = details.every(op => op.status === 'Completed');
        const allApproved = details.every(op => 
          op.scientist_approval_status === 'approved'
        );
        
        let status, color;
        if (allCompleted && allApproved) {
          status = 'Completed';
          color = 'success';
        } else if (allPending) {
          status = 'Pending';
          color = 'orange';
        } else {
          status = 'In Progress';
          color = 'processing';
        }
        
        return <Tag color={color}>{status}</Tag>;
      }
    },
    {
      title: 'Actions',
      key: 'action',
      width: 120,
      align: 'center',
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetails(record)}
        >
          View
        </Button>
      )
    }
  ];

  if (loading && purchaseOrders.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <div className="spinner"></div>
        <p style={{ marginTop: 24, fontSize: 16, color: '#666' }}>Loading authorization data...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* Statistics Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: 20, 
        marginBottom: 24 
      }}>
        <Card
          hoverable
          onClick={() => setActiveFilter('total')}
          style={{
            background: activeFilter === 'total' ? 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)' : '#fff',
            color: activeFilter === 'total' ? '#fff' : '#262626',
            border: activeFilter === 'total' ? 'none' : '2px solid #1890ff',
            borderRadius: 12,
            cursor: 'pointer'
          }}
          bodyStyle={{ padding: '24px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <p style={{ margin: 0, fontSize: 14, opacity: 0.9 }}>Total</p>
              <h2 style={{ margin: '12px 0 0', fontSize: 36, fontWeight: 700 }}>{stats.total}</h2>
            </div>
            <ShoppingOutlined style={{ fontSize: 40, opacity: 0.3 }} />
          </div>
        </Card>

        <Card
          hoverable
          onClick={() => setActiveFilter('pending')}
          style={{
            background: activeFilter === 'pending' ? 'linear-gradient(135deg, #faad14 0%, #fa8c16 100%)' : '#fff',
            color: activeFilter === 'pending' ? '#fff' : '#262626',
            border: activeFilter === 'pending' ? 'none' : '2px solid #faad14',
            borderRadius: 12,
            cursor: 'pointer'
          }}
          bodyStyle={{ padding: '24px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <p style={{ margin: 0, fontSize: 14, opacity: 0.9 }}>Pending</p>
              <h2 style={{ margin: '12px 0 0', fontSize: 36, fontWeight: 700 }}>{stats.pending}</h2>
            </div>
            <ClockCircleOutlined style={{ fontSize: 40, opacity: 0.3 }} />
          </div>
        </Card>

        <Card
          hoverable
          onClick={() => setActiveFilter('in-progress')}
          style={{
            background: activeFilter === 'in-progress' ? 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)' : '#fff',
            color: activeFilter === 'in-progress' ? '#fff' : '#262626',
            border: activeFilter === 'in-progress' ? 'none' : '2px solid #1890ff',
            borderRadius: 12,
            cursor: 'pointer'
          }}
          bodyStyle={{ padding: '24px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <p style={{ margin: 0, fontSize: 14, opacity: 0.9 }}>In Progress</p>
              <h2 style={{ margin: '12px 0 0', fontSize: 36, fontWeight: 700 }}>{stats.inProgress}</h2>
            </div>
            <SyncOutlined spin style={{ fontSize: 40, opacity: 0.3 }} />
          </div>
        </Card>

        <Card
          hoverable
          onClick={() => setActiveFilter('completed')}
          style={{
            background: activeFilter === 'completed' ? 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)' : '#fff',
            color: activeFilter === 'completed' ? '#fff' : '#262626',
            border: activeFilter === 'completed' ? 'none' : '2px solid #52c41a',
            borderRadius: 12,
            cursor: 'pointer'
          }}
          bodyStyle={{ padding: '24px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <p style={{ margin: 0, fontSize: 14, opacity: 0.9 }}>Completed</p>
              <h2 style={{ margin: '12px 0 0', fontSize: 36, fontWeight: 700 }}>{stats.completed}</h2>
            </div>
            <CheckCircleOutlined style={{ fontSize: 40, opacity: 0.3 }} />
          </div>
        </Card>
      </div>

      {/* Purchase Orders Table */}
      <Card
        bordered={false}
        style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
        bodyStyle={{ padding: 0 }}
      >
        <div style={{ 
          padding: '20px 24px',
          background: '#fafafa',
          borderBottom: '1px solid #f0f0f0',
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
              <FileTextOutlined style={{ marginRight: 8, color: '#1890ff' }} />
              Purchase Orders - {activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1).replace('-', ' ')}
            </h3>
            <p style={{ margin: '4px 0 0', color: '#8c8c8c', fontSize: 13 }}>
              View and track operator assignments
            </p>
          </div>
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchAuthorizationData} 
              loading={loading}
            >
              Refresh
            </Button>
          </Space>
        </div>

        <div style={{ padding: '16px 24px' }}>
          <Table
            dataSource={filteredOrders}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{ 
              pageSize: 10,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} orders`
            }}
            scroll={{ x: 1000 }}
            bordered
          />
        </div>
      </Card>

      {/* View Details Modal */}
      <Modal
        title={
          <div style={{ fontSize: 18, fontWeight: 600, color: '#1890ff' }}>
            <FileTextOutlined /> Operator Task Details - {selectedPO?.po_number}
          </div>
        }
        open={detailsModalVisible}
        onCancel={() => {
          setDetailsModalVisible(false);
          setSelectedPO(null);
        }}
        width={1000}
        footer={null}
      >
        {selectedPO && (
          <Table
            dataSource={selectedPO.operatorDetails || []}
            rowKey="operator_id"
            pagination={false}
            bordered
            columns={[
              {
                title: 'Sl No',
                key: 'slno',
                width: 70,
                align: 'center',
                render: (text, record, index) => index + 1
              },
              {
                title: 'Assigned Operator',
                key: 'operator',
                width: 200,
                render: (_, record) => (
                  <div>
                    <div style={{ fontWeight: 600 }}>{record.operator_name}</div>
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                      ID: {record.operator_id}
                    </div>
                  </div>
                )
              },
              {
                title: 'Operator Status',
                dataIndex: 'status',
                key: 'status',
                width: 140,
                align: 'center',
                render: (status) => {
                  const config = {
                    'Pending': { color: 'orange', icon: <ClockCircleOutlined />, text: 'Not Started' },
                    'In Progress': { color: 'blue', icon: <SyncOutlined spin />, text: 'In Progress' },
                    'Completed': { color: 'green', icon: <CheckCircleOutlined />, text: 'Completed' }
                  };
                  const statusConfig = config[status] || { color: 'default', icon: null, text: status };
                  return (
                    <Tag color={statusConfig.color} icon={statusConfig.icon}>
                      {statusConfig.text}
                    </Tag>
                  );
                }
              },
              {
                title: 'Scientist Approval',
                key: 'scientist_approval',
                width: 160,
                align: 'center',
                render: (_, record) => {
                  if (!record.scientist_approval_status) {
                    return <span style={{ color: '#999' }}>Pending Operator</span>;
                  }
                  const config = {
                    'pending': { color: 'orange', text: 'Pending Review' },
                    'approved': { color: 'green', text: 'Approved' },
                    'rejected': { color: 'red', text: 'Rejected' }
                  };
                  const approvalConfig = config[record.scientist_approval_status];
                  return (
                    <Tag color={approvalConfig.color}>
                      {approvalConfig.text}
                    </Tag>
                  );
                }
              },
              {
                title: 'Scientist Remarks',
                dataIndex: 'scientist_remarks',
                key: 'scientist_remarks',
                width: 200,
                render: (remarks) => remarks || <span style={{ color: '#999' }}>-</span>
              }
            ]}
          />
        )}
      </Modal>

      <style>{`
        .spinner {
          border: 4px solid #f3f3f3;
          border-top: 4px solid #1890ff;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
          margin: 0 auto;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default POAuthorization;