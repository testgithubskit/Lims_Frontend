// ========================================
// SupervisorApprovedReportsModal.jsx
// Location: src/pages/Dashboards/PPMSupervisor/PurchaseOrders/components/SupervisorApprovedReportsModal.jsx
// ========================================

import React, { useState } from 'react';
import { Modal, Button, Card, Table, Tag, Avatar, Spin, Space, Empty } from 'antd';
import {
  CheckCircleOutlined,
  FileDoneOutlined,
  UserOutlined,
  EyeOutlined,
  CommentOutlined,
  SafetyCertificateOutlined
} from '@ant-design/icons';
import AutocollimatorReportViewer from '../../Operator/r1/AutocollimatorReportViewer';
import ClinometerReportViewer from '../../Operator/r1/ClinometerReportViewer';

const SupervisorApprovedReportsModal = ({ 
  visible, 
  onClose, 
  selectedPO,
  approvedReports,
  loading
}) => {
  const [viewReportModalVisible, setViewReportModalVisible] = useState(false);
  const [viewClinReportModalVisible, setViewClinReportModalVisible] = useState(false);
  const [selectedCalibrationId, setSelectedCalibrationId] = useState(null);

  const handleViewReport = (calibration) => {
    setSelectedCalibrationId(calibration.id);
    if (calibration.calibration_type === 'clinometer') {
      setViewClinReportModalVisible(true);
    } else {
      setViewReportModalVisible(true);
    }
  };

  return (
    <>
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <SafetyCertificateOutlined style={{ fontSize: 20, color: '#fff' }} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>
                Approved Calibration Reports
              </div>
              <div style={{ fontSize: 12, color: '#8c8c8c', fontWeight: 400 }}>
                View scientist-approved reports for PO: {selectedPO?.po_number}
              </div>
            </div>
          </div>
        }
        open={visible}
        onCancel={onClose}
        width={1000}
        footer={[
          <Button 
            key="close" 
            type="primary"
            onClick={onClose}
            style={{ 
              borderRadius: 8,
              background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)',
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
            <p style={{ marginTop: 20, color: '#666' }}>Loading approved reports...</p>
          </div>
        ) : approvedReports && approvedReports.length > 0 ? (
          <div>
            {/* Summary Card */}
            <Card 
              style={{ 
                marginBottom: 24, 
                background: 'linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)',
                borderRadius: 12,
                border: '1px solid #b7eb8f'
              }}
            >
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-around', 
                alignItems: 'center' 
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: 28, 
                    fontWeight: 'bold', 
                    color: '#52c41a'
                  }}>
                    {approvedReports.length}
                  </div>
                  <div style={{ color: '#389e0d', fontSize: 13, fontWeight: 500 }}>
                    Approved Reports
                  </div>
                </div>
                <div style={{ 
                  width: 2, 
                  height: 40, 
                  background: '#b7eb8f' 
                }} />
                <div style={{ textAlign: 'center' }}>
                  <CheckCircleOutlined style={{ 
                    fontSize: 36, 
                    color: '#52c41a' 
                  }} />
                  <div style={{ color: '#389e0d', fontSize: 13, marginTop: 4 }}>
                    All Verified
                  </div>
                </div>
              </div>
            </Card>

            {/* Approved Reports Table */}
            <Table
              dataSource={approvedReports}
              rowKey="id"
              pagination={false}
              bordered
              style={{ borderRadius: 12, overflow: 'hidden' }}
            >
              <Table.Column
                title="Operator"
                key="operator"
                width={220}
                render={(_, record) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar 
                      size={44} 
                      icon={<UserOutlined />} 
                      style={{ 
                        background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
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
                title="Calibration Type"
                key="type"
                width={140}
                align="center"
                render={(_, record) => (
                  <Tag color="blue" style={{ fontSize: 12, padding: '4px 12px' }}>
                    {record.calibration_type === 'autocollimator' 
                      ? 'Autocollimator' 
                      : 'Clinometer'}
                  </Tag>
                )}
              />

              <Table.Column
                title="Approval Status"
                key="status"
                width={140}
                align="center"
                render={() => (
                  <Tag
                    icon={<CheckCircleOutlined />}
                    color="success"
                    style={{ 
                      fontSize: 13, 
                      padding: '4px 14px', 
                      borderRadius: 20,
                      fontWeight: 500
                    }}
                  >
                    Approved
                  </Tag>
                )}
              />

              <Table.Column
                title="Approved On"
                key="approved"
                width={160}
                render={(_, record) => (
                  <span style={{ fontSize: 13, color: '#52c41a', fontWeight: 500 }}>
                    {new Date(record.approved_at).toLocaleString('en-IN', {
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
                title="Scientist Remarks"
                key="remarks"
                render={(_, record) => (
                  record.scientist_remarks ? (
                    <div style={{ 
                      padding: 8, 
                      background: '#f6ffed', 
                      borderRadius: 6,
                      border: '1px solid #b7eb8f',
                      fontSize: 13
                    }}>
                      <CommentOutlined style={{ 
                        marginRight: 6, 
                        color: '#52c41a' 
                      }} />
                      {record.scientist_remarks}
                    </div>
                  ) : (
                    <span style={{ color: '#bfbfbf', fontSize: 13 }}>
                      No remarks
                    </span>
                  )
                )}
              />

              <Table.Column
                title="Actions"
                key="actions"
                width={140}
                align="center"
                render={(_, record) => (
                  <Button
                    type="primary"
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => handleViewReport(record)}
                    style={{ 
                      borderRadius: 6,
                      background: '#52c41a',
                      borderColor: '#52c41a'
                    }}
                  >
                    View Report
                  </Button>
                )}
              />
            </Table>

            <div style={{
              marginTop: 16,
              padding: 12,
              background: '#e6f7ff',
              border: '1px solid #91d5ff',
              borderRadius: 8,
              fontSize: 13,
              color: '#0050b3'
            }}>
              <SafetyCertificateOutlined style={{ marginRight: 8 }} />
              <strong>Note:</strong> All reports shown here have been verified and approved by the scientist.
            </div>
          </div>
        ) : (
          <Empty
            image={<FileDoneOutlined style={{ fontSize: 64, color: '#bfbfbf' }} />}
            imageStyle={{ height: 80 }}
            description={
              <div>
                <h4 style={{ color: '#595959' }}>No Approved Reports Yet</h4>
                <p style={{ color: '#8c8c8c', fontSize: 13 }}>
                  Reports will appear here once the scientist approves them
                </p>
              </div>
            }
          />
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

export default SupervisorApprovedReportsModal;