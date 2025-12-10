// ========================================
// ScientistApprovalModal.jsx
// Location: src/pages/Dashboards/ScientistDashboard/PurchaseOrders/components/ScientistApprovalModal.jsx
// ========================================

import React, { useState } from 'react';
import { Modal, Button, Card, Table, Tag, Avatar, Spin, Input, Space, message, Tooltip } from 'antd';
import {
  TeamOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  FileDoneOutlined,
  UserOutlined,
  EyeOutlined,
  CommentOutlined
} from '@ant-design/icons';
import AutocollimatorReportViewer from '../../../Operator/r1/AutocollimatorReportViewer';
import ClinometerReportViewer from '../../../Operator/r1/ClinometerReportViewer';

const { TextArea } = Input;

const ScientistApprovalModal = ({ 
  visible, 
  onClose, 
  selectedPO,
  operatorReports,
  loading,
  onApprove,
  onReject
}) => {
  const [remarks, setRemarks] = useState({});
  const [viewReportModalVisible, setViewReportModalVisible] = useState(false);
  const [viewClinReportModalVisible, setViewClinReportModalVisible] = useState(false);
  const [selectedCalibrationId, setSelectedCalibrationId] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const handleViewReport = (calibration) => {
    setSelectedCalibrationId(calibration.id);
    if (calibration.calibration_type === 'clinometer') {
      setViewClinReportModalVisible(true);
    } else {
      setViewReportModalVisible(true);
    }
  };

  const handleApprove = async (calibration) => {
    setProcessingId(calibration.id);
    await onApprove(
      calibration.id, 
      calibration.calibration_type, 
      remarks[calibration.id] || ''
    );
    setProcessingId(null);
    setRemarks(prev => ({ ...prev, [calibration.id]: '' }));
  };

  const handleReject = async (calibration) => {
    if (!remarks[calibration.id] || remarks[calibration.id].trim() === '') {
      message.error('Please provide remarks for rejection');
      return;
    }
    
    setProcessingId(calibration.id);
    await onReject(
      calibration.id, 
      calibration.calibration_type, 
      remarks[calibration.id]
    );
    setProcessingId(null);
    setRemarks(prev => ({ ...prev, [calibration.id]: '' }));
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
        text: 'Pending Review'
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

  const pendingCount = operatorReports.filter(r => r.approval_status === 'pending').length;
  const approvedCount = operatorReports.filter(r => r.approval_status === 'approved').length;
  const rejectedCount = operatorReports.filter(r => r.approval_status === 'rejected').length;

  return (
    <>
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <TeamOutlined style={{ fontSize: 20, color: '#fff' }} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>
                Operator Reports - Approval Center
              </div>
              <div style={{ fontSize: 12, color: '#8c8c8c', fontWeight: 400 }}>
                Review and approve/reject calibration reports
              </div>
            </div>
          </div>
        }
        open={visible}
        onCancel={onClose}
        width={1100}
        footer={[
          <Button 
            key="close" 
            type="primary"
            onClick={onClose}
            style={{ 
              borderRadius: 8,
              background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
              border: 'none'
            }}
          >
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
          <div>
            {/* Summary Cards */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(4, 1fr)', 
              gap: 16, 
              marginBottom: 24 
            }}>
              <Card style={{ textAlign: 'center', background: '#f5f7fa', borderRadius: 8 }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                  {selectedPO?.po_number}
                </div>
                <div style={{ color: '#8c8c8c', fontSize: 13 }}>PO Number</div>
              </Card>
              <Card style={{ textAlign: 'center', background: '#fff7e6', borderRadius: 8 }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>
                  {pendingCount}
                </div>
                <div style={{ color: '#8c8c8c', fontSize: 13 }}>Pending Review</div>
              </Card>
              <Card style={{ textAlign: 'center', background: '#f6ffed', borderRadius: 8 }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                  {approvedCount}
                </div>
                <div style={{ color: '#8c8c8c', fontSize: 13 }}>Approved</div>
              </Card>
              <Card style={{ textAlign: 'center', background: '#fff1f0', borderRadius: 8 }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#ff4d4f' }}>
                  {rejectedCount}
                </div>
                <div style={{ color: '#8c8c8c', fontSize: 13 }}>Rejected</div>
              </Card>
            </div>

            {/* Reports Table */}
            <Table
              dataSource={operatorReports}
              rowKey="id"
              pagination={false}
              bordered
              style={{ borderRadius: 12, overflow: 'hidden' }}
            >
              <Table.Column
                title="Operator"
                key="operator"
                width={200}
                render={(_, record) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar 
                      size={44} 
                      icon={<UserOutlined />} 
                      style={{ 
                        background: record.approval_status === 'approved' 
                          ? 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
                          : record.approval_status === 'rejected'
                          ? 'linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%)'
                          : 'linear-gradient(135deg, #ff9a44 0%, #fc6076 100%)'
                      }} 
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {record.operator_name}
                      </div>
                      <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                        ID: {record.operator_employee_id}
                      </div>
                    </div>
                  </div>
                )}
              />

              <Table.Column
                title="Type"
                key="type"
                width={120}
                align="center"
                render={(_, record) => (
                  <Tag color="blue" style={{ fontSize: 12 }}>
                    {record.calibration_type === 'autocollimator' ? 'Autocollimator' : 'Clinometer'}
                  </Tag>
                )}
              />

              <Table.Column
                title="Status"
                key="status"
                width={140}
                align="center"
                render={(_, record) => {
                  const config = getStatusConfig(record.approval_status);
                  return (
                    <Tag
                      icon={config.icon}
                      color={config.color}
                      style={{ fontSize: 13, padding: '4px 14px', borderRadius: 20 }}
                    >
                      {config.text}
                    </Tag>
                  );
                }}
              />

              <Table.Column
                title="Submitted At"
                key="submitted"
                width={160}
                render={(_, record) => (
                  <span style={{ fontSize: 13 }}>
                    {new Date(record.created_at).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                )}
              />

              <Table.Column
                title="Actions"
                key="actions"
                render={(_, record) => (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {/* View Report Button */}
                    <Button
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={() => handleViewReport(record)}
                      style={{ width: '100%' }}
                    >
                      View Report
                    </Button>

                    {/* Remarks Input (if pending or for viewing) */}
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
                          fontSize: 12
                        }}>
                          <CommentOutlined style={{ marginRight: 4 }} />
                          {record.scientist_remarks}
                        </div>
                      )
                    )}

                    {/* Approve/Reject Buttons (only if pending) */}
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
                            flex: 1,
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
                          style={{ flex: 1 }}
                        >
                          Reject
                        </Button>
                      </Space>
                    )}

                    {/* Show who approved/rejected */}
                    {record.approval_status !== 'pending' && record.approved_at && (
                      <div style={{ fontSize: 11, color: '#8c8c8c', marginTop: 4 }}>
                        {record.approval_status === 'approved' ? 'Approved' : 'Rejected'} on{' '}
                        {new Date(record.approved_at).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                )}
              />
            </Table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 60, color: '#bfbfbf' }}>
            <TeamOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <p>No operator reports available</p>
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

export default ScientistApprovalModal;