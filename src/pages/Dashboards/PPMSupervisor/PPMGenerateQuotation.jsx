import React, { useState, useEffect } from 'react';
import { 
  Card, Form, Input, Button, Table, InputNumber, 
  message, DatePicker, Typography, Select, Divider, Spin 
} from 'antd';
import { ArrowLeftOutlined, PlusOutlined, DeleteOutlined, SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const API_BASE_URL = 'http://localhost:8000/api';

const PPMGenerateQuotation = ({ quotationData, onBack }) => {
  const [form] = Form.useForm();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingQuotation, setFetchingQuotation] = useState(false);
  const [calibrationCharges, setCalibrationCharges] = useState([]);
  const [chargesLoading, setChargesLoading] = useState(false);

  useEffect(() => {
    fetchCalibrationCharges();
  }, []);

  useEffect(() => {
    if (quotationData && quotationData.id) {
      // Fetch complete quotation details from backend
      fetchQuotationDetails(quotationData.id);
    }
  }, [quotationData]);

  const fetchQuotationDetails = async (quotationId) => {
    try {
      setFetchingQuotation(true);
      const response = await fetch(`${API_BASE_URL}/ppm-quotations/quotation/${quotationId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch quotation details');
      }
      
      const data = await response.json();
      
      // Pre-fill form with fetched data
      form.setFieldsValue({
        quotation_no: '',
        date: dayjs(),
        customer_details: data.customer_details || '',
        contact_person: data.contact_person || '',
        designation: data.designation || '',
        department: data.department || '',
        mobile_number: data.mobile_number || '',
        phone_number: data.phone_number || '',
        email_id: data.email_id || '',
        enquiry_ref: data.enquiry_ref || '',
        customer_code: data.customer_code || '',
        gst_details: data.gst_details || '',
        subject: data.subject || '',
        activity_note: 'Quoted price are for each qty.',
        place_of_work: data.place_of_work || 'CMTI',
        scope_of_work: 'calibration',
        delivery_period: data.delivery_period || '1 to 2 weeks',
        payment_terms: data.payment || '100% Payment before collection of item and report',
        validity_period: 'The rates quoted above are valid up to'
      });

      // Pre-populate items from fetched quotation
      if (data.items && data.items.length > 0) {
        const populatedItems = data.items.map((item, index) => ({
          key: Date.now() + index,
          sl_no: index + 1,
          sample: item.sample || '',
          specification: item.specification || '',
          hsn_sac_code: '',
          qty: item.qty || 0,
          unit: item.unit || 'Nos',
          unit_rate: item.unit_rate || 0,
          total_cost: item.total_cost || 0
        }));
        setItems(populatedItems);
        message.success(`Loaded ${populatedItems.length} items from quotation`);
      }
    } catch (error) {
      message.error('Failed to fetch quotation details');
      console.error('Error fetching quotation:', error);
    } finally {
      setFetchingQuotation(false);
    }
  };

  const fetchCalibrationCharges = async () => {
    try {
      setChargesLoading(true);
      const response = await fetch('http://localhost:8000/calibration-charges');
      const data = await response.json();
      
      if (data && data.charges) {
        setCalibrationCharges(data.charges);
        message.success(`Loaded ${data.charges.length} calibration items`);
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
      key: Date.now(),
      sl_no: items.length + 1,
      sample: '',
      specification: '',
      hsn_sac_code: '',
      qty: 0,
      unit: 'Nos',
      unit_rate: 0,
      total_cost: 0
    };
    setItems([...items, newItem]);
  };

  const removeItem = (key) => {
    const newItems = items.filter(item => item.key !== key);
    const reNumberedItems = newItems.map((item, index) => ({
      ...item,
      sl_no: index + 1
    }));
    setItems(reNumberedItems);
  };

  const handleSampleChange = (key, selectedSlNo) => {
    const selectedCharge = calibrationCharges.find(
      charge => charge.slNo === selectedSlNo
    );

    if (selectedCharge) {
      const newItems = items.map(item => {
        if (item.key === key) {
          const rate = selectedCharge.charges2023 || selectedCharge.charges2020 || 0;
          const qty = parseFloat(item.qty) || 0;
          
          return {
            ...item,
            sample: selectedCharge.particulars,
            specification: selectedCharge.specifications || '',
            unit_rate: rate,
            total_cost: qty * rate
          };
        }
        return item;
      });
      
      setItems(newItems);
      message.success(`Rate ₹${selectedCharge.charges2023 || selectedCharge.charges2020 || 0} auto-populated`);
    }
  };

  const updateItem = (key, field, value) => {
    const newItems = items.map(item => {
      if (item.key === key) {
        const updated = { ...item, [field]: value };
        if (field === 'qty' || field === 'unit_rate') {
          updated.total_cost = (updated.qty || 0) * (updated.unit_rate || 0);
        }
        return updated;
      }
      return item;
    });
    setItems(newItems);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      
      if (items.length === 0) {
        message.error('Please add at least one item');
        return;
      }

      const user = JSON.parse(localStorage.getItem("user") || '{"employee_id":"PPM001"}');

      const payload = {
        quotation_no: values.quotation_no,
        date: values.date.format('DD/MM/YY'),
        customer_details: values.customer_details,
        contact_person: values.contact_person,
        designation: values.designation,
        department: values.department,
        mobile_number: values.mobile_number,
        phone_number: values.phone_number,
        email_id: values.email_id,
        enquiry_ref: values.enquiry_ref,
        customer_code: values.customer_code,
        gst_details: values.gst_details,
        subject: values.subject,
        activity_note: values.activity_note,
        place_of_work: values.place_of_work,
        scope_of_work: values.scope_of_work,
        delivery_period: values.delivery_period,
        payment_terms: values.payment_terms,
        validity_period: values.validity_period,
        original_quotation_id: quotationData.id,
        items: items.map(item => ({
          sl_no: item.sl_no,
          sample: item.sample,
          specification: item.specification,
          hsn_sac_code: item.hsn_sac_code,
          qty: item.qty,
          unit: item.unit,
          unit_rate: item.unit_rate,
          total_cost: item.total_cost
        })),
        created_by: user.employee_id
      };

      const response = await fetch(`${API_BASE_URL}/ppm-quotations/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        message.success('PPM Quotation created successfully');
        form.resetFields();
        setItems([]);
        if (onBack) onBack();
      } else {
        const error = await response.json();
        message.error(error.detail || 'Failed to create quotation');
      }
    } catch (error) {
      console.error(error);
      message.error('Failed to submit quotation');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: 'Sl.No', dataIndex: 'sl_no', width: 70, align: 'center' },
    {
      title: 'Sample / Activity',
      dataIndex: 'sample',
      width: 250,
      render: (text, record) => (
        <Select
          showSearch
          placeholder="Select sample/activity"
          value={text || undefined}
          onChange={(value) => handleSampleChange(record.key, value)}
          style={{ width: '100%' }}
          filterOption={(input, option) => 
            option.children.toLowerCase().includes(input.toLowerCase())
          }
          loading={chargesLoading}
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
      title: 'Specification',
      dataIndex: 'specification',
      width: 200,
      render: (text, record) => (
        <Input 
          value={text}
          onChange={(e) => updateItem(record.key, 'specification', e.target.value)}
        />
      )
    },
    {
      title: 'HSN / SAC Code',
      dataIndex: 'hsn_sac_code',
      width: 130,
      render: (text, record) => (
        <Input 
          value={text}
          onChange={(e) => updateItem(record.key, 'hsn_sac_code', e.target.value)}
        />
      )
    },
    {
      title: 'Qty',
      dataIndex: 'qty',
      width: 80,
      render: (text, record) => (
        <InputNumber 
          value={text}
          onChange={(val) => updateItem(record.key, 'qty', val)}
          min={0}
          style={{ width: '100%' }}
        />
      )
    },
    {
      title: 'Unit',
      dataIndex: 'unit',
      width: 100,
      render: (text, record) => (
        <Select
          value={text || undefined}
          onChange={(value) => updateItem(record.key, 'unit', value)}
          style={{ width: '100%' }}
        >
          <Option value="Nos">Nos</Option>
          <Option value="Pcs">Pcs</Option>
          <Option value="Set">Set</Option>
        </Select>
      )
    },
    {
      title: 'Unit Rate (₹)',
      dataIndex: 'unit_rate',
      width: 120,
      render: (text, record) => (
        <InputNumber 
          value={text}
          onChange={(val) => updateItem(record.key, 'unit_rate', val)}
          min={0}
          style={{ width: '100%' }}
        />
      )
    },
    {
      title: 'Total Cost (₹)',
      dataIndex: 'total_cost',
      width: 120,
      render: (text) => (
        <Input
          value={text?.toLocaleString() || '0'}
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
          danger 
          icon={<DeleteOutlined />}
          onClick={() => removeItem(record.key)}
        />
      )
    }
  ];

  const totalAmount = items.reduce((sum, item) => sum + (item.total_cost || 0), 0);

  if (fetchingQuotation) {
    return (
      <Card style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>Loading quotation details...</div>
      </Card>
    );
  }

  return (
    <Card style={{ maxWidth: "100%", margin: "0", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={onBack} style={{ marginRight: 16 }}>Back</Button>
        <Title level={4} style={{ margin: 0, color: "#1890ff" }}>Generate PPM Quotation</Title>
      </div>

      <Form form={form} layout="vertical">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <Form.Item name="quotation_no" label="Quotation No." rules={[{ required: true }]}>
            <Input placeholder="Enter quotation number" />
          </Form.Item>
          <Form.Item name="date" label="Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YY" />
          </Form.Item>
        </div>

        <Divider>Customer Information</Divider>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <Form.Item name="customer_details" label="Customer Details"><TextArea rows={3} /></Form.Item>
          <div>
            <Form.Item name="contact_person" label="Contact Person"><Input /></Form.Item>
            <Form.Item name="designation" label="Designation"><Input /></Form.Item>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <Form.Item name="department" label="Department"><Input /></Form.Item>
          <Form.Item name="mobile_number" label="Mobile"><Input /></Form.Item>
          <Form.Item name="phone_number" label="Phone"><Input /></Form.Item>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <Form.Item name="email_id" label="Email"><Input /></Form.Item>
          <Form.Item name="enquiry_ref" label="Enquiry Ref"><Input /></Form.Item>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <Form.Item name="customer_code" label="Customer Code"><Input /></Form.Item>
          <Form.Item name="gst_details" label="GST Details"><Input /></Form.Item>
        </div>

        <Form.Item name="subject" label="Subject"><TextArea rows={2} /></Form.Item>

        <Divider>Items/Activities</Divider>
        <Button type="dashed" onClick={addItem} icon={<PlusOutlined />} style={{ marginBottom: 16, width: '100%' }}>
          Add Item
        </Button>

        <Table
          columns={columns}
          dataSource={items}
          pagination={false}
          bordered
          size="small"
          scroll={{ x: 1400 }}
          summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell colSpan={7} align="right"><strong>Total</strong></Table.Summary.Cell>
              <Table.Summary.Cell><strong>{totalAmount.toLocaleString()}</strong></Table.Summary.Cell>
              <Table.Summary.Cell />
            </Table.Summary.Row>
          )}
        />

        <Divider>Terms & Conditions</Divider>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <Form.Item name="delivery_period" label="Delivery Period"><Input /></Form.Item>
          <Form.Item name="place_of_work" label="Place of Work"><Input /></Form.Item>
          <Form.Item name="scope_of_work" label="Scope of Work"><Input /></Form.Item>
        </div>

        <Form.Item name="activity_note" label="Activity Note"><TextArea rows={2} /></Form.Item>
        <Form.Item name="payment_terms" label="Payment Terms"><TextArea rows={2} /></Form.Item>
        <Form.Item name="validity_period" label="Validity Period"><Input /></Form.Item>

        <div style={{ display: 'flex', gap: '12px', marginTop: 32 }}>
          <Button type="primary" size="large" icon={<SaveOutlined />} onClick={handleSubmit} loading={loading}>
            Submit Quotation
          </Button>
          {/* <Button size="large" icon={<ReloadOutlined />} onClick={() => { form.resetFields(); setItems([]); }}>
            Reset Form */}
          {/* </Button> */}
        </div>
      </Form>
    </Card>
  );
};

export default PPMGenerateQuotation;