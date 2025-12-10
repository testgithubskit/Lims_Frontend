import React, { useState, useEffect } from 'react';
import { Card, Typography, Button, Table, Modal, Form, Input, InputNumber, message, Popconfirm, Space, Upload, Tag } from 'antd';
import { 
  DollarOutlined, 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  UploadOutlined,
  ReloadOutlined,
  SearchOutlined,
  SaveOutlined,
  CloseOutlined
} from '@ant-design/icons';
import axios from 'axios';

const { Title } = Typography;
const API_BASE_URL = 'http://localhost:8000';

const CalibrationChargesManagement = () => {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [calibrationCharges, setCalibrationCharges] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingCharge, setEditingCharge] = useState(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchCalibrationCharges();
  }, []);

  const fetchCalibrationCharges = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/calibration-charges`);
      
      if (response.data && response.data.charges) {
        const chargesWithKeys = response.data.charges.map((charge, index) => ({
          ...charge,
          key: charge.id || index + 1
        }));
        setCalibrationCharges(chargesWithKeys);
        message.success(`Loaded ${chargesWithKeys.length} calibration charges`);
      } else {
        setCalibrationCharges([]);
      }
    } catch (error) {
      message.error('Failed to fetch calibration charges');
      console.error('Error details:', error);
      setCalibrationCharges([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploading(true);
      const response = await axios.post(
        `${API_BASE_URL}/calibration-charges/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      message.success(
        `Upload successful! Inserted: ${response.data.inserted}, Updated: ${response.data.updated}`
      );
      fetchCalibrationCharges();
    } catch (error) {
      message.error(
        error.response?.data?.detail || 'Failed to upload file'
      );
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }

    return false;
  };

  const showAddModal = () => {
    setEditingCharge(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const showEditModal = (record) => {
    setEditingCharge(record);
    form.setFieldsValue({
      slNo: record.slNo,
      particulars: record.particulars,
      specifications: record.specifications,
      scope: record.scope,
      charges2020: record.charges2020,
      charges2023: record.charges2023,
      increase: record.increase,
      nabl: record.nabl
    });
    setIsModalVisible(true);
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    setEditingCharge(null);
    form.resetFields();
  };

  const handleModalSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingCharge) {
        await axios.put(
          `${API_BASE_URL}/calibration-charges/${editingCharge.id}`,
          {
            sl_no: values.slNo,
            particulars: values.particulars,
            specifications: values.specifications || '',
            scope: values.scope || '',
            charges_2020: values.charges2020 || 0,
            charges_2023: values.charges2023 || 0,
            increase: values.increase || 0,
            nabl: values.nabl || ''
          }
        );
        message.success('Calibration charge updated successfully');
      } else {
        await axios.post(
          `${API_BASE_URL}/calibration-charges`,
          {
            sl_no: values.slNo,
            particulars: values.particulars,
            specifications: values.specifications || '',
            scope: values.scope || '',
            charges_2020: values.charges2020 || 0,
            charges_2023: values.charges2023 || 0,
            increase: values.increase || 0,
            nabl: values.nabl || ''
          }
        );
        message.success('Calibration charge added successfully');
      }

      setIsModalVisible(false);
      form.resetFields();
      fetchCalibrationCharges();
    } catch (error) {
      if (error.response) {
        message.error(error.response.data.detail || 'Operation failed');
      } else if (error.errorFields) {
        message.error('Please fill all required fields');
      } else {
        message.error('Operation failed');
      }
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/calibration-charges/${id}`);
      message.success('Calibration charge deleted successfully');
      fetchCalibrationCharges();
    } catch (error) {
      message.error('Failed to delete calibration charge');
      console.error('Delete error:', error);
    }
  };

  const handleClearAll = async () => {
    try {
      setLoading(true);
      const response = await axios.delete(`${API_BASE_URL}/calibration-charges/clear`);
      message.success(response.data?.message || 'All calibration charges cleared successfully');
      await fetchCalibrationCharges();
    } catch (error) {
      const errorMessage = error.response?.data?.detail || error.message || 'Failed to clear calibration charges';
      message.error(errorMessage);
      console.error('Clear error:', error);
      console.error('Error response:', error.response);
    } finally {
      setLoading(false);
    }
  };

  const filteredCharges = calibrationCharges.filter(charge =>
    Object.values(charge).some(val =>
      String(val).toLowerCase().includes(searchText.toLowerCase())
    )
  );

  const columns = [
    {
      title: 'Sl No.',
      dataIndex: 'slNo',
      width: 100,
      sorter: (a, b) => {
        const aNum = a.slNo || '';
        const bNum = b.slNo || '';
        return aNum.localeCompare(bNum, undefined, { numeric: true });
      },
      render: (text) => <strong>{text || '-'}</strong>
    },
    {
      title: 'Particulars',
      dataIndex: 'particulars',
      width: 250,
      ellipsis: true,
      render: (text) => text || '-'
    },
    {
      title: 'Specifications',
      dataIndex: 'specifications',
      width: 200,
      ellipsis: true,
      render: (text) => text || '-'
    },
    {
      title: 'Scope',
      dataIndex: 'scope',
      width: 200,
      ellipsis: true,
      render: (text) => text || '-'
    },
    {
      title: 'Charges 2020',
      dataIndex: 'charges2020',
      width: 130,
      align: 'right',
      sorter: (a, b) => (a.charges2020 || 0) - (b.charges2020 || 0),
      render: (val) => val ? `₹${parseFloat(val).toFixed(2)}` : '-'
    },
    {
      title: 'Charges 2023',
      dataIndex: 'charges2023',
      width: 130,
      align: 'right',
      sorter: (a, b) => (a.charges2023 || 0) - (b.charges2023 || 0),
      render: (val) => val ? `₹${parseFloat(val).toFixed(2)}` : '-'
    },
    {
      title: '% Increase',
      dataIndex: 'increase',
      width: 100,
      align: 'center',
      sorter: (a, b) => (a.increase || 0) - (b.increase || 0),
      render: (val) => {
        if (!val && val !== 0) return '-';
        const numVal = parseFloat(val);
        const color = numVal > 0 ? 'red' : numVal < 0 ? 'green' : 'default';
        return <Tag color={color}>{numVal}%</Tag>;
      }
    },
    {
      title: 'NABL',
      dataIndex: 'nabl',
      width: 120,
      render: (text) => text || '-'
    },
    {
      title: 'Actions',
      width: 120,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => showEditModal(record)}
          />
          <Popconfirm
            title="Delete this charge?"
            description="This action cannot be undone."
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              danger
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', padding: '0', background: '#f0f2f5' }}>
      <Card
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "12px",
          boxShadow: "none",
          display: "flex",
          flexDirection: "column"
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Title level={4} style={{ margin: 0, color: "#1890ff" }}>
              <DollarOutlined /> Calibration Charges Management
            </Title>
            <Space>
              <Button 
                icon={<ReloadOutlined />} 
                onClick={fetchCalibrationCharges}
                loading={loading}
              >
                Refresh
              </Button>
              <Popconfirm
                title="Clear all charges?"
                description="This will delete all calibration charges. Are you sure?"
                onConfirm={() => {
                  handleClearAll().catch(err => {
                    console.error('Error in handleClearAll:', err);
                  });
                }}
                okText="Yes, Clear All"
                cancelText="Cancel"
                okButtonProps={{ danger: true, loading: loading }}
                disabled={loading}
              >
                <Button danger loading={loading}>
                  Clear All
                </Button>
              </Popconfirm>
            </Space>
          </div>

          <Space size="middle" wrap style={{ width: '100%' }}>
            <Upload
              beforeUpload={handleUpload}
              accept=".xlsx,.xls,.csv"
              showUploadList={false}
            >
              <Button 
                type="primary" 
                icon={<UploadOutlined />}
                loading={uploading}
                style={{ background: '#52c41a', borderColor: '#52c41a' }}
              >
                Upload Excel/CSV File
              </Button>
            </Upload>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={showAddModal}
            >
              Add New Charge
            </Button>

            <Input
              placeholder="Search charges..."
              prefix={<SearchOutlined />}
              style={{ width: 300 }}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Space>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div className="spin-container">Loading...</div>
          </div>
        ) : calibrationCharges.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
            <DollarOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <p style={{ fontSize: 16 }}>No calibration charges available</p>
            <p style={{ fontSize: 14 }}>Upload a file or add charges manually</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <Table
              columns={columns}
              dataSource={filteredCharges}
              pagination={{
                current: currentPage,
                pageSize: pageSize,
                showTotal: (total) => `Total ${total} items`,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50', '100'],
                onChange: (page, size) => {
                  setCurrentPage(page);
                  setPageSize(size);
                },
                onShowSizeChange: (current, size) => {
                  setCurrentPage(1);
                  setPageSize(size);
                }
              }}
              bordered
              size="small"
              scroll={{ x: 1400 }}
            />
          </div>
        )}

        <Modal
          title={
            <span>
              {editingCharge ? <EditOutlined /> : <PlusOutlined />}
              {' '}
              {editingCharge ? 'Edit Calibration Charge' : 'Add New Calibration Charge'}
            </span>
          }
          open={isModalVisible}
          onCancel={handleModalCancel}
          width={700}
          footer={[
            <Button key="cancel" icon={<CloseOutlined />} onClick={handleModalCancel}>
              Cancel
            </Button>,
            <Button
              key="submit"
              type="primary"
              icon={<SaveOutlined />}
              onClick={handleModalSubmit}
            >
              {editingCharge ? 'Update' : 'Add'}
            </Button>
          ]}
        >
          <Form
            form={form}
            layout="vertical"
            style={{ marginTop: 20 }}
          >
            <Form.Item
              name="slNo"
              label="Sl No."
              rules={[{ required: true, message: 'Please enter Sl No.' }]}
            >
              <Input placeholder="e.g., 1.1" disabled={!!editingCharge} />
            </Form.Item>

            <Form.Item
              name="particulars"
              label="Particulars"
              rules={[{ required: true, message: 'Please enter particulars' }]}
            >
              <Input.TextArea rows={2} placeholder="Enter particulars" />
            </Form.Item>

            <Form.Item
              name="specifications"
              label="Specifications"
            >
              <Input.TextArea rows={2} placeholder="Enter specifications" />
            </Form.Item>

            <Form.Item
              name="scope"
              label="Scope of Calibration"
            >
              <Input.TextArea rows={2} placeholder="Enter scope" />
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Form.Item
                name="charges2020"
                label="Charges April 2020 (₹)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  step={0.01}
                  placeholder="0.00"
                />
              </Form.Item>

              <Form.Item
                name="charges2023"
                label="Charges April 2023 (₹)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  step={0.01}
                  placeholder="0.00"
                />
              </Form.Item>

              <Form.Item
                name="increase"
                label="% Increase"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  step={0.01}
                  placeholder="0.00"
                />
              </Form.Item>

              <Form.Item
                name="nabl"
                label="NABL Logo"
              >
                <Input placeholder="Enter NABL details" />
              </Form.Item>
            </div>
          </Form>
        </Modal>
      </Card>
    </div>
  );
};

export default CalibrationChargesManagement;