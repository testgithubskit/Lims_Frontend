import React, { useState, useEffect } from 'react';
import { Card, Typography, Button, Table, Spin, Modal, message } from 'antd';
import { EyeOutlined, ReloadOutlined, PrinterOutlined } from '@ant-design/icons';
import PPMQuotationReport from './PPMQuotationReport';

const { Title } = Typography;
const API_BASE_URL = 'http://localhost:8000/api';

const PPMQuotationsList = () => {
  const [loading, setLoading] = useState(false);
  const [quotations, setQuotations] = useState([]);
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    fetchPPMQuotations();
  }, []);

  const fetchPPMQuotations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/ppm-quotations/`);
      const data = await response.json();
      setQuotations(data.quotations);
    } catch (error) {
      message.error('Failed to fetch PPM quotations');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const viewQuotation = async (quotationId) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/ppm-quotations/${quotationId}`);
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

  const handlePrint = () => {
    const printContent = document.getElementById('ppm-quotation-print');
    const windowPrint = window.open('', '', 'width=800,height=600');
    
    windowPrint.document.write(`
      <html>
        <head>
          <title>PPM Quotation - ${selectedQuotation?.quotation_no}</title>
          <style>
            @page {
              size: A4;
              margin: 10mm;
            }
            body {
              margin: 0;
              padding: 0;
              font-family: Arial, sans-serif;
            }
            @media print {
              body {
                margin: 0;
              }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    
    windowPrint.document.close();
    windowPrint.focus();
    
    // Wait for images to load before printing
    setTimeout(() => {
      windowPrint.print();
      windowPrint.close();
    }, 500);
  };

  const columns = [
    {
      title: 'Sl.No',
      dataIndex: 'id',
      width: 80,
      align: 'center'
    },
    {
      title: 'Quotation No.',
      dataIndex: 'quotation_no',
      width: 150
    },
    {
      title: 'Customer Details',
      dataIndex: 'customer_details',
      width: 250,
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
      width: 250,
      ellipsis: true
    },
    {
      title: 'Date',
      dataIndex: 'date',
      width: 100
    },
    {
      title: 'Action',
      width: 120,
      align: 'center',
      fixed: 'right',
      render: (text, record) => (
        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={() => viewQuotation(record.id)}
        >
          View
        </Button>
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
            PPM Quotations
          </Title>
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchPPMQuotations}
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
              No PPM quotations available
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
      
      {/* Modal for viewing quotation */}
      <Modal
        title={`PPM Quotation - ${selectedQuotation?.quotation_no || ''}`}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setSelectedQuotation(null);
        }}
        width={900}
        footer={[
          <Button 
            key="print" 
            type="primary" 
            icon={<PrinterOutlined />} 
            onClick={handlePrint}
          >
            Print
          </Button>,
          <Button 
            key="close" 
            onClick={() => {
              setIsModalVisible(false);
              setSelectedQuotation(null);
            }}
          >
            Close
          </Button>
        ]}
        className="ppm-quotation-modal"
      >
        {selectedQuotation && (
          <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            <PPMQuotationReport quotationData={selectedQuotation} />
          </div>
        )}
        
        <style>{`
          @media print {
            .ppm-quotation-modal .ant-modal-header,
            .ppm-quotation-modal .ant-modal-footer,
            .ppm-quotation-modal .ant-modal-close {
              display: none !important;
            }
            .ppm-quotation-modal .ant-modal-body {
              padding: 0 !important;
            }
          }
        `}</style>
      </Modal>
    </>
  );
};

export default PPMQuotationsList;