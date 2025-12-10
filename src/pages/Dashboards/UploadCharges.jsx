import React, { useState } from 'react';
import { Card, Typography, Button, Upload, Table, message, Alert, Space } from 'antd';
import { 
  UploadOutlined, 
  FileExcelOutlined,
  DeleteOutlined,
  SaveOutlined,
  InboxOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Dragger } = Upload;
const API_BASE_URL = 'http://localhost:8000';

const UploadCharges = () => {
  const [fileList, setFileList] = useState([]);
  const [uploadedData, setUploadedData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/calibration-charges/upload`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      message.success(`Successfully uploaded ${data.count} calibration charges`);
      
      // Update the uploaded data preview
      setUploadedData(data.charges || []);
      setFileList([]);
    } catch (error) {
      message.error('Failed to upload file: ' + error.message);
      console.error(error);
    } finally {
      setLoading(false);
    }

    return false; // Prevent default upload behavior
  };

  const uploadProps = {
    name: 'file',
    multiple: false,
    accept: '.xlsx,.xls,.csv',
    fileList,
    beforeUpload: (file) => {
      // Check file type
      const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
                      file.type === 'application/vnd.ms-excel' ||
                      file.type === 'text/csv';
      
      if (!isExcel) {
        message.error('You can only upload Excel or CSV files!');
        return Upload.LIST_IGNORE;
      }

      // Check file size (max 5MB)
      const isLt5M = file.size / 1024 / 1024 < 5;
      if (!isLt5M) {
        message.error('File must be smaller than 5MB!');
        return Upload.LIST_IGNORE;
      }

      setFileList([file]);
      return false; // Prevent automatic upload
    },
    onRemove: () => {
      setFileList([]);
    }
  };

  const handleSubmit = () => {
    if (fileList.length === 0) {
      message.warning('Please select a file to upload');
      return;
    }

    handleFileUpload(fileList[0]);
  };

  const previewColumns = [
    {
      title: 'Sl No.',
      dataIndex: 'slNo',
      width: 100,
      render: (text) => <strong>{text}</strong>
    },
    {
      title: 'Particulars',
      dataIndex: 'particulars',
      width: 200,
      ellipsis: true
    },
    {
      title: 'Specifications',
      dataIndex: 'specifications',
      width: 180,
      ellipsis: true
    },
    {
      title: 'Scope',
      dataIndex: 'scope',
      width: 200,
      ellipsis: true
    },
    {
      title: 'Charges 2020 (₹)',
      dataIndex: 'charges2020',
      width: 130,
      align: 'right',
      render: (val) => val ? val.toFixed(2) : '-'
    },
    {
      title: 'Charges 2023 (₹)',
      dataIndex: 'charges2023',
      width: 130,
      align: 'right',
      render: (val) => val ? val.toFixed(2) : '-'
    },
    {
      title: 'Increase %',
      dataIndex: 'increase',
      width: 100,
      align: 'center',
      render: (val) => val ? `${val}%` : '-'
    },
    {
      title: 'NABL',
      dataIndex: 'nabl',
      width: 150
    }
  ];

  const downloadTemplate = () => {
    // Create a sample CSV template
    const csvContent = `Sl No.,Particulars,Specifications,Scope of Calibration,Charges April 2020,Charges April 2023,% Increase,NABL Logo
1.1,Sample Item,Sample Specification,Sample Scope,1000,1200,20,NABL Logo Available
1.2,Another Item,Another Specification,Another Scope,1500,1800,20,NABL Logo Available`;
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calibration_charges_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    message.success('Template downloaded successfully');
  };

  return (
    <div>
      <Card
        style={{
          maxWidth: "100%",
          margin: "0 0 24px 0",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
        }}
      >
        <Title level={4} style={{ marginBottom: "24px", color: "#1890ff" }}>
          <UploadOutlined /> Upload Calibration Charges
        </Title>

        <Alert
          message="Upload Instructions"
          description={
            <div>
              <p>• Upload an Excel (.xlsx, .xls) or CSV file containing calibration charges data</p>
              <p>• Required columns: Sl No., Particulars, Specifications, Scope of Calibration, Charges April 2020, Charges April 2023, % Increase, NABL Logo</p>
              <p>• Maximum file size: 5MB</p>
              <p>• Download the template below to ensure correct format</p>
            </div>
          }
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />

        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Button 
            icon={<FileExcelOutlined />} 
            onClick={downloadTemplate}
            type="dashed"
          >
            Download Template
          </Button>

          <Dragger {...uploadProps}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined style={{ color: '#1890ff' }} />
            </p>
            <p className="ant-upload-text">Click or drag file to this area to upload</p>
            <p className="ant-upload-hint">
              Support for Excel (.xlsx, .xls) and CSV files. File size should not exceed 5MB.
            </p>
          </Dragger>

          {fileList.length > 0 && (
            <div style={{ textAlign: 'center' }}>
              <Space>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  size="large"
                  onClick={handleSubmit}
                  loading={loading}
                >
                  Upload File
                </Button>
                <Button
                  icon={<DeleteOutlined />}
                  size="large"
                  onClick={() => setFileList([])}
                  disabled={loading}
                >
                  Clear
                </Button>
              </Space>
            </div>
          )}
        </Space>
      </Card>

      {uploadedData.length > 0 && (
        <Card
          style={{
            maxWidth: "100%",
            margin: "0",
            borderRadius: "12px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
          }}
        >
          <Title level={5} style={{ marginBottom: "16px", color: "#52c41a" }}>
            ✓ Upload Preview - {uploadedData.length} Records
          </Title>

          <Alert
            message="Data uploaded successfully!"
            description="The calibration charges have been saved to the database. Data entry operators can now view these charges."
            type="success"
            showIcon
            style={{ marginBottom: 16 }}
          />

          <Table
            columns={previewColumns}
            dataSource={uploadedData}
            pagination={{
              pageSize: 10,
              showTotal: (total) => `Total ${total} items`
            }}
            bordered
            size="small"
            scroll={{ x: 1200 }}
          />
        </Card>
      )}
    </div>
  );
};

export default UploadCharges;