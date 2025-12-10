import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Menu, Typography, Button, message } from 'antd';
import {
  FileSearchOutlined,
  FileAddOutlined,
  FileTextOutlined,
  LogoutOutlined
} from '@ant-design/icons';

// Import PPM components
import PPMEnquiryDetails from './PPMEnquiryDetails';
import PPMGenerateQuotation from './PPMGenerateQuotation';
import PPMQuotationsList from './PPMQuotationsList';

// Import logo
import cmtiLogo from '../../../assets/cmti.webp';

const { Content, Sider } = Layout;
const { Text } = Typography;

const PPMSupervisorDashboard = () => {
  const [currentPage, setCurrentPage] = useState('enquiry-details');
  const [collapsed, setCollapsed] = useState(false);
  const [selectedQuotation, setSelectedQuotation] = useState(null);

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || '{"name":"PPM Supervisor","employee_id":"PPM001"}');

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    // Use navigate for SPA behavior
    navigate('/');
  };

  const menuItems = [
    {
      key: 'enquiry-details',
      icon: <FileSearchOutlined />,
      label: 'Enquiry Details',
      children: [
        {
          key: 'generate-quotation',
          icon: <FileAddOutlined />,
          label: 'Generate Quotation'
        }
      ]
    },
    {
      key: 'quotations',
      icon: <FileTextOutlined />,
      label: 'Quotations'
    }
  ];

  const handleMenuClick = ({ key }) => {
    console.log('Menu clicked:', key);
    setCurrentPage(key);

    // Reset selected quotation when navigating away from generate page
    if (key !== 'generate-quotation') {
      setSelectedQuotation(null);
    }
  };

  const handleNavigateToGenerate = (quotation) => {
    setSelectedQuotation(quotation);
    setCurrentPage('generate-quotation');
  };

  const handleBackFromGenerate = () => {
    setSelectedQuotation(null);
    setCurrentPage('enquiry-details');
  };

  const renderContent = () => {
    console.log('Current page:', currentPage);

    switch (currentPage) {
      case 'enquiry-details':
        return <PPMEnquiryDetails onNavigateToGenerate={handleNavigateToGenerate} />;
      case 'generate-quotation':
        return (
          <PPMGenerateQuotation
            quotationData={selectedQuotation}
            onBack={handleBackFromGenerate}
          />
        );
      case 'quotations':
        return <PPMQuotationsList />;
      default:
        return <PPMEnquiryDetails onNavigateToGenerate={handleNavigateToGenerate} />;
    }
  };

  return (
    <Layout style={{ minHeight: "100vh", width: "100vw" }}>
      {/* Sidebar */}
      <Sider
        width={200}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        style={{
          background: "#fff",
          borderRight: "1px solid #e8e8e8",
          height: "100vh",
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          overflow: "auto",
          zIndex: 1000
        }}
        breakpoint="lg"
        collapsedWidth="80"
      >
        {/* Logo Section */}
        <div style={{
          padding: collapsed ? "16px 8px" : "24px 16px",
          borderBottom: "1px solid #e8e8e8",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#fff"
        }}>
          <img
            src={cmtiLogo}
            alt="CMTI Logo"
            style={{
              width: collapsed ? "40px" : "80px",
              height: "auto",
              objectFit: "contain"
            }}
          />
        </div>

        {/* Menu Items */}
        <Menu
          mode="inline"
          selectedKeys={[currentPage]}
          defaultOpenKeys={['enquiry-details']}
          style={{
            borderRight: 0,
            marginTop: "20px",
            background: "transparent"
          }}
          items={menuItems}
          onClick={handleMenuClick}
        />

        {/* Logout Button */}
        <div style={{
          position: "absolute",
          bottom: "60px",
          left: 0,
          right: 0,
          padding: collapsed ? "12px 8px" : "12px 16px"
        }}>
          <Button
            danger
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            block={!collapsed}
            style={{
              width: collapsed ? "auto" : "100%",
              margin: collapsed ? "0 auto" : 0,
              display: "flex",
              justifyContent: "center",
              alignItems: "center"
            }}
          >
            {!collapsed && "Logout"}
          </Button>
        </div>

        {/* Copyright Footer */}
        <div style={{
          position: "absolute",
          bottom: "16px",
          left: 0,
          right: 0,
          padding: collapsed ? "8px" : "0 16px",
          textAlign: "center",
          fontSize: "11px",
          color: "#999"
        }}>
          {!collapsed && "© 2025 cmti. All rights reserved."}
        </div>
      </Sider>

      {/* Main Content Area */}
      <Layout style={{
        marginLeft: collapsed ? 80 : 200,
        minHeight: "100vh",
        transition: "margin-left 0.2s"
      }}>
        <Content style={{
          background: "#f5f5f5",
          minHeight: "100vh",
          width: "100%"
        }}>
          {renderContent()}
        </Content>
      </Layout>
    </Layout>
  );
};

export default PPMSupervisorDashboard;