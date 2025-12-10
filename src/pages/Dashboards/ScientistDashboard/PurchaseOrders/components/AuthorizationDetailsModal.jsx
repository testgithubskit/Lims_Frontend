import React, { useState, useEffect } from 'react';
import { Modal, Button, Table, Tag, Spin, Input, Space, message } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  UserOutlined
} from '@ant-design/icons';
import axios from 'axios';
import AutocollimatorReportViewer from '../../../Operator/r1/AutocollimatorReportViewer';
import ClinometerReportViewer from '../../../Operator/r1/ClinometerReportViewer';

const { TextArea } = Input;

const AuthorizationDetailsModal = ({ visible, onClose, selectedPO, scientistId }) => {
  const [loading, setLoading] = useState(false);
  const [operatorReports, setOperatorReports] = useState([]);
  const [remarks, setRemarks] = useState({});
  const [processingId, setProcessingId] = useState(null);
  const [viewReportModalVisible, setViewReportModalVisible] = useState(false);
  const [viewClinReportModalVisible, setViewClinReportModalVisible] = useState(false);
  const [selectedCalibrationId, setSelectedCalibrationId] = useState(null);

  useEffect(() => {
    if (visible && selectedPO) {
      fetchOperatorReports();
    }
  }, [visible, selectedPO]);

  const fetchOperatorReports = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:8000/api/approvals/po/${selectedPO.id}/calibrations`
      );
      setOperatorReports(response.data.calibrations || []);
    } catch (error) {
      console.error('Error fetching operator reports:', error);
      message.error('Failed to fetch operator reports');
      setOperatorReports([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewReport = (calibration) => {
    setSelectedCalibrationId(calibration.id);
    if (calibration.calibration_type === 'clinometer') {
      setViewClinReportModalVisible(true);
    } else {
      setViewReportModalVisible(true);
    }
  };

  const handleApprove = async (calibration) => {
    try {
      setProcessingId(calibration.id);
      await axios.post('http://localhost:8000/api/approvals/submit', {
        calibration_id: calibration.id,
        calibration_type: calibration.calibration_type,
        action: 'approve',
        remarks: remarks[calibration.id] || 'Approved',
        scientist_id: scientistId
      });
      
      message.success('Report approved successfully!');
      setRemarks(prev => ({ ...prev, [calibration.id]: '' }));
      fetchOperatorReports();
    } catch (error) {
      console.error('Error approving report:', error);
      message.error(error.response?.data?.detail || 'Failed to approve report');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (calibration) => {
    if (!remarks[calibration.id] || remarks[calibration.id].trim() === '') {
      message.error('Please provide remarks for rejection');
      return;
    }
    
    try {
      setProcessingId(calibration.id);
      await axios.post('http://localhost:8000/api/approvals/submit', {
        calibration_id: calibration.id,
        calibration_type: calibration.calibration_type,
        action: 'reject',
        remarks: remarks[calibration.id],
        scientist_id: scientistId
      });
      
      message.success('Report rejected with remarks');
      setRemarks(prev => ({ ...prev, [calibration.id]: '' }));
      fetchOperatorReports();
    } catch (error) {
      console.error('Error rejecting report:', error);
      message.error(error.response?.data?.detail || 'Failed to reject report');
    } finally {
      setProcessingId(null);
    }
  };

  const handleRemarksChange = (calibrationId, value) => {
    setRemarks(prev => ({
      ...prev,
      [calibrationId]: value
    }));
  };

  const getStatusConfig = (status) => {
    const configs = {
      'pending': {
        color: 'orange',
        icon: <ClockCircleOutlined />,
        text: 'Pending'
      },
      'approved': {
        color: 'green',
        icon: <CheckCircleOutlined />,
        text: 'Approved'
      },
      'rejected': {
        color: 'red',
        icon: <CloseCircleOutlined />,
        text: 'Rejected'
      }
    };
    return configs[status] || configs['pending'];
  };

  return (
    <>
      <Modal
        title={`Operator Reports - PO: ${selectedPO?.po_number || ''}`}
        open={visible}
        onCancel={onClose}
        width={1200}
        footer={[
          <Button key="close" type="primary" onClick={onClose}>
            Close
          </Button>
        ]}
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <Spin size="large" />
            <p style={{ marginTop: 20, color: '#666' }}>Loading operator reports...</p>
          </div>
        ) : operatorReports && operatorReports.length > 0 ? (
          <Table
            dataSource={operatorReports}
            rowKey="id"
            pagination={false}
            bordered
            scroll={{ x: 1000 }}
          >
            <Table.Column
              title="Sl No."
              key="index"
              width={70}
              align="center"
              render={(_, __, index) => index + 1}
            />

            <Table.Column
              title="Assigned Operator"
              key="operator"
              width={200}
              align="center"
              render={(_, record) => (
                <div>
                  <div style={{ fontWeight: 600 }}>
                    {record.operator_name}
                  </div>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                    <UserOutlined /> {record.operator_employee_id}
                  </div>
                </div>
              )}
            />

            <Table.Column
              title="Status"
              key="status"
              width={120}
              align="center"
              render={(_, record) => {
                const config = getStatusConfig(record.approval_status);
                return (
                  <Tag icon={config.icon} color={config.color}>
                    {config.text}
                  </Tag>
                );
              }}
            />

            <Table.Column
              title="Report"
              key="report"
              width={120}
              align="center"
              render={(_, record) => (
                <Button
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => handleViewReport(record)}
                >
                  View
                </Button>
              )}
            />

            <Table.Column
              title="Action"
              key="action"
              width={200}
              align="center"
              render={(_, record) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {record.approval_status === 'pending' && (
                    <Space style={{ width: '100%' }}>
                      <Button
                        type="primary"
                        size="small"
                        icon={<CheckCircleOutlined />}
                        onClick={() => handleApprove(record)}
                        loading={processingId === record.id}
                        disabled={processingId !== null}
                        style={{ 
                          background: '#52c41a',
                          borderColor: '#52c41a'
                        }}
                      >
                        Approve
                      </Button>
                      <Button
                        danger
                        size="small"
                        icon={<CloseCircleOutlined />}
                        onClick={() => handleReject(record)}
                        loading={processingId === record.id}
                        disabled={processingId !== null}
                      >
                        Reject
                      </Button>
                    </Space>
                  )}
                  {record.approval_status !== 'pending' && (
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                      {record.approval_status === 'approved' ? 'Approved' : 'Rejected'} on{' '}
                      {new Date(record.approved_at).toLocaleDateString()}
                    </div>
                  )}
                </div>
              )}
            />

            <Table.Column
              title="Remarks"
              key="remarks"
              width={250}
              align="center"
              render={(_, record) => (
                <div>
                  {record.approval_status === 'pending' ? (
                    <TextArea
                      placeholder="Enter remarks (optional for approve, required for reject)"
                      value={remarks[record.id] || ''}
                      onChange={(e) => handleRemarksChange(record.id, e.target.value)}
                      rows={2}
                      style={{ fontSize: 12 }}
                    />
                  ) : (
                    record.scientist_remarks && (
                      <div style={{ 
                        padding: 8, 
                        background: '#f5f5f5', 
                        borderRadius: 6,
                        fontSize: 12,
                        textAlign: 'left'
                      }}>
                        {record.scientist_remarks}
                      </div>
                    )
                  )}
                </div>
              )}
            />
          </Table>
        ) : (
          <div style={{ textAlign: 'center', padding: 60, color: '#bfbfbf' }}>
            <p>No operator reports available for this PO</p>
          </div>
        )}
      </Modal>

      {/* Report Viewer Modals */}
      <AutocollimatorReportViewer
        visible={viewReportModalVisible}
        onClose={() => setViewReportModalVisible(false)}
        calibrationId={selectedCalibrationId}
        poNumber={selectedPO?.po_number}
      />
      <ClinometerReportViewer
        visible={viewClinReportModalVisible}
        onClose={() => setViewClinReportModalVisible(false)}
        calibrationId={selectedCalibrationId}
        poNumber={selectedPO?.po_number}
      />
    </>
  );
};

export default AuthorizationDetailsModal;