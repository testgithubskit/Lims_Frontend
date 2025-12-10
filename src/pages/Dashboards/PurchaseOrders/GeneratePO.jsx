import React, { useState } from 'react';
import { Form, Input, Button, Row, Col, Divider, message, Card, Space } from 'antd';
import { SaveOutlined, ShoppingOutlined, ReloadOutlined } from '@ant-design/icons';
import axios from 'axios';

const { TextArea } = Input;

const GeneratePO = ({ onPOCreated }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const poData = {
        po_number: values.po_number,
        product_name: values.product_name,
        customer_details: values.customer_details
      };

      console.log('📤 Sending Supervisor PO Data:', poData);

      await axios.post(
        'http://localhost:8000/api/purchase-orders/supervisor/create',
        poData,
        { headers: { 'Content-Type': 'application/json' } }
      );

      message.success('Purchase Order sent to Scientist successfully!');
      form.resetFields();
      if (onPOCreated) onPOCreated();
    } catch (error) {
      console.error('❌ Submission error:', error);
      const errorMessage = error.response?.data?.detail || 
                          error.message || 
                          'Failed to create Purchase Order';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    form.resetFields();
    message.info('Form has been reset');
  };

  return (
    <div style={{ maxWidth: '100%', padding: '24px 0' }}>
      <Card
        style={{
          background: '#1890ff',
          borderRadius: 12,
          marginBottom: 24,
          border: 'none',
          color: '#fff'
        }}
        bodyStyle={{ padding: 20 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 50,
            height: 50,
            borderRadius: 12,
            background: 'rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <ShoppingOutlined style={{ fontSize: 24, color: '#fff' }} />
          </div>
          <div>
            <h3 style={{ margin: 0, color: '#fff', fontSize: 18 }}>Create Purchase Order</h3>
            <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.85)', fontSize: 13 }}>
              Enter PO details 
            </p>
          </div>
        </div>
      </Card>

      <Card style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="po_number"
                label={<span style={{ fontWeight: 600 }}>PO Number</span>}
                rules={[{ required: true, message: 'Please enter PO number' }]}
              >
                <Input 
                  placeholder="Enter PO number (e.g., PO-2024-001)" 
                  size="large"
                  autoComplete="off"
                  prefix={<ShoppingOutlined style={{ color: '#bfbfbf' }} />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item 
                name="product_name" 
                label={<span style={{ fontWeight: 600 }}>Product Name</span>}
                rules={[{ required: true, message: 'Please enter product name' }]}
              >
                <Input placeholder="Enter product name" size="large" autoComplete="off" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">Customer Information</Divider>

          <Row gutter={16}>
            <Col xs={24}>
              <Form.Item
                name="customer_details"
                label={<span style={{ fontWeight: 600 }}>Customer Details</span>}
                rules={[{ required: true, message: 'Please enter customer details' }]}
              >
                <TextArea
                  rows={5}
                  placeholder="Enter customer name, address, and contact information"
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{
            background: '#e6f7ff',
            border: '1px solid #91d5ff',
            borderRadius: 8,
            padding: 16,
            marginBottom: 24
          }}>
            <p style={{ margin: 0, color: '#0050b3', fontSize: 13 }}>
              <strong>Note:</strong> After submitting, this PO will be sent to the Scientist for:
            </p>
            <ul style={{ margin: '8px 0 0', paddingLeft: 20, color: '#0050b3', fontSize: 13 }}>
              <li>Adding equipment details and specifications</li>
              <li>Assigning operators to equipment</li>
              <li>Completing additional information</li>
            </ul>
          </div>

          <Form.Item style={{ marginBottom: 0 }}>
            <Space size="middle">
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={loading}
                style={{ 
                  borderRadius: 6,
                  height: 40
                }}
              >
                {loading ? 'Sending...' : 'Send to Scientist'}
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={handleReset}
                style={{ 
                  borderRadius: 6,
                  height: 40
                }}
              >
                Reset
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default GeneratePO;