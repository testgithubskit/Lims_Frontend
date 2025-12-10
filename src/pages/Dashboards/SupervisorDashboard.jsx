import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Menu, Typography, Button, message } from 'antd';
import {
  CheckCircleOutlined,
  DollarOutlined,
  LogoutOutlined,
  FileTextOutlined,
  FileDoneOutlined
} from '@ant-design/icons';

// Import supervisor components
import QuotationAuthorization from './QuotationAuthorization';
import CalibrationChargesManagement from './CalibrationCharges/CalibrationChargesManagement';
import POManagement from './PurchaseOrders/POManagement';
import SupervisorReports from './SupervisorReports';

// Import logo
import cmtiLogo from '../../assets/cmti.webp';

const { Content, Sider } = Layout;
const { Text } = Typography;

const SupervisorDashboard = () => {
  const [currentPage, setCurrentPage] = useState('quotation-authorization');
  const [collapsed, setCollapsed] = useState(false);

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || '{"name":"Supervisor","employee_id":"SUP001"}');

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    message.success('Logged out successfully');
    navigate('/');
  };

  const menuItems = [
    {
      key: 'quotation-authorization',
      icon: <CheckCircleOutlined />,
      label: 'Quotation Authorization'
    },
    {
      key: 'manage-charges',
      icon: <DollarOutlined />,
      label: 'Manage Calibration Charges'
    },
    {
      key: 'manage-po',
      icon: <FileTextOutlined />,
      label: 'Manage PO'
    },
    {
      key: 'reports',
      icon: <FileDoneOutlined />,
      label: 'Reports'
    }
  ];

  const handleMenuClick = ({ key }) => {
    console.log('Menu clicked:', key);
    setCurrentPage(key);
  };

  const renderContent = () => {
    console.log('Current page:', currentPage);

    switch (currentPage) {
      case 'quotation-authorization':
        return <QuotationAuthorization />;
      case 'manage-charges':
        return <CalibrationChargesManagement />;
      case 'manage-po':
        return <POManagement />;
      case 'reports':
        return <SupervisorReports />;
      default:
        return <QuotationAuthorization />;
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

export default SupervisorDashboard;