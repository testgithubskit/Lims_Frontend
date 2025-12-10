import React, { useState, useEffect } from 'react';
import { Button, message, Tag, Badge, Table, Card, Tooltip, Space, Avatar } from 'antd';
import {
  ReloadOutlined,
  EyeOutlined,
  TeamOutlined,
  UserOutlined,
  CalendarOutlined,
  ShoppingOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  ExperimentOutlined
} from '@ant-design/icons';
import axios from 'axios';
import AutocollimatorReportViewer from '../Operator/r1/AutocollimatorReportViewer';
import ClinometerReportViewer from '../Operator/r1/ClinometerReportViewer';
import PODetailsModal from './components/PODetailsModal';
import POOperatorModal from './components/POOperatorModal';
import SupervisorApprovedReportsModal from './components/SupervisorApprovedReportsModal';

const POQuotations = ({ refreshTrigger }) => {
  const [loading, setLoading] = useState(false);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedPO, setSelectedPO] = useState(null);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [clinReportModalVisible, setClinReportModalVisible] = useState(false);
  const [selectedCalibrationId, setSelectedCalibrationId] = useState(null);
  const [selectedClinCalibrationId, setSelectedClinCalibrationId] = useState(null);
  const [calibrations, setCalibrations] = useState({});

  const [operatorModalVisible, setOperatorModalVisible] = useState(false);
  const [operatorDetails, setOperatorDetails] = useState(null);
  const [operatorLoading, setOperatorLoading] = useState(false);

  const [approvedReportsModalVisible, setApprovedReportsModalVisible] = useState(false);
  const [approvedReports, setApprovedReports] = useState([]);
  const [approvedReportsLoading, setApprovedReportsLoading] = useState(false);

  useEffect(() => {
    fetchPurchaseOrders();
  }, [refreshTrigger]);

  useEffect(() => {
    filterOrders();
  }, [activeFilter, purchaseOrders]);

  const fetchPurchaseOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8000/api/purchase-orders/supervisor/po-list');
      const pos = response.data.purchase_orders || [];
      setPurchaseOrders(pos);

      for (const po of pos) {
        if (po.status === 'Completed' || po.status === 'In Progress') {
          fetchCalibrationForPO(po.id);
        }
      }
    } catch (error) {
      console.error('Error fetching purchase orders:', error);
      message.error('Failed to fetch purchase orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchCalibrationForPO = async (poId) => {
    try {
      const entries = [];

      try {
        const autoResponse = await axios.get(`http://localhost:8000/api/autocollimator/calibrations/po/${poId}`);
        if (autoResponse.data.calibrations && autoResponse.data.calibrations.length > 0) {
          autoResponse.data.calibrations.forEach(cal => {
            entries.push({
              id: cal.id,
              operator_employee_id: cal.operator_employee_id,
              type: 'autocollimator'
            });
          });
        }
      } catch (error) {
        console.error('No autocollimator calibrations for PO:', poId, error);
      }

      try {
        const clinResponse = await axios.get(`http://localhost:8000/api/clinometer/calibrations/po/${poId}`);
        if (clinResponse.data.calibrations && clinResponse.data.calibrations.length > 0) {
          clinResponse.data.calibrations.forEach(cal => {
            entries.push({
              id: cal.id,
              operator_employee_id: cal.operator_employee_id,
              type: 'clinometer'
            });
          });
        }
      } catch (error) {
        console.error('No clinometer calibrations for PO:', poId, error);
      }

      if (entries.length > 0) {
        setCalibrations(prev => ({
          ...prev,
          [poId]: entries
        }));
      }
    } catch (error) {
      console.error('Error fetching calibration for PO:', poId, error);
    }
  };

  const filterOrders = () => {
    if (activeFilter === 'all') {
      setFilteredOrders(purchaseOrders);
    } else {
      setFilteredOrders(purchaseOrders.filter(po => po.status === activeFilter));
    }
  };

  const handleCardClick = (filterType) => {
    setActiveFilter(filterType);
  };

  const handleViewPO = (po) => {
    setSelectedPO(po);
    setViewModalVisible(true);
  };

  const handleViewOperators = async (po) => {
    setSelectedPO(po);
    setOperatorLoading(true);
    setOperatorModalVisible(true);

    try {
      const response = await axios.get(
        `http://localhost:8000/api/purchase-orders/${po.id}/operator-details`
      );
      setOperatorDetails(response.data);
    } catch (error) {
      console.error('Error fetching operator details:', error);
      message.error('Failed to fetch operator details');
    } finally {
      setOperatorLoading(false);
    }
  };

  const handleViewOperatorReport = (calibrationId, operatorName, calibrationType = 'autocollimator') => {
    if (!calibrationId) {
      message.warning(`No report available for ${operatorName} yet`);
      return;
    }

    setOperatorModalVisible(false);
    if (calibrationType === 'clinometer') {
      setSelectedClinCalibrationId(calibrationId);
      setClinReportModalVisible(true);
    } else {
      setSelectedCalibrationId(calibrationId);
      setReportModalVisible(true);
    }
  };

  const handleViewReport = (po) => {
    const poCalibrations = calibrations[po.id];
    if (poCalibrations && poCalibrations.length > 0) {
      if (poCalibrations.length > 1) {
        handleViewOperators(po);
      } else {
        const entry = poCalibrations[0];
        setSelectedPO(po);
        setViewModalVisible(false);
        if (entry.type === 'clinometer') {
          setSelectedClinCalibrationId(entry.id);
          setClinReportModalVisible(true);
        } else {
          setSelectedCalibrationId(entry.id);
          setReportModalVisible(true);
        }
      }
    } else {
      message.error('No calibration report found for this PO');
    }
  };

  const handleViewApprovedReports = async (po) => {
    setSelectedPO(po);
    setApprovedReportsLoading(true);
    setApprovedReportsModalVisible(true);

    try {
      const response = await axios.get(
        `http://localhost:8000/api/approvals/po/${po.id}/calibrations`
      );

      const approved = response.data.calibrations.filter(
        cal => cal.approval_status === 'approved'
      );

      setApprovedReports(approved);

      if (approved.length === 0) {
        message.info('No approved reports found for this PO');
      }
    } catch (error) {
      console.error('Error fetching approved reports:', error);
      message.error('Failed to fetch approved reports');
    } finally {
      setApprovedReportsLoading(false);
    }
  };

  const parseOperators = (operatorString, nameString) => {
    const ids = operatorString ? operatorString.split(',').map(s => s.trim()) : [];
    const names = nameString ? nameString.split(',').map(s => s.trim()) : [];
    return ids.map((id, idx) => ({
      id,
      name: names[idx] || id
    }));
  };

  const stats = {
    total: purchaseOrders.length,
    pending: purchaseOrders.filter(po => po.status === 'Pending').length,
    inProgress: purchaseOrders.filter(po => po.status === 'In Progress').length,
    completed: purchaseOrders.filter(po => po.status === 'Completed').length
  };

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  if (loading && purchaseOrders.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: 80,
        background: '#f5f7fa',
        borderRadius: 16,
        margin: 24
      }}>
        <div className="spinner"></div>
        <p style={{ marginTop: 24, fontSize: 16, color: '#666' }}>Loading purchase orders...</p>
      </div>
    );
  }

  if (purchaseOrders.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: 80,
        background: '#f5f7fa',
        borderRadius: 16,
        margin: 24
      }}>
        <ShoppingOutlined style={{ fontSize: 64, color: '#bfbfbf', marginBottom: 24 }} />
        <h3 style={{ color: '#595959', marginBottom: 8 }}>No Purchase Orders Yet</h3>
        <p style={{ color: '#8c8c8c' }}>Create a new PO from the Generate PO tab to get started</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '0 8px' }}>
      {/* Purchase Orders Table Card */}
      <Card
        bordered={false}
        style={{
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}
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
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#262626' }}>
              <ShoppingOutlined style={{ marginRight: 8, color: '#1890ff' }} />
              Purchase Orders
              {activeFilter !== 'all' && (
                <Tag color="blue" style={{ marginLeft: 12 }}>
                  {activeFilter}
                </Tag>
              )}
            </h3>
            <p style={{ margin: '4px 0 0', color: '#8c8c8c', fontSize: 13 }}>
              Manage and track all purchase orders
            </p>
          </div>
          <Space>
            <Tag style={{ fontSize: 13, padding: '4px 12px', background: '#e6f7ff', color: '#1890ff', border: '1px solid #91d5ff' }}>
              {filteredOrders.length} Orders
            </Tag>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchPurchaseOrders}
              loading={loading}
              style={{ borderRadius: 6 }}
            >
              Refresh
            </Button>
          </Space>
        </div>

        <div style={{ padding: '16px 24px' }}>
          <Table
            dataSource={filteredOrders}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total, range) => (
                <span style={{ color: '#666' }}>
                  {range[0]}-{range[1]} of {total}
                </span>
              ),
              pageSizeOptions: ['10', '20', '50']
            }}
            scroll={{ x: 1400 }}
          >
            <Table.Column
              title="Sl No."
              key="index"
              width={80}
              align="center"
              render={(_, __, index) => (
                <span style={{ fontWeight: 500, color: '#595959' }}>
                  {index + 1}
                </span>
              )}
            />

            <Table.Column
              title="PO Number"
              dataIndex="po_number"
              key="po_number"
              align="center"
              width={140}
              render={(text, record) => (
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    marginBottom: 4
                  }}>
                    <span style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#1890ff'
                    }}>
                      {text}
                    </span>
                    {/* {record.status === 'In Progress' && (
                      <Badge status="processing" />
                    )}
                    {record.status === 'Completed' && (
                      <Badge status="success" />
                    )} */}
                  </div>
                  <div style={{
                    fontSize: 11,
                    color: '#8c8c8c',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4
                  }}>
                    <CalendarOutlined />
                    {new Date(record.created_at).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              )}
            />

            <Table.Column
              title="Product Name"
              dataIndex="product_name"
              key="product_name"
              align="center"
              width={180}
              render={(text) => (
                <span style={{ color: text ? '#434343' : '#bfbfbf', fontSize: 13 }}>
                  {text || '—'}
                </span>
              )}
            />

            <Table.Column
              title="Customer Details"
              dataIndex="customer_details"
              key="customer_details"
              align="center"
              width={200}
              ellipsis={true}
              render={(text) => (
                <Tooltip title={text}>
                  <div style={{
                    color: '#434343',
                    fontSize: 13
                  }}>
                    {text?.substring(0, 40)}{text?.length > 40 ? '...' : ''}
                  </div>
                </Tooltip>
              )}
            />

            <Table.Column
              title="Actions"
              key="action"
              width={120}
              align="center"
              render={(_, record) => (
                <Space size={6}>
                  <Tooltip title="View Details">
                    <Button
                      type="default"
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={() => handleViewPO(record)}
                      style={{ borderRadius: 4, fontSize: 12 }}
                    >
                      Details
                    </Button>
                  </Tooltip>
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
        calibrations={calibrations}
        onViewReport={handleViewReport}
      />

      {/* Operator Details Modal */}
      <POOperatorModal
        visible={operatorModalVisible}
        onClose={() => {
          setOperatorModalVisible(false);
          setOperatorDetails(null);
        }}
        operatorDetails={operatorDetails}
        operatorLoading={operatorLoading}
        onViewReport={handleViewOperatorReport}
      />

      {/* Approved Reports Modal */}
      <SupervisorApprovedReportsModal
        visible={approvedReportsModalVisible}
        onClose={() => {
          setApprovedReportsModalVisible(false);
          setApprovedReports([]);
        }}
        selectedPO={selectedPO}
        approvedReports={approvedReports}
        loading={approvedReportsLoading}
        onViewReport={(calibrationId, calibrationType) => {
          setApprovedReportsModalVisible(false);
          if (calibrationType === 'clinometer') {
            setSelectedClinCalibrationId(calibrationId);
            setClinReportModalVisible(true);
          } else {
            setSelectedCalibrationId(calibrationId);
            setReportModalVisible(true);
          }
        }}
      />

      {/* Report Viewer Modals */}
      <AutocollimatorReportViewer
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        calibrationId={selectedCalibrationId}
        poNumber={selectedPO?.po_number}
      />
      <ClinometerReportViewer
        visible={clinReportModalVisible}
        onClose={() => setClinReportModalVisible(false)}
        calibrationId={selectedClinCalibrationId}
        poNumber={selectedPO?.po_number}
      />

      <style>{`
        .ant-table-thead > tr > th {
          background: #fafafa !important;
          font-weight: 600 !important;
          color: #262626 !important;
          font-size: 13px !important;
          border-bottom: 2px solid #f0f0f0 !important;
        }
        .ant-table-tbody > tr:hover > td {
          background: #e6f7ff !important;
        }
        .ant-table-tbody > tr > td {
          border-bottom: 1px solid #f0f0f0 !important;
        }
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