import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Card, 
  Button, 
  message, 
  Tag, 
  Table, 
  Spin, 
  Typography, 
  Modal,
  Select
} from 'antd';
import { 
  FileTextOutlined, 
  ReloadOutlined, 
  FileDoneOutlined,
  CloseCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CommentOutlined
} from '@ant-design/icons';
import axios from 'axios';
import AutocollimatorReportViewer from './r1/AutocollimatorReportViewer';
import ClinometerReportViewer from './r1/ClinometerReportViewer';

const { Title, Text } = Typography;
const { Option } = Select;

const OperatorReports = ({ operator, onPOSelected }) => {
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState([]);
  const [remarksModalVisible, setRemarksModalVisible] = useState(false);
  const [selectedRemarks, setSelectedRemarks] = useState(null);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [clinReportModalVisible, setClinReportModalVisible] = useState(false);
  const [selectedCalibrationId, setSelectedCalibrationId] = useState(null);
  const [selectedClinCalibrationId, setSelectedClinCalibrationId] = useState(null);
  const [selectedPONumber, setSelectedPONumber] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  const operatorId = operator?.employee_id;
  const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000';

  useEffect(() => {
    fetchReports();
    
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const filteredReports = useMemo(() => {
    if (statusFilter === 'all') {
      return reports;
    }
    return reports.filter(r => r.approval_status === statusFilter);
  }, [statusFilter, reports]);

  const statusCounts = useMemo(() => ({
    approved: reports.filter(r => r.approval_status === 'approved').length,
    rejected: reports.filter(r => r.approval_status === 'rejected').length,
    pending: reports.filter(r => r.approval_status === 'pending').length,
    total: reports.length
  }), [reports]);

  const fetchReports = async () => {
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
      
      const reportsData = [];
      
      for (const po of operatorPOs) {
        try {
          const autoRes = await axios.get(
            `${API_URL}/api/autocollimator/calibrations/po/${po.id}`
          );
          
          if (autoRes.data.calibrations && autoRes.data.calibrations.length > 0) {
            const myReports = autoRes.data.calibrations.filter(
              cal => cal.operator_employee_id === operatorId
            );
            
            for (const report of myReports) {
              const approvalRes = await axios.get(
                `${API_URL}/api/approvals/calibration/${report.id}`,
                { params: { calibration_type: 'autocollimator' } }
              );
              
              reportsData.push({
                po_id: po.id,
                po_number: po.po_number,
                product_name: po.product_name,
                customer_details: po.customer_details,
                created_at: po.created_at,
                calibration_id: report.id,
                calibration_type: 'autocollimator',
                submitted_at: report.created_at,
                approval_status: approvalRes.data.approval_status || 'pending',
                scientist_remarks: approvalRes.data.scientist_remarks,
                equipment: po.equipment_items?.filter(item => {
                  const assignedOps = item.assigned_operators || '';
                  const opIds = assignedOps.split(',').map(id => id.trim());
                  return opIds.includes(operatorId);
                }) || []
              });
            }
          }
        } catch (err) {
          console.log('No autocollimator report for PO:', po.id);
        }
        
        try {
          const clinRes = await axios.get(
            `${API_URL}/api/clinometer/calibrations/po/${po.id}`
          );
          
          if (clinRes.data.calibrations && clinRes.data.calibrations.length > 0) {
            const myReports = clinRes.data.calibrations.filter(
              cal => cal.operator_employee_id === operatorId
            );
            
            for (const report of myReports) {
              const approvalRes = await axios.get(
                `${API_URL}/api/approvals/calibration/${report.id}`,
                { params: { calibration_type: 'clinometer' } }
              );
              
              reportsData.push({
                po_id: po.id,
                po_number: po.po_number,
                product_name: po.product_name,
                customer_details: po.customer_details,
                created_at: po.created_at,
                calibration_id: report.id,
                calibration_type: 'clinometer',
                submitted_at: report.created_at,
                approval_status: approvalRes.data.approval_status || 'pending',
                scientist_remarks: approvalRes.data.scientist_remarks,
                equipment: po.equipment_items?.filter(item => {
                  const assignedOps = item.assigned_operators || '';
                  const opIds = assignedOps.split(',').map(id => id.trim());
                  return opIds.includes(operatorId);
                }) || []
              });
            }
          }
        } catch (err) {
          console.log('No clinometer report for PO:', po.id);
        }
      }
      
      reportsData.sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at));
      
      setReports(reportsData);
      
    } catch (error) {
      console.error('Error fetching reports:', error);
      message.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const handleViewRemarks = useCallback((report) => {
    setSelectedRemarks(report.scientist_remarks);
    setRemarksModalVisible(true);
  }, []);

  const handleViewReport = useCallback((report) => {
    setSelectedPONumber(report.po_number);
    
    if (report.calibration_type === 'clinometer') {
      setSelectedClinCalibrationId(report.calibration_id);
      setClinReportModalVisible(true);
    } else {
      setSelectedCalibrationId(report.calibration_id);
      setReportModalVisible(true);
    }
  }, []);

  const getApprovalStatusTag = (status) => {
    switch (status) {
      case 'approved':
        return (
          <Tag icon={<CheckCircleOutlined />} color="success">
            Approved
          </Tag>
        );
      case 'rejected':
        return (
          <Tag icon={<CloseCircleOutlined />} color="error">
            Rejected
          </Tag>
        );
      case 'pending':
      default:
        return (
          <Tag icon={<ClockCircleOutlined />} color="processing">
            Pending Review
          </Tag>
        );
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
          {record.equipment.length === 0 ? (
            <span style={{ color: '#999' }}>-</span>
          ) : (
            record.equipment.map((item, idx) => (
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
      title: 'Submitted Date',
      dataIndex: 'submitted_at',
      key: 'submitted_at',
      width: 120,
      align: 'center',
      sorter: (a, b) => new Date(a.submitted_at) - new Date(b.submitted_at),
      render: (date) => new Date(date).toLocaleDateString()
    },
    {
      title: 'Status',
      key: 'approval_status',
      width: 150,
      align: 'center',
      render: (_, record) => getApprovalStatusTag(record.approval_status)
    },
    {
      title: 'Remarks',
      key: 'remarks',
      width: 120,
      align: 'center',
      render: (_, record) => (
        record.scientist_remarks ? (
          <Button
            size="small"
            icon={<CommentOutlined />}
            onClick={() => handleViewRemarks(record)}
            type={record.approval_status === 'rejected' ? 'primary' : 'default'}
            danger={record.approval_status === 'rejected'}
          >
            View
          </Button>
        ) : (
          <span style={{ color: '#999' }}>-</span>
        )
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      align: 'center',
      fixed: isMobile ? false : 'right',
      render: (text, record) => (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            size="small"
            icon={<FileDoneOutlined />}
            onClick={() => handleViewReport(record)}
            type="primary"
          >
            View Report
          </Button>
        </div>
      )
    }
  ], [isMobile, handleViewRemarks, handleViewReport]);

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
        <p style={{ marginTop: 16 }}>Loading your reports...</p>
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
            <FileTextOutlined /> Calibration Reports
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Track submission status and review feedback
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
            <Option value="approved">Approved</Option>
            <Option value="rejected">Rejected</Option>
            <Option value="pending">Pending</Option>
          </Select>
          
          <Button icon={<ReloadOutlined />} onClick={fetchReports}>
            Refresh
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={filteredReports.map((report, idx) => ({ ...report, key: `${report.calibration_id}-${idx}` }))}
          loading={loading}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} reports`,
            pageSizeOptions: ['10', '20', '50', '100']
          }}
          scroll={{ x: 1400 }}
          bordered
          size={isMobile ? 'small' : 'middle'}
          locale={{
            emptyText: (
              <div style={{ padding: 40, color: '#999' }}>
                <FileTextOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                <p style={{ fontSize: 16 }}>No reports found</p>
                <p style={{ fontSize: 14 }}>Try changing the filter or complete tasks to generate reports</p>
              </div>
            )
          }}
        />
      </Card>

      <Modal
        title={
          <span>
            <CommentOutlined style={{ marginRight: 8 }} />
            Scientist Remarks
          </span>
        }
        open={remarksModalVisible}
        onCancel={() => setRemarksModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setRemarksModalVisible(false)}>
            Close
          </Button>
        ]}
        width={600}
      >
        <div style={{ 
          padding: 16, 
          background: '#f6ffed',
          borderRadius: 8,
          border: '1px solid #b7eb8f'
        }}>
          <Text style={{ whiteSpace: 'pre-wrap', fontSize: 14 }}>
            {selectedRemarks || 'No remarks provided'}
          </Text>
        </div>
      </Modal>

      <AutocollimatorReportViewer
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        calibrationId={selectedCalibrationId}
        poNumber={selectedPONumber}
      />
      
      <ClinometerReportViewer
        visible={clinReportModalVisible}
        onClose={() => setClinReportModalVisible(false)}
        calibrationId={selectedClinCalibrationId}
        poNumber={selectedPONumber}
      />
    </div>
  );
};

export default OperatorReports;