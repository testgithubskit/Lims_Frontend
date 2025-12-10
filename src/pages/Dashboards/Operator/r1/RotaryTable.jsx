import React, { useState } from 'react';
import { Table, Input, Button, Card, Typography, message, Layout, Form, DatePicker, Row, Col } from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import cmtiLogo from '../../../../assets/cmti.webp';

const { Title, Text } = Typography;
const { Header, Content } = Layout;
const { TextArea } = Input;

const RotaryTable = () => {
  const navigate = useNavigate();
  const [calibrationData, setCalibrationData] = useState([{ key: '1' }]);
  const [testNo, setTestNo] = useState('');
  const [form] = Form.useForm();
  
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
  const handleAddRow = () => {
    const newKey = Date.now().toString();
    setCalibrationData([...calibrationData, { key: newKey }]);
  };

  const handleDeleteRow = (key) => {
    setCalibrationData(calibrationData.filter(item => item.key !== key));
  };

  const calculateAverage = (record) => {
    const { firstset_calibrated_cumulative_errors, secondset_calibrated_cumulative_errors, thirdset_calibrated_cumulative_errors } = record;
    if (firstset_calibrated_cumulative_errors && secondset_calibrated_cumulative_errors && thirdset_calibrated_cumulative_errors) {
      const avg = (parseFloat(firstset_calibrated_cumulative_errors) + parseFloat(secondset_calibrated_cumulative_errors) + parseFloat(thirdset_calibrated_cumulative_errors)) / 3;
      return avg.toFixed(3);
    }
    return '';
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
        certificate_id: 21,
        test_number: parseInt(testNo),
        mechanical_calibrations: calibrationData.map(item => ({
          nominal_positioning: parseInt(item.nominal_positioning) || '',
          pair_of_facesets_on_polygon_mirror: item.pair_of_facesets_on_polygon_mirror || '',
          firstset_calibrated_cumulative_errors: item.firstset_calibrated_cumulative_errors || '',
          secondset_calibrated_cumulative_errors: item.secondset_calibrated_cumulative_errors || '',
          thirdset_calibrated_cumulative_errors: item.thirdset_calibrated_cumulative_errors || '',
          average_cumulative_errors_wrt_mastervalues: calculateAverage(item)
        })).filter(item => item.nominal_positioning && item.pair_of_facesets_on_polygon_mirror && item.firstset_calibrated_cumulative_errors && item.secondset_calibrated_cumulative_errors && item.thirdset_calibrated_cumulative_errors)
      };

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/testing/rotary-calibration`,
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

  const columns = [
    {
      title: 'Sl.No',
      key: 'slNo',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Nominal Position of Rotary Table in Degree',
      dataIndex: 'nominal_positioning',
      width: 200,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setCalibrationData(prev => prev.map(item => 
              item.key === record.key ? { ...item, nominal_positioning: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Pair of Face sets on Polygon Mirror',
      dataIndex: 'pair_of_facesets_on_polygon_mirror',
      width: 200,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setCalibrationData(prev => prev.map(item => 
              item.key === record.key ? { ...item, pair_of_facesets_on_polygon_mirror: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Calibrated Cumulative Errors in arc seconds (Compensated) 1st Set',
      dataIndex: 'firstset_calibrated_cumulative_errors',
      width: 200,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setCalibrationData(prev => prev.map(item => 
              item.key === record.key ? { ...item, firstset_calibrated_cumulative_errors: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Calibrated Cumulative Errors in arc seconds (Compensated) 2nd Set',
      dataIndex: 'secondset_calibrated_cumulative_errors',
      width: 200,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setCalibrationData(prev => prev.map(item => 
              item.key === record.key ? { ...item, secondset_calibrated_cumulative_errors: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Calibrated Cumulative Errors in arc seconds (Compensated) 3rd Set',
      dataIndex: 'thirdset_calibrated_cumulative_errors',
      width: 200,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setCalibrationData(prev => prev.map(item => 
              item.key === record.key ? { ...item, thirdset_calibrated_cumulative_errors: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Avg. cumulative Errors w.r.t. Master values in arc seconds',
      key: 'average_cumulative_errors_wrt_mastervalues',
      width: 200,
      render: (_, record) => calculateAverage(record),
    },
    {
      title: 'Action',
      key: 'action',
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
          <img 
            src={cmtiLogo} 
            alt="CMTI Logo" 
            style={{ height: '40px', width: 'auto' }} 
          />
        </div>
        <Title level={4} style={{ margin: 0 }}>Rotary Table Calibration</Title>
      </Header>
      
      <Content style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
        {/* CalibrationDetails Component Integrated Here */}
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
        {/* RotaryTable Component */}
        <Card>
          <Title level={3}>Mechanical Calibration</Title>
          
          <Title level={4}>I. Calibration of Rotary Table:</Title>
          <Table
            columns={columns}
            dataSource={calibrationData}
            pagination={false}
            bordered
          />
          <Button
            type="dashed"
            onClick={handleAddRow}
            icon={<PlusOutlined />}
            style={{ marginTop: '16px' }}
          >
            Add Row
          </Button>

          <Button
            type="primary"
            onClick={handleSubmit}
            style={{ marginTop: '24px', marginLeft: "10px" }}
          >
            Submit
          </Button>
        </Card>
      </Content>
    </Layout>
  );
};

export default RotaryTable;