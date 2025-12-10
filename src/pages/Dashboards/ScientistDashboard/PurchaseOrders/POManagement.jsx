import React, { useState } from 'react';
import { Card, Typography, Tabs } from 'antd';
import { FileTextOutlined, FileAddOutlined, UnorderedListOutlined } from '@ant-design/icons';
import GeneratePO from './GeneratePO';
import POQuotations from './POQuotations';

const { Title } = Typography;

const POManagement = ({ scientistId }) => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeTab, setActiveTab] = useState('po-quotations');
  const [editingPO, setEditingPO] = useState(null);

  const handlePOCompleted = () => {
    setActiveTab('po-quotations');
    setEditingPO(null);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleEditPO = (po) => {
    setEditingPO(po);
    setActiveTab('generate-po');
  };

  const tabItems = [
    {
      key: 'po-quotations',
      label: (
        <span>
          <UnorderedListOutlined /> PO Quotations
        </span>
      ),
      children: (
        <POQuotations 
          refreshTrigger={refreshTrigger} 
          scientistId={scientistId}
          onEditPO={handleEditPO}
        />
      )
    },
    {
      key: 'generate-po',
      label: (
        <span>
          <FileAddOutlined /> Generate PO
        </span>
      ),
      children: (
        <GeneratePO 
          onPOCompleted={handlePOCompleted} 
          scientistId={scientistId}
          editingPO={editingPO}
        />
      )
    }
  ];

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', padding: '0', background: '#f0f2f5' }}>
      <Card
        style={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          borderRadius: "12px",
          boxShadow: "none"
        }}
      >
        <Title level={4} style={{ margin: 0, color: "#1890ff" }}>
          <FileTextOutlined /> Purchase Order Management
        </Title>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size="large"
        />
      </Card>
    </div>
  );
};

export default POManagement;