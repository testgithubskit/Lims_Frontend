import React, { useState, useEffect } from 'react';
import { Card, Typography, Button, Row, Col, Input, Select, Table, Form, Space, Divider, message } from 'antd';
import { 
  FileTextOutlined, 
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { DatePicker } from 'antd';
import dayjs from "dayjs";



const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const API_BASE_URL = 'http://localhost:8000/api';

const GenerateReport = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [chargesLoading, setChargesLoading] = useState(false);
  const [calibrationCharges, setCalibrationCharges] = useState([]);
  const user = JSON.parse(localStorage.getItem("user") || '{"name":"Guest","employee_id":"GUEST"}');

  const [details, setDetails] = useState([
    {
      key: '1',
      sample: '',
      description: '',
      specification: '',
      qty: '',
      unit: '',
      unit_rate: '',
      total_cost: ''
    }
  ]);

  // Fetch calibration charges on component mount
  useEffect(() => {
    fetchCalibrationCharges();
  }, []);

  const fetchCalibrationCharges = async () => {
    try {
      setChargesLoading(true);
      const response = await axios.get(`http://localhost:8000/calibration-charges`);
      
      if (response.data && response.data.charges) {
        setCalibrationCharges(response.data.charges);
        message.success(`Loaded ${response.data.charges.length} calibration items`);
      } else {
        message.warning('No calibration charges found');
        setCalibrationCharges([]);
      }
    } catch (error) {
      message.error('Failed to fetch calibration charges');
      console.error('Error fetching charges:', error);
      setCalibrationCharges([]);
    } finally {
      setChargesLoading(false);
    }
  };

  const addItem = () => {
    const newItem = {
      key: `${details.length + 1}`,
      sample: '',
      description: '',
      specification: '',
      qty: '',
      unit: '',
      unit_rate: '',
      total_cost: ''
    };
    setDetails([...details, newItem]);
  };

  const removeItem = (key) => {
    if (details.length > 1) {
      setDetails(details.filter(item => item.key !== key));
    } else {
      message.warning("At least one item is required");
    }
  };

  const handleSampleChange = (key, selectedSlNo) => {
    const selectedCharge = calibrationCharges.find(
      charge => charge.slNo === selectedSlNo
    );

    const newDetails = details.map(item => {
      if (item.key === key && selectedCharge) {
        // Auto-populate fields from selected charge
        const rate = selectedCharge.charges2023 || selectedCharge.charges2020 || 0;
        const qty = parseFloat(item.qty) || 0;
        
        return {
          ...item,
          sample: selectedCharge.particulars,
          description: selectedCharge.particulars,
          specification: selectedCharge.specifications || '',
          unit_rate: rate.toString(),
          total_cost: (qty * rate).toFixed(2)
        };
      }
      return item;
    });
    
    setDetails(newDetails);
    message.success(`Rate ₹${selectedCharge.charges2023 || selectedCharge.charges2020 || 0} auto-populated`);
  };

  const handleDetailChange = (key, field, value) => {
    const newDetails = details.map(item => {
      if (item.key === key) {
        const updatedItem = { ...item, [field]: value };
        
        if (field === 'qty' || field === 'unit_rate') {
          const qty = parseFloat(field === 'qty' ? value : item.qty) || 0;
          const rate = parseFloat(field === 'unit_rate' ? value : item.unit_rate) || 0;
          updatedItem.total_cost = (qty * rate).toFixed(2);
        }
        
        return updatedItem;
      }
      return item;
    });
    setDetails(newDetails);
  };

  const handleQuotationSubmit = async (values) => {
    try {
      setLoading(true);
      
      // Validate items
      const validItems = details.filter(item => item.sample || item.description);
      if (validItems.length === 0) {
        message.error('Please add at least one item with sample/activity details');
        setLoading(false);
        return;
      }

      // Prepare payload matching the exact backend schema
      const quotationData = {
        centre: values.centre,
        lab: values.lab,
        enq_no: values.enq_no || null,
        date: values.date,
        customer_details: values.customer_details,
        contact_person: values.contact_person || null,
        designation: values.designation || null,
        department: values.department || null,
        mobile_number: values.mobile_number || null,
        phone_number: values.phone_number || null,
        email_id: values.email_id || null,
        enquiry_ref: values.enquiry_ref || null,
        customer_code: values.customer_code || null,
        gst_details: values.gst_details || null,
        subject: values.subject,
        details: validItems.map(item => ({
          sample: item.sample || "",
          description: item.description || "",
          specification: item.specification || "",
          qty: parseFloat(item.qty) || 0,
          unit: item.unit || "",
          unit_rate: parseFloat(item.unit_rate) || 0,
          total_cost: parseFloat(item.total_cost) || 0
        })),
        activity_note_1: values.activity_note_1 || null,
        activity_note_2: values.activity_note_2 || null,
        activity_note_3: values.activity_note_3 || null,
        activity_note_4: values.activity_note_4 || null,
        activity_note_5: values.activity_note_5 || null,
        payment: values.payment || null,
        delivery_period: values.delivery_period || null,
        place_of_work: values.place_of_work || null,
        ot_charges: values.ot_charges || null,
        terms_conditions_1: values.terms_conditions_1 || null,
        terms_conditions_2: values.terms_conditions_2 || null,
        created_by: user.employee_id || 'GUEST'
      };

      console.log('Submitting quotation:', JSON.stringify(quotationData, null, 2));

      const response = await axios.post(`${API_BASE_URL}/quotations`, quotationData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Response:', response.data);
      message.success('Quotation created successfully!');
      
      // Reset form
      form.resetFields();
      setDetails([{
        key: '1',
        sample: '',
        description: '',
        specification: '',
        qty: '',
        unit: '',
        unit_rate: '',
        total_cost: ''
      }]);
    } catch (error) {
      console.error('Submission error:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.message || 
                          error.message || 
                          'Unknown error occurred';
      message.error('Failed to submit quotation: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const quotationColumns = [
    {
      title: 'Sl No',
      dataIndex: 'key',
      width: 70,
      align: 'center',
      render: (text, record, index) => index + 1
    },
    {
      title: 'Sample/Activity',
      dataIndex: 'sample',
      width: 250,
      render: (text, record) => (
        <Select
          showSearch
          placeholder="Select sample/activity"
          value={record.sample || undefined}
          onChange={(value) => handleSampleChange(record.key, value)}
          style={{ width: '100%' }}
          filterOption={(input, option) => {
            const searchText = input.toLowerCase();
            return option.children.toLowerCase().includes(searchText);
          }}
          loading={chargesLoading}
          notFoundContent={chargesLoading ? 'Loading...' : 'No items found'}
        >
          {calibrationCharges.map((charge, index) => (
            <Option key={index} value={charge.slNo}>
              {charge.particulars}
            </Option>
          ))}
        </Select>
      )
    },
    {
      title: 'Description',
      dataIndex: 'description',
      width: 200,
      render: (text, record) => (
        <Input
          placeholder="Enter description"
          value={record.description}
          onChange={(e) => handleDetailChange(record.key, 'description', e.target.value)}
        />
      )
    },
    {
      title: 'Specification',
      dataIndex: 'specification',
      width: 200,
      render: (text, record) => (
        <Input
          placeholder="Enter specification"
          value={record.specification}
          onChange={(e) => handleDetailChange(record.key, 'specification', e.target.value)}
        />
      )
    },
    {
      title: 'Qty',
      dataIndex: 'qty',
      width: 80,
      render: (text, record) => (
        <Input
          type="number"
          placeholder="Qty"
          value={record.qty}
          onChange={(e) => handleDetailChange(record.key, 'qty', e.target.value)}
        />
      )
    },
    {
      title: 'Unit',
      dataIndex: 'unit',
      width: 100,
      render: (text, record) => (
        <Select
          placeholder="Unit"
          value={record.unit || undefined}
          onChange={(value) => handleDetailChange(record.key, 'unit', value)}
          style={{ width: '100%' }}
        >
          <Option value="No">No</Option>
          <Option value="Set">Set</Option>
          <Option value="Pc">Pc</Option>
          <Option value="Hr">Hr</Option>
          <Option value="Day">Day</Option>
        </Select>
      )
    },
    {
      title: 'Rate (₹)',
      dataIndex: 'unit_rate',
      width: 100,
      render: (text, record) => (
        <Input
          type="number"
          placeholder="Rate"
          value={record.unit_rate}
          onChange={(e) => handleDetailChange(record.key, 'unit_rate', e.target.value)}
          style={{ backgroundColor: record.unit_rate ? '#f0f9ff' : 'white' }}
        />
      )
    },
    {
      title: 'Total (₹)',
      dataIndex: 'total_cost',
      width: 100,
      render: (text, record) => (
        <Input
          value={record.total_cost}
          readOnly
          style={{ backgroundColor: '#f5f5f5', fontWeight: 'bold' }}
        />
      )
    },
    {
      title: 'Action',
      width: 80,
      align: 'center',
      render: (text, record) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => removeItem(record.key)}
          disabled={details.length === 1}
        />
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
      <Title level={4} style={{ margin: "0 0 50px 0", color: "#1890ff" }}>
        <FileTextOutlined /> Generate New Quotation
      </Title>

      {chargesLoading && (
        <div style={{ 
          padding: '12px', 
          background: '#e6f7ff', 
          border: '1px solid #91d5ff',
          borderRadius: '6px',
          marginBottom: '16px',
          textAlign: 'center'
        }}>
          Loading calibration charges...
        </div>
      )}

      {!chargesLoading && calibrationCharges.length === 0 && (
        <div style={{ 
          padding: '12px', 
          background: '#fff7e6', 
          border: '1px solid #ffd591',
          borderRadius: '6px',
          marginBottom: '16px'
        }}>
          ⚠️ No calibration charges loaded. Manual entry required. 
          <Button 
            type="link" 
            onClick={fetchCalibrationCharges}
            icon={<ReloadOutlined />}
          >
            Retry
          </Button>
        </div>
      )}

      <Form
        form={form}
        layout="vertical"
        onFinish={handleQuotationSubmit}
        initialValues={{
          centre: '',
          lab: '',
          date: dayjs(),
          delivery_period: '',
          place_of_work: '',
          ot_charges: '',
          terms_conditions_1: '',
          terms_conditions_2: ''
        }}
      >
        <Row gutter={16}>
          <Col xs={24} sm={12} md={6}>
            <Form.Item name="centre" label="Centre" rules={[{ required: true, message: 'Please enter centre' }]}>
              <Input placeholder="Enter centre" autoComplete="off" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item name="lab" label="Lab" rules={[{ required: true, message: 'Please enter lab' }]}>
              <Input placeholder="Enter lab"  autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item name="enq_no" label="Enquiry No.">
              <Input placeholder="Enter enquiry number" autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item
              name="date"
              label="Date"
              rules={[{ required: true, message: 'Please select date' }]}>
            <DatePicker
              format="DD/MM/YYYY"
              style={{ width: "100%" }}
              placeholder="Select date"/>
            </Form.Item>
          </Col>
        </Row>

        <Divider>Customer Information</Divider>

        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item name="customer_details" label="Customer Details" rules={[{ required: true, message: 'Please enter customer details' }]}>
              <TextArea rows={3} placeholder="Enter customer details" autoComplete="off"/>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="contact_person" label="Contact Person">
              <Input placeholder="Enter contact person" autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="designation" label="Designation">
              <Input placeholder="Enter designation" autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="department" label="Department">
              <Input placeholder="Enter department" autoComplete="off"/>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="mobile_number" label="Mobile Number">
              <Input placeholder="Enter mobile number" autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="phone_number" label="Phone Number">
              <Input placeholder="Enter phone number" autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="email_id" label="Email ID">
              <Input type="email" placeholder="Enter email" autoComplete="off"/>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="enquiry_ref" label="Enquiry Ref. and Date">
              <Input placeholder="Enter reference" autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="customer_code" label="Customer Code">
              <Input placeholder="Enter customer code" autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="gst_details" label="GST Details">
              <Input placeholder="Enter GST details" autoComplete="off"/>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item name="subject" label="Subject" rules={[{ required: true, message: 'Please enter subject' }]}>
              <Input placeholder="e.g. Quotation for the Calibration charges of Slip Gauges, Angle Gauges" autoComplete="off"/>
            </Form.Item>
          </Col>
        </Row>

        <Divider>Items/Activities</Divider>

        <div style={{ marginBottom: "16px", textAlign: "right" }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={addItem}>
            Add Item
          </Button>
        </div>

        <div style={{ overflowX: "auto", marginBottom: "24px" }}>
          <Table
            columns={quotationColumns}
            dataSource={details}
            pagination={false}
            bordered
            size="small"
            scroll={{ x: 1300 }}
          />
        </div>

        <Divider>Activity Notes</Divider>

        <Row gutter={16}>
          {[1, 2, 3, 4, 5].map((num) => (
            <Col xs={24} key={num}>
              <Form.Item name={`activity_note_${num}`} label={`Activity Note ${num}`}>
                <Input placeholder={`Enter activity note ${num}`} autoComplete="off"/>
              </Form.Item>
            </Col>
          ))}
        </Row>

        <Divider>Terms & Conditions</Divider>

        <Row gutter={16}>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="payment" label="Payment">
              <Input placeholder="Enter payment terms" autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="delivery_period" label="Delivery Period">
              <Input placeholder="Enter delivery period" autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="place_of_work" label="Place of Work">
              <Input placeholder="Enter place of work" autoComplete="off"/>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="ot_charges" label="OT Charges">
              <Input placeholder="Enter OT charges" autoComplete="off"/>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="terms_conditions_1" label="Terms & Conditions 1">
              <Select>
                <Option value="Local Assignment">Local Assignment</Option>
                <Option value="Outstation Assignment">Outstation Assignment</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item name="terms_conditions_2" label="Terms & Conditions 2">
              <Select>
                <Option value="Charges are on Per day basis">Per day basis</Option>
                <Option value="Charges are on Per hour basis">Per hour basis</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item style={{ marginTop: "24px", marginBottom: 0 }}>
          <Space>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined />}
              size="large"
              loading={loading}
            >
              Submit Quotation
            </Button>
            <Button size="large" onClick={() => {
              form.resetFields();
              setDetails([{
                key: '1',
                sample: '',
                description: '',
                specification: '',
                qty: '',
                unit: '',
                unit_rate: '',
                total_cost: ''
              }]);
            }}>
              Reset Form
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default GenerateReport;