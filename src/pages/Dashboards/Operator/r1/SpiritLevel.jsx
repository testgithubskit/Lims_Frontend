import React, { useState } from 'react';
import { Table, Input, Button, Card, Typography, message, Layout, Form, DatePicker, Row, Col } from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import cmtiLogo from '../../../../assets/cmti.webp';

const { Title, Text } = Typography;
const { Header, Content } = Layout;
const { TextArea } = Input;

const SpiritLevelCalibration = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  // Calibration Details State
  const [formData, setFormData] = useState({
    ulrNumber: "",
    certificateNumber: "",
    reportIssuedDate: "",
    customerDetails: "", // Combined name and address
    itemDescription: "",
    identificationNumber: "",
    serialNumber: "",
    dcNumber: "",        // New field
    dcNumberDated: "",   // New field
    poNumber: "",        // New field
    poNumberDated: "",   // New field
    calibrationDate: "",
    calibrationPlace: "",
    referenceDocumentIS: "", // New field
    referenceDocumentWP: "", // New field
    temperature: "",
    uncertainty: "",
  });

   const [equipmentDetails, setEquipmentDetails] = useState([
      { key: 1, equipmentDetail: "" }
    ]);
  
  // Spirit Level State
  const [bubbleData, setBubbleData] = useState([{ key: '1' }]);
  const [consistencyValue, setConsistencyValue] = useState('');
  const [geometricalData, setGeometricalData] = useState([
    { key: '1', parameter: 'Flatness of base', calibrated_values: '' },
    { key: '2', parameter: 'Parallelism of "V" wrt flat base', calibrated_values: '' }
  ]);
  const [testNo, setTestNo] = useState('');

  // Calibration Details Handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleEquipmentChange = (value, key) => {
      const newData = equipmentDetails.map((item) => {
        if (item.key === key) {
          return { ...item, equipmentDetail: value };
        }
        return item;
      });
      setEquipmentDetails(newData);
    };
  
    const handleAddEquipmentRow = () => {
      const newKey = equipmentDetails.length + 1;
      setEquipmentDetails([
        ...equipmentDetails,
        { key: newKey, equipmentDetail: "" },
      ]);
    };
  
    const handleDeleteEquipmentRow = (key) => {
      if (equipmentDetails.length === 1) {
        message.warning('Cannot delete the last row');
        return;
      }
      const updated = equipmentDetails.filter((item) => item.key !== key);
      setEquipmentDetails(updated);
    };
  // Spirit Level Handlers
  const handleAddBubbleRow = () => {
    const newKey = Date.now().toString();
    setBubbleData([...bubbleData, { key: newKey }]);
  };

  const handleDeleteBubbleRow = (key) => {
    setBubbleData(bubbleData.filter(item => item.key !== key));
  };

  const handleSubmit = async () => {
    try {
      // Validate the form first to ensure test number is provided
      await form.validateFields();
      
      const formData = {
        calibration_details: {
          ulr_number: formData.ulrNumber,
          certificate_number: formData.certificateNumber,
          report_issued_date: formData.reportIssuedDate,
          customer_details: formData.customerDetails,
          item_description: formData.itemDescription,
          identification_number: formData.identificationNumber,
          serial_number: formData.serialNumber,
          dc_number: formData.dcNumber,
          dc_number_dated: formData.dcNumberDated,
          po_number: formData.poNumber,
          po_number_dated: formData.poNumberDated,
          calibration_date: formData.calibrationDate,
          calibration_place: formData.calibrationPlace,
          reference_document_is: formData.referenceDocumentIS,
          reference_document_wp: formData.referenceDocumentWP,
          temperature: formData.temperature,
          uncertainty: formData.uncertainty,
          equipment_details: equipmentDetails.map(item => item.equipmentDetail)
        },
        certificate_id: 14,
        test_number: parseInt(testNo),
        readings: bubbleData.map(item => ({
          leftside_scale_reading: item.leftside_scale_reading || '',
          leftside_calibrated_values: item.leftside_calibrated_values || '',
          rightside_scale_reading: item.rightside_scale_reading || '',
          rightside_calibrated_values: item.rightside_calibrated_values || ''
        })).filter(item => item.leftside_scale_reading && item.leftside_calibrated_values && item.rightside_scale_reading && item.rightside_calibrated_values),
        consistency: [{
          parameter: 'Consistency (Repeatability)',
          calibrated_values: consistencyValue
        }],
        geometrical_parameters: geometricalData.map(item => ({
          flatness_of_base: item.parameter === 'Flatness of base' ? item.calibrated_values : '',
          parallelism_of_v_wrt_flat_base: item.parameter === 'Parallelism of "V" wrt flat base' ? item.calibrated_values : ''
        }))
      };

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/testing/spiritlevel`,
        formData
      );

      if (response.status === 201) {
        message.success('Data submitted successfully');
        navigate('dashboard/operator');
      }
    } catch (error) {
      if (error.errorFields) {
        message.error('Please fill in all required fields');
      } else {
        message.error('Failed to submit data');
        console.error(error);
      }
    }
  };

  // Equipment Details columns
    const equipmentColumns = [
      {
        title: "Sl. No",
        dataIndex: "key",
        width: "10%",
        align: "center",
        render: (text, record, index) => index + 1,
      },
      {
        title: "Equipment Details",
        dataIndex: "equipmentDetail",
        width: "80%",
        align: "center",
        render: (text, record) => (
          <Input
            placeholder="Enter equipment detail"
            value={text}
            onChange={(e) => handleEquipmentChange(e.target.value, record.key)}
            style={{ width: "100%" }}
          />
        ),
      },
      {
        title: "Action",
        dataIndex: "action",
        width: "10%",
        align: "center",
        render: (_, record) => (
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteEquipmentRow(record.key)}
            disabled={equipmentDetails.length === 1}
          />
        ),
      },
    ];
  
  // Spirit Level Table Columns
  const bubbleColumns = [
    {
      title: 'Sl.No',
      key: 'slNo',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Left Side Scale Reading',
      dataIndex: 'leftside_scale_reading',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setBubbleData(prev => prev.map(item => 
              item.key === record.key ? { ...item, leftside_scale_reading: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Left scale Calibrated values',
      dataIndex: 'leftside_calibrated_values',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setBubbleData(prev => prev.map(item => 
              item.key === record.key ? { ...item, leftside_calibrated_values: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Right Side (Towards Cross Bubble) Scale Reading',
      dataIndex: 'rightside_scale_reading',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setBubbleData(prev => prev.map(item => 
              item.key === record.key ? { ...item, rightside_scale_reading: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Right Side (Towards Cross Bubble) Calibrated values',
      dataIndex: 'rightside_calibrated_values',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setBubbleData(prev => prev.map(item => 
              item.key === record.key ? { ...item, rightside_calibrated_values: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type="text"
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteBubbleRow(record.key)}
        />
      ),
    },
  ];

  const geometricalColumns = [
    {
      title: 'Sl.No',
      key: 'slNo',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Parameter',
      dataIndex: 'parameter',
      width: 200,
    },
    {
      title: 'Calibrated values',
      dataIndex: 'calibrated_values',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setGeometricalData(prev => prev.map(item => 
              item.key === record.key ? { ...item, calibrated_values: e.target.value } : item
            ));
          }}
        />
      ),
    },
  ];

  return (
    <Layout>
      <Header style={{ 
        background: '#fff', 
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={() => navigate('/dashboard/operator')}
            type="text"
          />
          <img 
            src={cmtiLogo} 
            alt="CMTI Logo" 
            style={{ height: '40px', width: 'auto' }} 
          />
        </div>
        <Title level={4} style={{ margin: 0 }}>Spirit Level Calibration</Title>
      </Header>
      
      <Content style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
        {/* Calibration Details Section */}
        <Form form={form}>
         <Card 
                   title={<Title level={4}>Basic Information</Title>}
                   style={{ width: "100%", padding: "20px", margin: "0 auto", marginBottom: "24px" }}
                 >
                   <Row gutter={[16, 16]}>
                     {/* ULR, Certificate, Report Date */}
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> ULR Number
                       </Title>
                       <Input
                         name="ulrNumber"
                         value={formData.ulrNumber}
                         onChange={handleChange}
                       />
                     </Col>
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Certificate Number
                       </Title>
                       <Input
                         name="certificateNumber"
                         value={formData.certificateNumber}
                         onChange={handleChange}
                       />
                     </Col>
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Report Issued Date
                       </Title>
                       <Input
                         name="reportIssuedDate"
                         value={formData.reportIssuedDate}
                         onChange={handleChange}
                       />
                     </Col>
         
                     {/* Customer Name and Address */}
                     <Col span={24}>
                       <Title level={5}>Customer Name and Address</Title>
                       <TextArea
                         name="customerDetails"
                         value={formData.customerDetails}
                         onChange={handleChange}
                         placeholder="Customer Name and Address"
                         rows={2}
                       />
                     </Col>
         
                     {/* Item Description, Identification No, Serial No */}
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Item Description
                       </Title>
                       <Input
                         name="itemDescription"
                         value={formData.itemDescription}
                         onChange={handleChange}
                       />
                     </Col>
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Identification Number
                       </Title>
                       <Input
                         name="identificationNumber"
                         value={formData.identificationNumber}
                         onChange={handleChange}
                       />
                     </Col>
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Serial Number
                       </Title>
                       <Input
                         name="serialNumber"
                         value={formData.serialNumber}
                         onChange={handleChange}
                       />
                     </Col>
         
                     {/* DC Number, DC Number Dated, PO Number */}
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> DC Number
                       </Title>
                       <Input
                         name="dcNumber"
                         value={formData.dcNumber}
                         onChange={handleChange}
                       />
                     </Col>
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> DC Number Dated
                       </Title>
                       <Input
                         name="dcNumberDated"
                         value={formData.dcNumberDated}
                         onChange={handleChange}
                       />
                     </Col>
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> PO Number
                       </Title>
                       <Input
                         name="poNumber"
                         value={formData.poNumber}
                         onChange={handleChange}
                       />
                     </Col>
         
                     {/* PO Number Dated, Calibration Date, Calibration Place */}
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> PO Number Dated
                       </Title>
                       <Input
                         name="poNumberDated"
                         value={formData.poNumberDated}
                         onChange={handleChange}
                       />
                     </Col>
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Date of Calibration
                       </Title>
                       <Input
                         name="calibrationDate"
                         value={formData.calibrationDate}
                         onChange={handleChange}
                       />
                     </Col>
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Place of Calibration
                       </Title>
                       <Input
                         name="calibrationPlace"
                         value={formData.calibrationPlace}
                         onChange={handleChange}
                       />
                     </Col>
         
                     {/* Reference Document, Temperature, Uncertainty */}
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Reference Document Based on IS
                       </Title>
                       <Input
                         name="referenceDocumentIS"
                         value={formData.referenceDocumentIS}
                         onChange={handleChange}
                       />
                     </Col>
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Reference Document Based on WP
                       </Title>
                       <Input
                         name="referenceDocumentWP"
                         value={formData.referenceDocumentWP}
                         onChange={handleChange}
                       />
                     </Col>
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Temperature During Calibration
                       </Title>
                       <Input
                         name="temperature"
                         value={formData.temperature}
                         onChange={handleChange}
                       />
                     </Col>
         
                     {/* Uncertainty */}
                     <Col span={8}>
                       <Title level={5}>
                         <span style={{ color: "red" }}>*</span> Uncertainty of Measurement
                       </Title>
                       <Input
                         name="uncertainty"
                         value={formData.uncertainty}
                         onChange={handleChange}
                       />
                     </Col>
                   </Row>
                 </Card>
         
                 {/* Equipment Details Section - New Card */}
                 <Card
                   title={<Title level={4}>Equipment Details</Title>}
                   style={{ width: "100%", padding: "20px", margin: "0 auto", marginBottom: "24px" }}
                 >
                   <Table
                     bordered
                     columns={equipmentColumns}
                     dataSource={equipmentDetails}
                     pagination={false}
                   />
                   <Button
                     type="dashed"
                     icon={<PlusOutlined />}
                     onClick={handleAddEquipmentRow}
                     style={{ marginTop: "10px" }}
                   >
                     Add Equipment
                   </Button>
                 </Card>

          {/* Spirit Level Section */}
          <Card>
            <Title level={3}>Mechanical Calibration</Title>
            
            <Form.Item 
              label="Test Number" 
              name="testNo" 
              rules={[{ required: true, message: 'Please enter test number' }]}
              style={{ marginBottom: '24px' }}
            >
              <Input 
                value={testNo} 
                onChange={(e) => setTestNo(e.target.value)} 
                placeholder="Enter Test Number"
              />
            </Form.Item>
            
            <Title level={4}>I. Calibration of Bubble accuracy (Sensitivity): <span style={{ fontSize: '14px' }}>(All values are in mm/m)</span></Title>
            <Table
              columns={bubbleColumns}
              dataSource={bubbleData}
              pagination={false}
              bordered
            />
            <Button
              type="dashed"
              onClick={handleAddBubbleRow}
              icon={<PlusOutlined />}
              style={{ marginTop: '16px' }}
            >
              Add Row
            </Button>

            <Title level={4} style={{ marginTop: '24px' }}>II. Calibration of Bubble Consistency (Repeatability): <span style={{ fontSize: '14px' }}>(All values are in mm/m)</span></Title>
            <Table
              columns={[
                {
                  title: 'Parameter',
                  dataIndex: 'parameter',
                  width: 200,
                  render: () => 'Consistency (Repeatability)',
                },
                {
                  title: 'Calibrated values',
                  dataIndex: 'calibrated_values',
                  width: 150,
                  render: () => (
                    <Input
                      value={consistencyValue}
                      onChange={(e) => setConsistencyValue(e.target.value)}
                    />
                  ),
                },
              ]}
              dataSource={[{ key: '1' }]}
              pagination={false}
              bordered
            />

            <Title level={4} style={{ marginTop: '24px' }}>III. Calibration of geometrical parameter: <span style={{ fontSize: '14px' }}>(All values are in mm/m)</span></Title>
            <Table
              columns={geometricalColumns}
              dataSource={geometricalData}
              pagination={false}
              bordered
            />

            <Button
              type="primary"
              onClick={handleSubmit}
              style={{ marginTop: '24px', marginLeft: '10px' }}
            >
              Submit
            </Button>
          </Card>
        </Form>
      </Content>
    </Layout>
  );
};

export default SpiritLevelCalibration;