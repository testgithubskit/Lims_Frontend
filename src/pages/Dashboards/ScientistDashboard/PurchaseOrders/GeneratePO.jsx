import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Table, Row, Col, Divider, message, Tag, Avatar, Card, Alert } from 'antd';
import { SaveOutlined, PlusOutlined, DeleteOutlined, UserOutlined, LockOutlined, InfoCircleOutlined } from '@ant-design/icons';
import axios from 'axios';

const { TextArea } = Input;
const { Option} = Select;

const GeneratePO = ({ onPOCompleted, scientistId, editingPO }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [operators, setOperators] = useState([]);
  const [calibrationCharges, setCalibrationCharges] = useState([]);
  const [chargesLoading, setChargesLoading] = useState(false);

  const [equipmentDetails, setEquipmentDetails] = useState([
    {
      key: '1',
      equipment_name: '',
      specification: '',
      quantity: '',
      unit: 'Nos',
      remarks: '',
      assigned_operators: []
    }
  ]);

  useEffect(() => {
    fetchOperators();
    fetchCalibrationCharges();
  }, []);

  useEffect(() => {
    if (editingPO) {
      // Pre-fill form with supervisor's data
      form.setFieldsValue({
        po_number: editingPO.po_number,
        product_name: editingPO.product_name,
        customer_details: editingPO.customer_details,
        quantity: editingPO.quantity || '',
        equipment_details: editingPO.equipment_details || '',
        remarks: editingPO.remarks || ''
      });

      // If there are existing equipment items, populate them
      if (editingPO.equipment_items && editingPO.equipment_items.length > 0) {
        const items = editingPO.equipment_items.map((item, index) => ({
          key: `${index + 1}`,
          equipment_name: item.equipment_name || '',
          specification: item.specification || '',
          quantity: item.quantity || '',
          unit: item.unit || 'Nos',
          remarks: item.remarks || '',
          assigned_operators: item.assigned_operators ? 
            item.assigned_operators.split(',').map(op => op.trim()) : []
        }));
        setEquipmentDetails(items);
      }
    } else {
      // Reset form when no PO is selected
      form.resetFields();
      setEquipmentDetails([{
        key: '1',
        equipment_name: '',
        specification: '',
        quantity: '',
        unit: 'Nos',
        remarks: '',
        assigned_operators: []
      }]);
    }
  }, [editingPO, form]);

  const fetchOperators = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/purchase-orders/operators/list');
      setOperators(response.data.operators || []);
    } catch (error) {
      console.error('Error fetching operators:', error);
      message.error('Failed to fetch operators');
    }
  };

  const fetchCalibrationCharges = async () => {
    try {
      setChargesLoading(true);
      const response = await axios.get('http://localhost:8000/calibration-charges');
      if (response.data && response.data.charges) {
        setCalibrationCharges(response.data.charges);
      }
    } catch (error) {
      console.error('Error fetching calibration charges:', error);
    } finally {
      setChargesLoading(false);
    }
  };

  const addEquipmentItem = () => {
    const newItem = {
      key: `${Date.now()}`,
      equipment_name: '',
      specification: '',
      quantity: '',
      unit: 'Nos',
      remarks: '',
      assigned_operators: []
    };
    setEquipmentDetails([...equipmentDetails, newItem]);
  };

  const removeEquipmentItem = (key) => {
    if (equipmentDetails.length > 1) {
      setEquipmentDetails(equipmentDetails.filter(item => item.key !== key));
    } else {
      message.warning("At least one equipment item is required");
    }
  };

  const handleEquipmentSelect = (key, selectedName) => {
    const selectedCharge = calibrationCharges.find(
      charge => charge.particulars === selectedName
    );

    const newDetails = equipmentDetails.map(item => {
      if (item.key === key && selectedCharge) {
        return {
          ...item,
          equipment_name: selectedCharge.particulars,
          specification: selectedCharge.specifications || ''
        };
      }
      return item;
    });
    
    setEquipmentDetails(newDetails);
  };

  const handleEquipmentChange = (key, field, value) => {
    const newDetails = equipmentDetails.map(item => {
      if (item.key === key) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setEquipmentDetails(newDetails);
  };

  const handleOperatorChange = (key, selectedOperatorIds) => {
    const newDetails = equipmentDetails.map(item => {
      if (item.key === key) {
        return { ...item, assigned_operators: selectedOperatorIds };
      }
      return item;
    });
    setEquipmentDetails(newDetails);
  };

  const handleReset = () => {
    form.resetFields();
    setEquipmentDetails([{
      key: '1',
      equipment_name: '',
      specification: '',
      quantity: '',
      unit: 'Nos',
      remarks: '',
      assigned_operators: []
    }]);
    message.info('Form reset successfully');
  };

  const handleSubmit = async (values) => {
    if (!editingPO) {
      message.warning('Please select a PO from "PO Quotations" tab first');
      return;
    }

    try {
      setLoading(true);

      const validEquipmentItems = equipmentDetails.filter(
        item => item.equipment_name || item.specification
      );

      if (validEquipmentItems.length === 0) {
        message.error('Please add at least one equipment item');
        setLoading(false);
        return;
      }

      // Collect all unique operators
      const allOperatorIds = new Set();
      validEquipmentItems.forEach(item => {
        if (item.assigned_operators && item.assigned_operators.length > 0) {
          item.assigned_operators.forEach(opId => allOperatorIds.add(opId.trim()));
        }
      });

      if (allOperatorIds.size === 0) {
        message.error('Please assign at least one operator to an equipment');
        setLoading(false);
        return;
      }

      const poData = {
        quantity: parseFloat(values.quantity) || 0,
        equipment_details: values.equipment_details || null,
        remarks: values.remarks || null,
        assigned_operator: Array.from(allOperatorIds).join(','),
        equipment_items: validEquipmentItems.map(item => ({
          equipment_name: item.equipment_name || '',
          specification: item.specification || '',
          quantity: parseFloat(item.quantity) || 0,
          unit: item.unit || 'Nos',
          remarks: item.remarks || '',
          assigned_operators: item.assigned_operators?.join(',') || ''
        }))
      };

      console.log('📤 Scientist completing PO:', poData);

      await axios.put(
        `http://localhost:8000/api/purchase-orders/scientist/${editingPO.id}/complete?scientist_id=${scientistId}`,
        poData,
        { headers: { 'Content-Type': 'application/json' } }
      );

      message.success(`PO completed and assigned to ${allOperatorIds.size} operator(s)!`);
      
      form.resetFields();
      setEquipmentDetails([{
        key: '1',
        equipment_name: '',
        specification: '',
        quantity: '',
        unit: 'Nos',
        remarks: '',
        assigned_operators: []
      }]);

      if (onPOCompleted) onPOCompleted();
    } catch (error) {
      console.error('❌ Submission error:', error);
      const errorMessage = error.response?.data?.detail || 
                          error.message || 
                          'Failed to complete Purchase Order';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const equipmentColumns = [
    {
      title: 'Sl No',
      dataIndex: 'key',
      width: 60,
      align: 'center',
      render: (text, record, index) => index + 1
    },
    {
      title: 'Equipment Name',
      dataIndex: 'equipment_name',
      width: 220,
      render: (text, record) => (
        <Select
          showSearch
          placeholder="Select equipment"
          value={record.equipment_name || undefined}
          onChange={(value) => handleEquipmentSelect(record.key, value)}
          style={{ width: '100%' }}
          filterOption={(input, option) =>
            option.children.toLowerCase().includes(input.toLowerCase())
          }
          loading={chargesLoading}
          disabled={!editingPO}
        >
          {calibrationCharges.map((charge, index) => (
            <Option key={index} value={charge.particulars}>
              {charge.particulars}
            </Option>
          ))}
        </Select>
      )
    },
    {
      title: 'Specification',
      dataIndex: 'specification',
      width: 160,
      render: (text, record) => (
        <Input
          placeholder="Specification"
          value={record.specification}
          onChange={(e) => handleEquipmentChange(record.key, 'specification', e.target.value)}
          disabled={!editingPO}
        />
      )
    },
    {
      title: 'Qty',
      dataIndex: 'quantity',
      width: 70,
      render: (text, record) => (
        <Input
          type="number"
          placeholder="Qty"
          value={record.quantity}
          onChange={(e) => handleEquipmentChange(record.key, 'quantity', e.target.value)}
          disabled={!editingPO}
        />
      )
    },
    {
      title: 'Unit',
      dataIndex: 'unit',
      width: 90,
      render: (text, record) => (
        <Select
          value={record.unit}
          onChange={(value) => handleEquipmentChange(record.key, 'unit', value)}
          style={{ width: '100%' }}
          disabled={!editingPO}
        >
          <Option value="Nos">Nos</Option>
          <Option value="Set">Set</Option>
          <Option value="Pc">Pc</Option>
          <Option value="Hr">Hr</Option>
          <Option value="Day">Day</Option>
        </Select>
      )
    },
    {
      title: 'Assigned Operator(s)',
      dataIndex: 'assigned_operators',
      width: 280,
      render: (text, record) => (
        <Select
          mode="multiple"
          placeholder="Select operator(s)"
          value={record.assigned_operators || []}
          onChange={(value) => handleOperatorChange(record.key, value)}
          style={{ width: '100%' }}
          maxTagCount={2}
          disabled={!editingPO}
        >
          {operators.map((op) => (
            <Option key={op.employee_id} value={op.employee_id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar size={20} icon={<UserOutlined />} />
                <span>{op.name}</span>
              </div>
            </Option>
          ))}
        </Select>
      )
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      width: 130,
      render: (text, record) => (
        <Input
          placeholder="Remarks"
          value={record.remarks}
          onChange={(e) => handleEquipmentChange(record.key, 'remarks', e.target.value)}
          disabled={!editingPO}
        />
      )
    },
    {
      title: '',
      width: 50,
      align: 'center',
      render: (text, record) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => removeEquipmentItem(record.key)}
          disabled={equipmentDetails.length === 1 || !editingPO}
        />
      )
    }
  ];

  const totalAssignedOperators = new Set();
  equipmentDetails.forEach(item => {
    if (item.assigned_operators) {
      item.assigned_operators.forEach(op => totalAssignedOperators.add(op));
    }
  });

  return (
    <div style={{ maxWidth: '100%' }}>
      {!editingPO && (
        <Alert
          message="No PO Selected"
          description="Please select a Purchase Order from the 'PO Quotations' tab to complete it. The form below is disabled until a PO is selected."
          type="info"
          icon={<InfoCircleOutlined />}
          showIcon
          style={{ marginBottom: 24 }}
        />
      )}

      {editingPO && (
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
          <h3 style={{ margin: 0, color: '#fff', fontSize: 18 }}>
            Complete Purchase Order: {editingPO.po_number}
          </h3>
          <p style={{ margin: '4px 0 0', color: 'rgba(255, 255, 255, 0.85)', fontSize: 13 }}>
            Add equipment details and assign operators
          </p>
        </Card>
      )}

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Card title="Basic Information" style={{ marginBottom: 24 }}>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="po_number"
                label={
                  <span>
                    <LockOutlined style={{ marginRight: 4 }} /> PO Number
                  </span>
                }
              >
                <Input disabled size="large" placeholder="PO Number will appear here" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item 
                name="product_name" 
                label={
                  <span>
                    <LockOutlined style={{ marginRight: 4 }} /> Product Name
                  </span>
                }
              >
                <Input disabled size="large" placeholder="Product Name will appear here" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24}>
              <Form.Item
                name="customer_details"
                label={
                  <span>
                    <LockOutlined style={{ marginRight: 4 }} /> Customer Details
                  </span>
                }
              >
                <TextArea rows={4} disabled placeholder="Customer Details will appear here" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="Equipment Details" style={{ marginBottom: 24 }}>
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
            <div>
              {totalAssignedOperators.size > 0 && (
                <Tag color="blue" style={{ fontSize: 13, padding: '4px 12px' }}>
                  <UserOutlined /> {totalAssignedOperators.size} Operator(s) Assigned
                </Tag>
              )}
            </div>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={addEquipmentItem}
              disabled={!editingPO}
            >
              Add Equipment
            </Button>
          </div>

          <Table
            columns={equipmentColumns}
            dataSource={equipmentDetails}
            pagination={false}
            bordered
            size="small"
            scroll={{ x: 1100 }}
          />
        </Card>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="quantity" label="Total Quantity">
              <Input 
                type="number" 
                step="0.01" 
                placeholder="Enter total quantity" 
                disabled={!editingPO}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Assigned Operators Summary">
              <div style={{ 
                padding: 12, 
                background: '#f5f5f5', 
                borderRadius: 8,
                minHeight: 40
              }}>
                {totalAssignedOperators.size > 0 ? (
                  Array.from(totalAssignedOperators).map(opId => {
                    const op = operators.find(o => o.employee_id === opId);
                    return (
                      <Tag key={opId} color="blue">
                        {op?.name || opId}
                      </Tag>
                    );
                  })
                ) : (
                  <span style={{ color: '#999' }}>No operators assigned yet</span>
                )}
              </div>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item name="equipment_details" label="Equipment Details Summary">
              <TextArea 
                rows={3} 
                placeholder="Enter additional equipment details" 
                disabled={!editingPO}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item name="remarks" label="Remarks">
              <TextArea 
                rows={3} 
                placeholder="Enter any additional remarks" 
                disabled={!editingPO}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item style={{ marginTop: 24, marginBottom: 0 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={loading}
              disabled={!editingPO}
              style={{ 
                borderRadius: 6,
                height: 40
              }}
            >
              {loading ? 'Sending...' : 'Send to Operators'}
            </Button>
          </div>
        </Form.Item>
      </Form>
    </div>
  );
};

export default GeneratePO;