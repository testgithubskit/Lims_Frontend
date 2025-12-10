import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Menu, Button } from 'antd';
import { 
  FileAddOutlined,
  FolderOpenOutlined,
  FileDoneOutlined,
  LogoutOutlined
} from '@ant-design/icons';
import cmtiLogo from '../../../assets/cmti.webp';
import OperatorActivitySelect from './OperatorActivitySelect';
import OperatorActivities from './OperatorActivities';
import OperatorReports from './OperatorReports';

const { Content, Sider } = Layout;

const OperatorDashboard = () => {
  const [selectedMenu, setSelectedMenu] = useState('activities');
  const [collapsed, setCollapsed] = useState(false);
  const [selectedPO, setSelectedPO] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  const user = useMemo(() => 
    JSON.parse(localStorage.getItem("user") || '{"name":"Operator","employee_id":"OP001"}'),
    []
  );
  
  React.useEffect(() => {  
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navigate = useNavigate();

  const handleLogout = useCallback(() => {
    localStorage.removeItem("user");
    navigate('/');
  }, [navigate]);

  const handlePOSelected = useCallback((po) => {
    setSelectedPO(po);
    setSelectedMenu('add-report');
  }, []);

  const handleBackFromReport = useCallback(() => {
    setSelectedPO(null);
    setSelectedMenu('activities');
  }, []);

  const handleStatusRefresh = useCallback(() => {
    setSelectedMenu('activities');
    setSelectedPO(null);
  }, []);

  const menuItems = useMemo(() => [
    {
      key: 'add-report',
      icon: <FileAddOutlined />,
      label: 'Add Report'
    },
    {
      key: 'activities',
      icon: <FolderOpenOutlined />,
      label: 'Activities'
    },
    {
      key: 'reports',
      icon: <FileDoneOutlined />,
      label: 'Reports'
    }
  ], []);

  const handleMenuClick = useCallback(({ key }) => {
    setSelectedMenu(key);
    if (key !== 'add-report') {
      setSelectedPO(null);
    }
  }, []);

  // Keep all components mounted to prevent re-initialization delays
  const components = useMemo(() => ({
    'add-report': selectedPO ? (
      <OperatorActivitySelect 
        selectedPO={selectedPO} 
        onBack={handleBackFromReport}
        onStatusRefresh={handleStatusRefresh}
      />
    ) : (
      <OperatorActivitySelect selectedPO={null} />
    ),
    'activities': <OperatorActivities operator={user} onPOSelected={handlePOSelected} />,
    'reports': <OperatorReports operator={user} onPOSelected={handlePOSelected} />
  }), [selectedPO, user, handlePOSelected, handleBackFromReport, handleStatusRefresh]);

  const renderContent = () => {
    return (
      <div style={{ width: '100%', height: '100%' }}>
        {Object.keys(components).map(key => (
          <div
            key={key}
            style={{
              display: selectedMenu === key ? 'block' : 'none',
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
          selectedKeys={[selectedMenu]}
          style={{ 
            borderRight: 0, 
            marginTop: "20px",
            background: "transparent"
          }}
          items={menuItems}
          onClick={handleMenuClick}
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

export default OperatorDashboard;