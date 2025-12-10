import React, { useState, useEffect } from 'react';
import { Button, message, Table, Card, Space } from 'antd';
import { 
  ReloadOutlined, 
  EyeOutlined,
  EditOutlined,
  ShoppingOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import axios from 'axios';
import PODetailsModal from './components/PODetailsModal';

const POQuotations = ({ refreshTrigger, scientistId, onEditPO }) => {
  const [loading, setLoading] = useState(false);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedPO, setSelectedPO] = useState(null);

  useEffect(() => {
    fetchPurchaseOrders();
  }, [refreshTrigger, scientistId]);

  const fetchPurchaseOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:8000/api/purchase-orders/scientist/my-pos?scientist_id=${scientistId}`
      );
      const pos = response.data.purchase_orders || [];
      setPurchaseOrders(pos);
    } catch (error) {
      console.error('Error fetching purchase orders:', error);
      message.error('Failed to fetch purchase orders');
    } finally {
      setLoading(false);
    }
  };

  const handleViewPO = (po) => {
    setSelectedPO(po);
    setViewModalVisible(true);
  };

  const handleEditPO = (po) => {
    if (onEditPO) {
      onEditPO(po);
    }
  };

  if (loading && purchaseOrders.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <div className="spinner"></div>
        <p style={{ marginTop: 24, fontSize: 16, color: '#666' }}>Loading purchase orders...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '0 8px' }}>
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
              <ShoppingOutlined style={{ marginRight: 8, color: '#1890ff' }} />
              Purchase Orders
            </h3>
            <p style={{ margin: '4px 0 0', color: '#8c8c8c', fontSize: 13 }}>
              Complete POs and assign to operators
            </p>
          </div>
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchPurchaseOrders} 
              loading={loading}
            >
              Refresh
            </Button>
          </Space>
        </div>

        <div style={{ padding: '16px 24px' }}>
          <Table
            dataSource={purchaseOrders}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 1000 }}
          >
            <Table.Column
              title="Sl No."
              key="index"
              width={80}
              align="center"
              render={(_, __, index) => index + 1}
            />

            <Table.Column
              title="PO Number"
              dataIndex="po_number"
              key="po_number"
              width={140}
              align="center"
              render={(text, record) => (
                <div>
                  <div style={{ fontWeight: 600, color: '#1890ff' }}>{text}</div>
                  <div style={{ fontSize: 11, color: '#8c8c8c' }}>
                    <CalendarOutlined /> {new Date(record.created_at).toLocaleDateString()}
                  </div>
                </div>
              )}
            />

            <Table.Column
              title="Product Name"
              dataIndex="product_name"
              key="product_name"
              width={180}
              align="center"
            />

            <Table.Column
              title="Customer Details"
              dataIndex="customer_details"
              key="customer_details"
              width={200}
              align="center"
              ellipsis={true}
            />

            <Table.Column
              title="Actions"
              key="action"
              width={180}
              align="center"
              render={(_, record) => (
                <Space size={6}>
                  <Button
                    type="default"
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => handleViewPO(record)}
                  >
                    View
                  </Button>
                  
                  {/* Show Edit button only for POs that need scientist action */}
                  {(record.workflow_stage === 'supervisor_created' || 
                    record.workflow_stage === 'scientist_assigned') && (
                    <Button
                      type="primary"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => handleEditPO(record)}
                    >
                      Edit
                    </Button>
                  )}
                </Space>
              )}
            />
          </Table>
        </div>
      </Card>

      {/* PO Details Modal */}
      <PODetailsModal
        visible={viewModalVisible}
        onClose={() => setViewModalVisible(false)}
        selectedPO={selectedPO}
      />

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

export default POQuotations;