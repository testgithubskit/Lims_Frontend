import React, { useState, useEffect } from 'react';
import { Modal, Card, Descriptions, Table, Button, Divider, message, Spin, Tag } from 'antd';
import { PrinterOutlined, DownloadOutlined } from '@ant-design/icons';
import axios from 'axios';

const ClinometerReportViewer = ({ visible, onClose, calibrationId, poNumber }) => {
  const [loading, setLoading] = useState(false);
  const [calibrationData, setCalibrationData] = useState(null);

  useEffect(() => {
    if (visible && calibrationId) {
      fetchCalibrationData();
    }
  }, [visible, calibrationId]);

  const fetchCalibrationData = async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await axios.get(
        `${API_URL}/api/clinometer/calibrations/${calibrationId}`
      );
      setCalibrationData(response.data);
    } catch (error) {
      console.error('Error fetching clinometer calibration data:', error);
      message.error('Failed to load clinometer calibration report');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => window.print();
  const handleDownload = () => message.info('PDF download feature coming soon');

  const bubbleColumns = [
    { title: 'Sl.No', key: 'index', width: 60, align: 'center', render: (_, __, idx) => idx + 1 },
    { title: 'Left Scale Reading', dataIndex: 'leftside_scale_reading', width: 160, align: 'center' },
    { title: 'Left Calibrated Value', dataIndex: 'leftside_calibrated_values', width: 160, align: 'center' },
    { title: 'Right Scale Reading', dataIndex: 'rightside_scale_reading', width: 160, align: 'center' },
    { title: 'Right Calibrated Value', dataIndex: 'rightside_calibrated_values', width: 160, align: 'center' },
  ];

  const drumColumns = [
    { title: 'Sl.No', key: 'index', width: 60, align: 'center', render: (_, __, idx) => idx + 1 },
    { title: 'Scale Reading', dataIndex: 'scale_reading', align: 'center' },
    { title: 'Calibrated Value', dataIndex: 'calibrated_values', align: 'center' },
  ];

  const mainColumns = [
    { title: 'Sl.No', key: 'index', width: 60, align: 'center', render: (_, __, idx) => idx + 1 },
    { title: 'Scale Reading', dataIndex: 'scale_reading', align: 'center' },
    { title: 'Clockwise Values', dataIndex: 'clockwise_calibrated_values', align: 'center' },
    { title: 'Counter Clockwise Values', dataIndex: 'counter_clockwise_calibrated_values', align: 'center' },
  ];

  const equipmentColumns = [
    { title: 'Sl.No', key: 'index', width: 80, align: 'center', render: (_, __, idx) => idx + 1 },
    { title: 'Equipment Details', dataIndex: 'equipment_detail' },
  ];

  if (!visible) return null;

  if (loading || !calibrationData) {
    return (
      <Modal open={visible} onCancel={onClose} footer={null} width={1000} centered>
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Spin size="large" />
          <p style={{ marginTop: 16 }}>Loading clinometer calibration report...</p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={visible}
      onCancel={onClose}
      width={1100}
      style={{ top: 20 }}
      footer={[
        <Button key="print" icon={<PrinterOutlined />} onClick={handlePrint}>Print</Button>,
        <Button key="download" icon={<DownloadOutlined />} onClick={handleDownload}>Download PDF</Button>,
        <Button key="close" type="primary" onClick={onClose}>Close</Button>,
      ]}
    >
      <div style={{ padding: '20px 0' }}>
        <div style={{ textAlign: 'center', marginBottom: 30, borderBottom: '3px solid #52c41a', paddingBottom: 20 }}>
          <h2 style={{ margin: 0, color: '#389e0d', fontSize: 26, fontWeight: 600 }}>
            Clinometer Calibration Report
          </h2>
          <div style={{ marginTop: 12, fontSize: 16, color: '#666' }}>
            <Tag color="green" style={{ fontSize: 14, padding: '4px 12px' }}>
              Certificate No: {calibrationData.certificate_number}
            </Tag>
            <Tag color="blue" style={{ fontSize: 14, padding: '4px 12px', marginLeft: 8 }}>
              ULR No: {calibrationData.ulr_number}
            </Tag>
          </div>
          {poNumber && (
            <div style={{ marginTop: 8, fontSize: 14, color: '#999' }}>
              Purchase Order: <strong>{poNumber}</strong>
            </div>
          )}
        </div>

        <Card title="Basic Information" size="small" style={{ marginBottom: 20 }} headStyle={{ background: '#f6ffed', fontWeight: 600 }}>
          <Descriptions bordered size="small" column={2}>
            <Descriptions.Item label="ULR Number">{calibrationData.ulr_number}</Descriptions.Item>
            <Descriptions.Item label="Certificate Number">{calibrationData.certificate_number}</Descriptions.Item>
            <Descriptions.Item label="Report Issued Date">{calibrationData.report_issued_date}</Descriptions.Item>
            <Descriptions.Item label="Calibration Date">{calibrationData.calibration_date}</Descriptions.Item>
            <Descriptions.Item label="Place of Calibration" span={2}>{calibrationData.calibration_place}</Descriptions.Item>
            <Descriptions.Item label="Operator" span={2}>{calibrationData.operator_name || 'N/A'}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Customer Information" size="small" style={{ marginBottom: 20 }} headStyle={{ background: '#f6ffed', fontWeight: 600 }}>
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Customer Details">
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                {calibrationData.customer_details}
              </pre>
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Item Information" size="small" style={{ marginBottom: 20 }} headStyle={{ background: '#f6ffed', fontWeight: 600 }}>
          <Descriptions bordered size="small" column={2}>
            <Descriptions.Item label="Item Description" span={2}>{calibrationData.item_description}</Descriptions.Item>
            <Descriptions.Item label="Identification Number">{calibrationData.identification_number}</Descriptions.Item>
            <Descriptions.Item label="Serial Number">{calibrationData.serial_number}</Descriptions.Item>
            <Descriptions.Item label="DC Number">{calibrationData.dc_number}</Descriptions.Item>
            <Descriptions.Item label="DC Number Dated">{calibrationData.dc_number_dated}</Descriptions.Item>
            <Descriptions.Item label="PO Number">{calibrationData.po_number}</Descriptions.Item>
            <Descriptions.Item label="PO Number Dated">{calibrationData.po_number_dated}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Reference Documents & Conditions" size="small" style={{ marginBottom: 20 }} headStyle={{ background: '#f6ffed', fontWeight: 600 }}>
          <Descriptions bordered size="small" column={2}>
            <Descriptions.Item label="Reference Document (IS)">{calibrationData.reference_document_is}</Descriptions.Item>
            <Descriptions.Item label="Reference Document (WP)">{calibrationData.reference_document_wp}</Descriptions.Item>
            <Descriptions.Item label="Temperature During Calibration">{calibrationData.temperature}</Descriptions.Item>
            <Descriptions.Item label="Uncertainty of Measurement">{calibrationData.uncertainty}</Descriptions.Item>
          </Descriptions>
        </Card>

        {calibrationData.equipment_details && calibrationData.equipment_details.length > 0 && (
          <Card title="Equipment Details Used" size="small" style={{ marginBottom: 20 }} headStyle={{ background: '#f6ffed', fontWeight: 600 }}>
            <Table
              dataSource={calibrationData.equipment_details}
              columns={equipmentColumns}
              pagination={false}
              size="small"
              bordered
              rowKey="id"
            />
          </Card>
        )}

        <Divider style={{ margin: '30px 0', borderColor: '#52c41a' }} />

        <Card title="I. Calibration of Bubble Accuracy (mm/m)" size="small" style={{ marginBottom: 20 }} headStyle={{ background: '#f0fff4', fontWeight: 600 }}>
          <Table
            dataSource={calibrationData.bubble_calibrations}
            columns={bubbleColumns}
            pagination={false}
            size="small"
            bordered
            rowKey={(_, index) => index}
          />
        </Card>

        <Card title="II. Calibration of Drum Scale Accuracy" size="small" style={{ marginBottom: 20 }} headStyle={{ background: '#f0fff4', fontWeight: 600 }}>
          <Table
            dataSource={calibrationData.drum_scale_calibrations}
            columns={drumColumns}
            pagination={false}
            size="small"
            bordered
            rowKey={(_, index) => index}
          />
        </Card>

        <Card title="III. Calibration of Main Scale Accuracy" size="small" headStyle={{ background: '#f0fff4', fontWeight: 600 }}>
          <Table
            dataSource={calibrationData.main_scale_calibrations}
            columns={mainColumns}
            pagination={false}
            size="small"
            bordered
            rowKey={(_, index) => index}
          />
        </Card>

        <div style={{ marginTop: 40, paddingTop: 20, borderTop: '2px solid #d9d9d9' }}>
          <Descriptions size="small" column={2}>
            <Descriptions.Item label="Calibrated By">
              <strong>{calibrationData.operator_name || 'Operator'}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Calibration Completed On">
              {new Date(calibrationData.created_at).toLocaleString('en-IN')}
            </Descriptions.Item>
          </Descriptions>
        </div>
      </div>

      <style>{`
        @media print {
          .ant-modal-footer, .ant-modal-header, .ant-modal-close {
            display: none !important;
          }
        }
      `}</style>
    </Modal>
  );
};

export default ClinometerReportViewer;

