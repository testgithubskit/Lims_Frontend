import React, { useState } from 'react';
import { Table, Input, Button, Card, Typography, message, Layout, DatePicker, Row, Col } from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import cmtiLogo from '../../../../assets/cmti.webp';

const { Title, Text } = Typography;
const { Header, Content } = Layout;
const { TextArea } = Input;

const sinebar = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([{ key: '1', parameter: '', calibrated_value: '' }]);
  
  // Calibration Details state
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

  // Granite Column handlers
  const handleAddRow = () => {
    const newKey = Date.now().toString();
    setData(prev => [...prev, { key: newKey, parameter: '', calibrated_value: '' }]);
  };

  const handleDeleteRow = (key) => {
    setData(prev => prev.filter(item => item.key !== key));
  };

  const handleSubmit = async () => {
    try {
      // Combine both form data
      const combinedFormData = {
        certificate_id: 17, // replace with dynamic if needed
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
        granite_column: data
          .filter(item => item.parameter && item.calibrated_value)
          .map(item => ({
            parameter: item.parameter,
            calibrated_value: item.calibrated_value
          }))
      };

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/testing/granite-column`,
        combinedFormData
      );

      if (response.status === 201) {
        message.success('Data submitted successfully');
        navigate('dashboard/operator');
      }
    } catch (error) {
      message.error('Failed to submit data');
      console.error(error);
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
  const columns = [
    {
      title: 'Sl. No',
      key: 'slNo',
      align: 'center',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Parameters',
      dataIndex: 'parameter',
      width: 150,
      align: 'center',
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setData(prev => prev.map(item =>
              item.key === record.key ? { ...item, parameter: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Calibrated Values (µm)',
      dataIndex: 'calibrated_value',
      width: 150,
      align: 'center',
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setData(prev => prev.map(item =>
              item.key === record.key ? { ...item, calibrated_value: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      align: 'center',
      render: (_, record) => (
        <Button
          type="text"
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteRow(record.key)}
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
          <img src={cmtiLogo} alt="CMTI Logo" style={{ height: '40px' }} />
        </div>
        <Title level={4} style={{ margin: 0 }}>SineBar Calibration</Title>
      </Header>

      <Content style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
        {/* Calibration Details Section */}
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
       
        {/* Granite Column Section */}
        <Card style={{ width: '100%' }}>
          <Title level={3}>Mechanical Calibration:</Title>
          <Title level={4}>
            I. Calibration of SineBar
            <span style={{ fontSize: '14px' }}> (All values are in µm)</span>
          </Title>

          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            bordered
          />

          <Button
            type="dashed"
            icon={<PlusOutlined />}
            onClick={handleAddRow}
            style={{ marginTop: '16px' }}
          >
            Add Row
          </Button>

          <Button
            type="primary"
            onClick={handleSubmit}
            style={{ marginTop: '24px', marginLeft: '10px' }}
          >
            Submit
          </Button>
        </Card>
      </Content>
    </Layout>
  );
};

export default sinebar;