import React, { useState, useEffect } from 'react';
import { Card, Typography, Input, Table, Tag, Spin, message, Button } from 'antd';
import { DollarOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title } = Typography;
const API_BASE_URL = 'http://localhost:8000';

const ViewCharges = () => {
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [calibrationCharges, setCalibrationCharges] = useState([]);
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchCalibrationCharges();
  }, []);

  const fetchCalibrationCharges = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/calibration-charges`);
      console.log('API Response:', response.data);
      
      if (response.data && response.data.charges) {
        const chargesWithKeys = response.data.charges.map((charge, index) => ({
          ...charge,
          key: charge.id || index + 1
        }));
        setCalibrationCharges(chargesWithKeys);
        message.success(`Loaded ${chargesWithKeys.length} calibration charges`);
      } else {
        message.warning('No calibration charges found');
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

  const filteredCharges = calibrationCharges.filter(charge =>
    Object.values(charge).some(val =>
      String(val).toLowerCase().includes(searchText.toLowerCase())
    )
  );

  const chargesColumns = [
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
      title: 'Scope of Calibration',
      dataIndex: 'scope',
      width: 250,
      ellipsis: true,
      render: (text) => text || '-'
    },
    {
      title: 'Charges April 2020',
      dataIndex: 'charges2020',
      width: 150,
      align: 'right',
      sorter: (a, b) => (a.charges2020 || 0) - (b.charges2020 || 0),
      render: (val) => val ? `₹${parseFloat(val).toFixed(2)}` : '-'
    },
    {
      title: 'Charges April 2023',
      dataIndex: 'charges2023',
      width: 150,
      align: 'right',
      sorter: (a, b) => (a.charges2023 || 0) - (b.charges2023 || 0),
      render: (val) => val ? `₹${parseFloat(val).toFixed(2)}` : '-'
    },
    {
      title: '% Increase',
      dataIndex: 'increase',
      width: 120,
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
      title: 'NABL Logo',
      dataIndex: 'nabl',
      width: 150,
      render: (text) => text || '-'
    }
  ];

  return (
    <div >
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <Title level={4} style={{ margin: 0, color: "#1890ff" }}>
            <DollarOutlined /> Calibration Charges
          </Title>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Input
              placeholder="Search charges..."
              prefix={<SearchOutlined />}
              style={{ width: 300 }}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchCalibrationCharges}
              loading={loading}
            >
              Refresh
            </Button>
          </div>
        </div>

        {loading ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Spin size="large" tip="Loading calibration charges..." />
          </div>
        ) : calibrationCharges.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
            <DollarOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <p style={{ fontSize: 16 }}>No calibration charges data available</p>
            <p style={{ fontSize: 14 }}>Please ask supervisor to upload the charges file</p>
          </div>
        ) : (
          <div style={{ flex: 1, overflow: 'auto', width: '100%' }}>
            <Table
              columns={chargesColumns}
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
                  setCurrentPage(1); // Reset to first page when changing page size
                  setPageSize(size);
                }
              }}
              bordered
              size="small"
              scroll={{ x: 1400, y: 'calc(100vh - 280px)' }}
            />
          </div>
        )}
      </Card>
    </div>
  );
};

export default ViewCharges;