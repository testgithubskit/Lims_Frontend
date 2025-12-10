import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Menu, Typography, Button, message } from 'antd';
import { 
  FileTextOutlined,
  DollarOutlined,
  LogoutOutlined
} from '@ant-design/icons';

// Import separate components
import GenerateReport from './Quotations/GenerateReport';
import Reports from './Quotations/Reports';
import ViewCharges from './CalibrationCharges/ViewCharges';
 
// Import logo
import cmtiLogo from '../../assets/cmti.webp';

const { Content, Sider } = Layout;
const { Text } = Typography;

const DataEntryDashboard = () => {
  const [currentPage, setCurrentPage] = useState('generate-report');
  const [collapsed, setCollapsed] = useState(false);
  
  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || '{"name":"Guest","employee_id":"GUEST"}');

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    // Redirect to login page immediately
    navigate('/');
  };

  const menuItems = [
    {
      key: 'quotations',
      icon: <FileTextOutlined />,
      label: 'Quotations',
      children: [
        
        {
          key: 'generate-report',
          label: 'Generate Report'
        },

        {
          key: 'reports',
          label: 'Reports'
        },
        
      ]
    },
    {
      key: 'calibration-charges',
      icon: <DollarOutlined />,
      label: 'Calibration Charges',
      children: [
        {
          key: 'view-charges',
          label: 'View Charges'
        }
      ]
    }
  ];

  const handleMenuClick = ({ key }) => {
    setCurrentPage(key);
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'generate-report':
        return <GenerateReport />;
      case 'reports':
        return <Reports />;
      case 'view-charges':
        return <ViewCharges />;
      default:
        return <GenerateReport />;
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
          defaultOpenKeys={['quotations', 'calibration-charges']}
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

export default DataEntryDashboard;