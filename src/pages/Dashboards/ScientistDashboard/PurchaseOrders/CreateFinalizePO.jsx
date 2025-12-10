import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, message, Input, Space } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  FileTextOutlined,
  UserOutlined,
  CommentOutlined
} from '@ant-design/icons';
import axios from 'axios';
import AutocollimatorReportViewer from '../../Operator/r1/AutocollimatorReportViewer';
import ClinometerReportViewer from '../../Operator/r1/ClinometerReportViewer';

const { TextArea } = Input;

const CreateFinalizePO = ({ scientistId }) => {
  const [loading, setLoading] = useState(false);
  const [allReports, setAllReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [activeFilter, setActiveFilter] = useState('total');
  const [remarks, setRemarks] = useState({});
  const [processingId, setProcessingId] = useState(null);
  const [viewReportModalVisible, setViewReportModalVisible] = useState(false);
  const [viewClinReportModalVisible, setViewClinReportModalVisible] = useState(false);
  const [selectedCalibrationId, setSelectedCalibrationId] = useState(null);
  const [selectedPONumber, setSelectedPONumber] = useState(null);

  const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000';

  useEffect(() => {
    fetchAllReports();
  }, [scientistId]);

  useEffect(() => {
    filterReports();
  }, [activeFilter, allReports]);

  const fetchAllReports = async () => {
    try {
      setLoading(true);
      
      const posResponse = await axios.get(
        `${API_URL}/api/purchase-orders/scientist/my-pos?scientist_id=${scientistId}`
      );
      
      const pos = posResponse.data.purchase_orders || [];
      const allReportsArray = [];
      
      for (const po of pos) {
        if (po.workflow_stage === 'operator_assigned' || po.workflow_stage === 'completed') {
          try {
            const calibrationsResponse = await axios.get(
              `${API_URL}/api/approvals/po/${po.id}/calibrations`
            );
            
            const calibrations = calibrationsResponse.data.calibrations || [];
            
            calibrations.forEach(cal => {
              allReportsArray.push({
                ...cal,
                po_number: po.po_number,
                po_id: po.id,
                product_name: po.product_name,
                customer_details: po.customer_details
              });
            });
            
          } catch (error) {
            console.error(`Error fetching calibrations for PO ${po.id}:`, error);
          }
        }
      }
      
      allReportsArray.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      
      setAllReports(allReportsArray);
    } catch (error) {
      console.error('Error fetching reports:', error);
      message.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const filterReports = () => {
    let filtered = [];
    
    if (activeFilter === 'total') {
      filtered = [...allReports];
    } else if (activeFilter === 'completed') {
      filtered = allReports.filter(r => r.approval_status === 'approved');
    } else if (activeFilter === 'rejected') {
      filtered = allReports.filter(r => r.approval_status === 'rejected');
    } else if (activeFilter === 'pending') {
      filtered = allReports.filter(r => r.approval_status === 'pending');
    }
    
    setFilteredReports(filtered);
  };

  const handleApprove = async (report) => {
    try {
      setProcessingId(report.id);
      
      await axios.post(`${API_URL}/api/approvals/submit`, {
        calibration_id: report.id,
        calibration_type: report.calibration_type,
        action: 'approve',
        remarks: remarks[report.id] || 'Approved',
        scientist_id: scientistId
      });
      
      message.success('Report approved successfully!');
      setRemarks(prev => ({ ...prev, [report.id]: '' }));
      await fetchAllReports();
    } catch (error) {
      console.error('Error approving report:', error);
      message.error(error.response?.data?.detail || 'Failed to approve report');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (report) => {
    if (!remarks[report.id] || remarks[report.id].trim() === '') {
      message.error('Please provide remarks for rejection');
      return;
    }
    
    try {
      setProcessingId(report.id);
      
      await axios.post(`${API_URL}/api/approvals/submit`, {
        calibration_id: report.id,
        calibration_type: report.calibration_type,
        action: 'reject',
        remarks: remarks[report.id],
        scientist_id: scientistId
      });
      
      message.success('Report rejected with remarks');
      setRemarks(prev => ({ ...prev, [report.id]: '' }));
      await fetchAllReports();
    } catch (error) {
      console.error('Error rejecting report:', error);
      message.error(error.response?.data?.detail || 'Failed to reject report');
    } finally {
      setProcessingId(null);
    }
  };

  const handleViewReport = (report) => {
    setSelectedCalibrationId(report.id);
    setSelectedPONumber(report.po_number);
    
    if (report.calibration_type === 'clinometer') {
      setViewClinReportModalVisible(true);
    } else {
      setViewReportModalVisible(true);
    }
  };

  const handleRemarksChange = (reportId, value) => {
    setRemarks(prev => ({
      ...prev,
      [reportId]: value
    }));
  };

  const getStatusConfig = (status) => {
    const configs = {
      'pending': { color: 'orange', icon: <ClockCircleOutlined />, text: 'Pending' },
      'approved': { color: 'green', icon: <CheckCircleOutlined />, text: 'Approved' },
      'rejected': { color: 'red', icon: <CloseCircleOutlined />, text: 'Rejected' }
    };
    return configs[status] || configs['pending'];
  };

  const stats = {
    total: allReports.length,
    completed: allReports.filter(r => r.approval_status === 'approved').length,
    rejected: allReports.filter(r => r.approval_status === 'rejected').length,
    pending: allReports.filter(r => r.approval_status === 'pending').length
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
      title: 'Submitted At',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 140,
      align: 'center',
      render: (date) => new Date(date).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    {
      title: 'PO Number',
      dataIndex: 'po_number',
      key: 'po_number',
      width: 130,
      align: 'center',
      render: (text) => (
        <strong style={{ color: '#1890ff' }}>{text}</strong>
      )
    },
    {
      title: 'Product Name',
      dataIndex: 'product_name',
      key: 'product_name',
      width: 140,
      align: 'center'
    },
    {
      title: 'Customer Details',
      dataIndex: 'customer_details',
      key: 'customer_details',
      width: 160,
      align: 'center',
      ellipsis: true
    },
    {
      title: 'Operator',
      key: 'operator',
      width: 180,
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 600 }}>{record.operator_name}</div>
          <div style={{ fontSize: 12, color: '#8c8c8c' }}>
            <UserOutlined /> {record.operator_employee_id}
          </div>
        </div>
      )
    },
    {
      title: 'Status',
      key: 'status',
      width: 140,
      align: 'center',
      render: (_, record) => {
        const config = getStatusConfig(record.approval_status);
        return (
          <Tag color={config.color} icon={config.icon} style={{ fontSize: 12, padding: '4px 10px' }}>
            {config.text}
          </Tag>
        );
      }
    },
    {
      title: 'Report',
      key: 'report',
      width: 120,
      align: 'center',
      render: (_, record) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => handleViewReport(record)}
          style={{ width: '100%' }}
        >
          View
        </Button>
      )
    },
    {
      title: 'Remarks',
      key: 'remarks',
      width: 240,
      align: 'center',
      render: (_, record) => (
        <div>
          {record.approval_status === 'pending' ? (
            <TextArea
              placeholder="Enter remarks (optional for accept, required for reject)"
              value={remarks[record.id] || ''}
              onChange={(e) => handleRemarksChange(record.id, e.target.value)}
              rows={2}
              style={{ fontSize: 12 }}
            />
          ) : (
            record.scientist_remarks ? (
              <div style={{ 
                padding: 8, 
                background: '#f5f5f5', 
                borderRadius: 6,
                fontSize: 12,
                textAlign: 'left',
                maxHeight: 60,
                overflow: 'auto'
              }}>
                <CommentOutlined style={{ marginRight: 4 }} />
                {record.scientist_remarks}
              </div>
            ) : (
              <span style={{ color: '#999', fontSize: 12 }}>-</span>
            )
          )}
        </div>
      )
    },
    {
      title: 'Action',
      key: 'action',
      width: 180,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <div>
          {record.approval_status === 'pending' ? (
            <Space direction="vertical" style={{ width: '100%' }} size={6}>
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                onClick={() => handleApprove(record)}
                loading={processingId === record.id}
                disabled={processingId !== null}
                style={{ 
                  width: '100%',
                  background: '#52c41a',
                  borderColor: '#52c41a'
                }}
              >
                Accept
              </Button>
              <Button
                danger
                size="small"
                icon={<CloseCircleOutlined />}
                onClick={() => handleReject(record)}
                loading={processingId === record.id}
                disabled={processingId !== null}
                style={{ width: '100%' }}
              >
                Reject
              </Button>
            </Space>
          ) : (
            <div style={{ 
              padding: '8px 12px',
              background: '#f5f5f5',
              borderRadius: 6,
              textAlign: 'center'
            }}>
              <div style={{ 
                fontSize: 13, 
                fontWeight: 600,
                color: '#262626'
              }}>
                {record.approved_at ? new Date(record.approved_at).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric'
                }) : '-'}
              </div>
            </div>
          )}
        </div>
      )
    }
  ];

  if (loading && allReports.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <div className="spinner"></div>
        <p style={{ marginTop: 24, fontSize: 16, color: '#666' }}>Loading reports...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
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
              <p style={{ margin: 0, fontSize: 14, opacity: 0.9 }}>Total Submissions</p>
              <h2 style={{ margin: '12px 0 0', fontSize: 36, fontWeight: 700 }}>{stats.total}</h2>
            </div>
            <FileTextOutlined style={{ fontSize: 40, opacity: 0.3 }} />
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
              <p style={{ margin: 0, fontSize: 14, opacity: 0.9 }}>Approved</p>
              <h2 style={{ margin: '12px 0 0', fontSize: 36, fontWeight: 700 }}>{stats.completed}</h2>
            </div>
            <CheckCircleOutlined style={{ fontSize: 40, opacity: 0.3 }} />
          </div>
        </Card>

        <Card
          hoverable
          onClick={() => setActiveFilter('rejected')}
          style={{
            background: activeFilter === 'rejected' ? 'linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%)' : '#fff',
            color: activeFilter === 'rejected' ? '#fff' : '#262626',
            border: activeFilter === 'rejected' ? 'none' : '2px solid #ff4d4f',
            borderRadius: 12,
            cursor: 'pointer'
          }}
          bodyStyle={{ padding: '24px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <p style={{ margin: 0, fontSize: 14, opacity: 0.9 }}>Rejected</p>
              <h2 style={{ margin: '12px 0 0', fontSize: 36, fontWeight: 700 }}>{stats.rejected}</h2>
            </div>
            <CloseCircleOutlined style={{ fontSize: 40, opacity: 0.3 }} />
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
              <p style={{ margin: 0, fontSize: 14, opacity: 0.9 }}>Pending Review</p>
              <h2 style={{ margin: '12px 0 0', fontSize: 36, fontWeight: 700 }}>{stats.pending}</h2>
            </div>
            <ClockCircleOutlined style={{ fontSize: 40, opacity: 0.3 }} />
          </div>
        </Card>
      </div>

      <Card
        bordered={false}
        style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
        bodyStyle={{ padding: 0 }}
      >
        <div style={{ 
          padding: '20px 24px',
          background: '#fafafa',
          borderBottom: '1px solid #f0f0f0'
        }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
            <FileTextOutlined style={{ marginRight: 8, color: '#1890ff' }} />
            Operator Reports - {activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1)}
          </h3>
          <p style={{ margin: '4px 0 0', color: '#8c8c8c', fontSize: 13 }}>
            Review and approve/reject calibration reports (showing all submissions including rejected ones)
          </p>
        </div>

        <div style={{ padding: '16px 24px' }}>
          <Table
            dataSource={filteredReports}
            columns={columns}
            rowKey={(record) => `${record.id}-${record.created_at}`}
            loading={loading}
            pagination={{ 
              pageSize: 10,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} reports`
            }}
            scroll={{ x: 1500 }}
            bordered
          />
        </div>
      </Card>

      <AutocollimatorReportViewer
        visible={viewReportModalVisible}
        onClose={() => setViewReportModalVisible(false)}
        calibrationId={selectedCalibrationId}
        poNumber={selectedPONumber}
      />
      <ClinometerReportViewer
        visible={viewClinReportModalVisible}
        onClose={() => setViewClinReportModalVisible(false)}
        calibrationId={selectedCalibrationId}
        poNumber={selectedPONumber}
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

export default CreateFinalizePO;