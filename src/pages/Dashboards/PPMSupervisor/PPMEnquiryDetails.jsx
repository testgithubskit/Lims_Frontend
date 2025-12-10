import React, { useState, useEffect } from 'react';
import { Card, Typography, Button, Table, Spin, message } from 'antd';
import { EyeOutlined, FileAddOutlined, ReloadOutlined } from '@ant-design/icons';
import QuotationModal from '../Quotations/QuotationModal'; // Import the reusable component

const { Title } = Typography;
const API_BASE_URL = 'http://localhost:8000/api';

const PPMEnquiryDetails = ({ onNavigateToGenerate }) => {
  const [loading, setLoading] = useState(false);
  const [quotations, setQuotations] = useState([]);
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    fetchApprovedQuotations();
  }, []);

  const fetchApprovedQuotations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/ppm-quotations/approved-quotations`);
      const data = await response.json();
      setQuotations(data.quotations);
    } catch (error) {
      message.error('Failed to fetch approved quotations');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const viewQuotation = async (quotationId) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/ppm-quotations/quotation/${quotationId}`);
      const data = await response.json();
      setSelectedQuotation(data);
      setIsModalVisible(true);
    } catch (error) {
      message.error('Failed to fetch quotation details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuotation = (record) => {
    // Call parent function to navigate or pass data
    if (onNavigateToGenerate) {
      onNavigateToGenerate(record);
    }
  };

  const columns = [
    {
      title: 'Sl.No',
      dataIndex: 'id',
      width: 80,
      align: 'center'
    },
    {
      title: 'Customer Details',
      dataIndex: 'customer_details',
      width: 300,
      ellipsis: true
    },
    {
      title: 'Contact Person',
      dataIndex: 'contact_person',
      width: 150
    },
    {
      title: 'Subject',
      dataIndex: 'subject',
      width: 300,
      ellipsis: true
    },
    {
      title: 'Action',
      width: 250,
      align: 'center',
      fixed: 'right',
      render: (text, record) => (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          <Button
            type="primary"
            icon={<EyeOutlined />}
            onClick={() => viewQuotation(record.id)}
          >
            View
          </Button>
          <Button
            type="primary"
            icon={<FileAddOutlined />}
            style={{ background: '#52c41a', borderColor: '#52c41a' }}
            onClick={() => handleGenerateQuotation(record)}
          >
            Generate Quotation
          </Button>
        </div>
      )
    }
  ];

  return (
    <>
      <Card
        style={{
          maxWidth: "100%",
          margin: "0",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={4} style={{ margin: 0, color: "#1890ff" }}>
            Enquiry Details
          </Title>
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchApprovedQuotations}
            loading={loading}
          >
            Refresh
          </Button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Spin size="large" />
          </div>
        ) : quotations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Title level={5} style={{ marginTop: 16, color: '#8c8c8c' }}>
              No approved quotations available
            </Title>
          </div>
        ) : (
          <Table
            columns={columns}
            dataSource={quotations}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showTotal: (total) => `Total ${total} quotations`
            }}
            bordered
            scroll={{ x: 1200 }}
          />
        )}
      </Card>
      
      {/* Use the reusable QuotationModal component */}
      <QuotationModal
        visible={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setSelectedQuotation(null);
        }}
        quotationData={selectedQuotation}
      />
    </>
  );
};

export default PPMEnquiryDetails;