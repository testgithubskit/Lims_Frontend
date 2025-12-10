import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Menu, Button, message } from 'antd';
import {
  FileTextOutlined,
  LogoutOutlined,
  SafetyCertificateOutlined,
  CheckSquareOutlined
} from '@ant-design/icons';
import POManagement from './PurchaseOrders/POManagement';
import POAuthorization from './PurchaseOrders/POAuthorization';
import CreateFinalizePO from './PurchaseOrders/CreateFinalizePO';
import cmtiLogo from '../../../assets/cmti.webp';

const { Content, Sider } = Layout;

const ScientistDashboard = () => {
  const [currentPage, setCurrentPage] = useState('manage-po');
  const [collapsed, setCollapsed] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || '{"name":"Scientist","employee_id":"SCI001"}');
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    message.success('Logged out successfully');
    navigate('/');
  };

  const menuItems = [
    {
      key: 'manage-po',
      icon: <FileTextOutlined />,
      label: 'Manage PO'
    },
    {
      key: 'po-authorization',
      icon: <SafetyCertificateOutlined />,
      label: 'PO Authorization'
    },
    {
      key: 'reports',
      icon: <CheckSquareOutlined />,
      label: 'Reports'
    }
  ];

  // Use useMemo to keep component instances mounted and prevent re-rendering delays
  const components = useMemo(() => ({
    'manage-po': <POManagement scientistId={user.employee_id} />,
    'po-authorization': <POAuthorization scientistId={user.employee_id} />,
    'reports': <CreateFinalizePO scientistId={user.employee_id} />
  }), [user.employee_id]);

  const renderContent = () => {
    return (
      <div style={{ width: '100%', height: '100%' }}>
        {Object.keys(components).map(key => (
          <div
            key={key}
            style={{
              display: currentPage === key ? 'block' : 'none',
              width: '100%',
              height: '100%'
            }}
          >
            {components[key]}
          </div>
        ))}
      </div>
    );
  };

  return (
    <Layout style={{ minHeight: "100vh", width: "100vw" }}>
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

        <Menu
          mode="inline"
          selectedKeys={[currentPage]}
          style={{
            borderRight: 0,
            marginTop: "20px",
            background: "transparent"
          }}
          items={menuItems}
          onClick={({ key }) => setCurrentPage(key)}
        />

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

export default ScientistDashboard;