import React, { useState, useEffect } from 'react';
import { Card, Table, Button, message, Tag, Typography, Input, Space } from 'antd';
import {
  FileTextOutlined,
  EyeOutlined,
  ReloadOutlined,
  UserOutlined,
  SearchOutlined
} from '@ant-design/icons';
import axios from 'axios';
import AutocollimatorReportViewer from '../Dashboards/Operator/r1/AutocollimatorReportViewer';
import ClinometerReportViewer from '../Dashboards/Operator/r1/ClinometerReportViewer';

const { Title, Text } = Typography;

const SupervisorReports = () => {
  const [loading, setLoading] = useState(false);
  const [approvedReports, setApprovedReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [searchPO, setSearchPO] = useState('');
  const [activeSearchPO, setActiveSearchPO] = useState('');
  const [viewReportModalVisible, setViewReportModalVisible] = useState(false);
  const [viewClinReportModalVisible, setViewClinReportModalVisible] = useState(false);
  const [selectedCalibrationId, setSelectedCalibrationId] = useState(null);
  const [selectedPONumber, setSelectedPONumber] = useState(null);

  const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000';

  useEffect(() => {
    fetchApprovedReports();
  }, []);

  useEffect(() => {
    filterReportsByPO();
  }, [activeSearchPO, approvedReports]);

  const fetchApprovedReports = async () => {
    try {
      setLoading(true);
      
      // Fetch all POs
      const posResponse = await axios.get(`${API_URL}/api/purchase-orders`);
      const pos = posResponse.data.purchase_orders || [];
      
      console.log('Total POs fetched:', pos.length);
      
      const allApprovedReports = [];
      
      // For each PO, fetch calibrations and filter approved ones
      for (const po of pos) {
        if (po.workflow_stage === 'operator_assigned' || po.workflow_stage === 'completed') {
          try {
            const calibrationsResponse = await axios.get(
              `${API_URL}/api/approvals/po/${po.id}/calibrations`
            );
            
            const calibrations = calibrationsResponse.data.calibrations || [];
            
            // Filter only approved calibrations
            const approvedCals = calibrations.filter(cal => cal.approval_status === 'approved');
            
            console.log(`PO ${po.po_number}: ${approvedCals.length} approved calibrations`);
            
            approvedCals.forEach(cal => {
              allApprovedReports.push({
                ...cal,
                po_number: po.po_number,
                po_id: po.id,
                product_name: po.product_name,
                customer_details: po.customer_details
              });
            });
            
          } catch (error) {
            console.error(`Error fetching calibrations for PO ${po.id}:`, error);
          }
        }
      }
      
      // Sort by approved date descending (newest first)
      allApprovedReports.sort((a, b) => new Date(b.approved_at) - new Date(a.approved_at));
      
      console.log('Total approved reports:', allApprovedReports.length);
      console.log('Sample report PO numbers:', allApprovedReports.slice(0, 3).map(r => r.po_number));
      
      setApprovedReports(allApprovedReports);
      setFilteredReports(allApprovedReports);
      setSearchPO('');
      setActiveSearchPO('');
    } catch (error) {
      console.error('Error fetching approved reports:', error);
      message.error('Failed to fetch approved reports');
    } finally {
      setLoading(false);
    }
  };

  const filterReportsByPO = () => {
    console.log('Filtering with active search term:', activeSearchPO);
    console.log('Total reports to filter:', approvedReports.length);
    
    if (!activeSearchPO || activeSearchPO.trim() === '') {
      console.log('No search term, showing all reports');
      setFilteredReports(approvedReports);
    } else {
      const searchTerm = activeSearchPO.trim().toLowerCase();
      const filtered = approvedReports.filter(report => {
        const poNumber = (report.po_number || '').toString().toLowerCase();
        // Exact match only
        const matches = poNumber === searchTerm;
        if (matches) {
          console.log('Match found:', report.po_number);
        }
        return matches;
      });
      console.log('Filtered results:', filtered.length);
      console.log('Filtered PO numbers:', filtered.map(r => r.po_number));
      setFilteredReports(filtered);
    }
  };

  const handleSearch = () => {
    console.log('Search triggered with term:', searchPO);
    setActiveSearchPO(searchPO);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchPO(value);
  };

  const handleSearchClear = () => {
    setSearchPO('');
    setActiveSearchPO('');
  };

  const handleViewReport = (report) => {
    setSelectedCalibrationId(report.id);
    setSelectedPONumber(report.po_number);
    
    if (report.calibration_type === 'clinometer') {
      setViewClinReportModalVisible(true);
    } else {
      setViewReportModalVisible(true);
    }
  };

  const columns = [
    {
      title: 'Sl No.',
      key: 'slno',
      width: 80,
      align: 'center',
      fixed: 'left',
      render: (text, record, index) => index + 1
    },
    {
      title: 'PO No',
      dataIndex: 'po_number',
      key: 'po_number',
      width: 130,
      align: 'center',
      render: (text) => (
        <strong style={{ color: '#1890ff' }}>{text}</strong>
      )
    },
    {
      title: 'Product Name',
      dataIndex: 'product_name',
      key: 'product_name',
      width: 180,
      align: 'center'
    },
    {
      title: 'Customer Details',
      dataIndex: 'customer_details',
      key: 'customer_details',
      width: 200,
      align: 'center',
      ellipsis: true
    },
    {
      title: 'Scientist',
      key: 'scientist',
      width: 180,
      align: 'center',
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 600}}>{record.scientist_name || 'N/A'}</div>
         
        </div>
      )
    },
    {
      title: 'Report',
      key: 'report',
      width: 120,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={() => handleViewReport(record)}
        >
          View
        </Button>
      )
    }
  ];

  return (
    <Card
      style={{
        maxWidth: "100%",
        margin: "0",
        borderRadius: "12px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <Title level={4} style={{ margin: 0, color: "#1890ff" }}>
            <FileTextOutlined /> Approved Calibration Reports
          </Title>
          <Text type="secondary" style={{ fontSize: 14, marginTop: 4, display: 'block' }}>
            Total: {filteredReports.length} approved report{filteredReports.length !== 1 ? 's' : ''}
            {activeSearchPO && ` (filtered by PO: ${activeSearchPO})`}
          </Text>
        </div>
        <Space>
          <Input.Search
            placeholder="Search by PO Number..."
            prefix={<SearchOutlined />}
            value={searchPO}
            onChange={handleSearchChange}
            onSearch={handleSearch}
            onPressEnter={handleSearch}
            allowClear
            onClear={handleSearchClear}
            style={{ width: 250 }}
            enterButton
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchApprovedReports}
            loading={loading}
          >
            Refresh
          </Button>
        </Space>
      </div>

      {loading && approvedReports.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spin-container">
            <div className="spinner"></div>
          </div>
          <Text type="secondary" style={{ marginTop: 16, display: 'block' }}>
            Loading reports...
          </Text>
        </div>
      ) : filteredReports.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <FileTextOutlined style={{ fontSize: 64, color: '#d9d9d9' }} />
          <Title level={5} style={{ marginTop: 16, color: '#8c8c8c' }}>
            {activeSearchPO ? `No reports found for PO: ${activeSearchPO}` : 'No approved reports available'}
          </Title>
          <Text type="secondary">
            {activeSearchPO ? 'Try searching with a different PO number' : 'Approved calibration reports will appear here'}
          </Text>
        </div>
      ) : (
        <Table
          columns={columns}
          dataSource={filteredReports}
          rowKey={(record) => `${record.id}-${record.approved_at}`}
          pagination={{
            pageSize: 10,
            showTotal: (total) => `Total ${total} reports`
          }}
          bordered
          scroll={{ x: 1000 }}
          loading={loading}
        />
      )}

      {/* Report Viewer Modals */}
      <AutocollimatorReportViewer
        visible={viewReportModalVisible}
        onClose={() => setViewReportModalVisible(false)}
        calibrationId={selectedCalibrationId}
        poNumber={selectedPONumber}
      />
      <ClinometerReportViewer
        visible={viewClinReportModalVisible}
        onClose={() => setViewClinReportModalVisible(false)}
        calibrationId={selectedCalibrationId}
        poNumber={selectedPONumber}
      />

      <style>{`
        .spinner {
          border: 4px solid #f3f3f3;
          border-top: 4px solid #1890ff;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
          margin: 0 auto;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </Card>
  );
};

export default SupervisorReports;