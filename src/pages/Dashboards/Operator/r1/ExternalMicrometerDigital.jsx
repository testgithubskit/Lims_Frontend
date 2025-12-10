import React, { useState } from 'react';
import { Table, Input, Button, Card, Typography, message, Layout, Form, DatePicker, Row, Col } from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import cmtiLogo from '../../../../assets/cmti.webp';

const { Title, Text } = Typography;
const { Header, Content } = Layout;
const { TextArea } = Input;

const ExternalMicrometerDigital = () => {
  const navigate = useNavigate();
  const [thimbleData, setThimbleData] = useState([{ key: '1' }]);
  const [anvilsData, setAnvilsData] = useState([{ key: '1' }]);
  const [gaugeRodsData, setGaugeRodsData] = useState([{ key: '1' }]);
  const [allowableValues, setAllowableValues] = useState({
    permissible_total_error_150_200: '',
    permissible_total_error_200_250: '',
    permissible_total_error_250_300: '',
    permissible_measuring_faces_150_200: '',
    permissible_measuring_faces_200_250: '',
    permissible_measuring_faces_250_300: '',
    flatness_of_measuring_faces: ''
  });
  const [testNo, setTestNo] = useState('');
  const [form] = Form.useForm();

// CalibrationDetails Component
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
   const handleAddRow = (setData) => {
    const newKey = Date.now().toString();
    setData(prev => [...prev, { key: newKey }]);
  };

  const handleDeleteRow = (key, setData) => {
    setData(prev => prev.filter(item => item.key !== key));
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
        certificate_id: 16,
        test_number: parseInt(testNo),
        micrometer_digital_thimble_calibrations: thimbleData.map(item => ({
          micrometer_reading: item.micrometer_reading || '',
          slip_gauge_size: item.slip_gauge_size || '',
          error: item.error || ''
        })).filter(item => item.micrometer_reading && item.slip_gauge_size && item.error),
        digital_interchangeable_anvils_calibrations: anvilsData.map(item => ({
          range_of_micrometer: item.range_of_micrometer || '',
          anvil_error: item.anvil_error || ''
        })).filter(item => item.range_of_micrometer && item.anvil_error),
        digital_setting_gauge_rods_calibrations: gaugeRodsData.map(item => ({
          nominal_values: item.nominal_values || '',
          calibrated_values: item.calibrated_values || ''
        })).filter(item => item.nominal_values && item.calibrated_values),
        digital_allowable_values_calibrations: [{
          permissible_total_error_over_a_range_of_150_to_200mm: allowableValues.permissible_total_error_150_200,
          permissible_total_error_over_a_range_of_200_to_250mm: allowableValues.permissible_total_error_200_250,
          permissible_total_error_over_a_range_of_250_to_300mm: allowableValues.permissible_total_error_250_300,
          parallelity_of_measuring_faces_over_range_of_150_to_200mm: allowableValues.permissible_measuring_faces_150_200,
          parallelity_of_measuring_faces_over_range_of_200_to_250mm: allowableValues.permissible_measuring_faces_200_250,
          parallelity_of_measuring_faces_over_range_of_250_to_300mm: allowableValues.permissible_measuring_faces_250_300,
          flatness_of_measuring_faces: allowableValues.flatness_of_measuring_faces
        }]
      };

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/testing/external-micrometer-digital`,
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

  
  
  const thimbleColumns = [
    {
      title: 'Sl.No',
      key: 'slNo',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Slip Gauge Size',
      dataIndex: 'slip_gauge_size',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setThimbleData(prev => prev.map(item => 
              item.key === record.key ? { ...item, slip_gauge_size: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Micrometer Reading',
      dataIndex: 'micrometer_reading',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setThimbleData(prev => prev.map(item => 
              item.key === record.key ? { ...item, micrometer_reading: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Error',
      dataIndex: 'error',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setThimbleData(prev => prev.map(item => 
              item.key === record.key ? { ...item, error: e.target.value } : item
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
          onClick={() => handleDeleteRow(record.key, setThimbleData)}
        />
      ),
    },
  ];

  const anvilsColumns = [
    {
      title: 'Sl.No',
      key: 'slNo',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Range of Micrometer',
      dataIndex: 'range_of_micrometer',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setAnvilsData(prev => prev.map(item => 
              item.key === record.key ? { ...item, range_of_micrometer: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Anvil Error',
      dataIndex: 'anvil_error',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setAnvilsData(prev => prev.map(item => 
              item.key === record.key ? { ...item, anvil_error: e.target.value } : item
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
          onClick={() => handleDeleteRow(record.key, setAnvilsData)}
        />
      ),
    },
  ];

  const gaugeRodsColumns = [
    {
      title: 'Sl.No',
      key: 'slNo',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Nominal Values',
      dataIndex: 'nominal_values',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setGaugeRodsData(prev => prev.map(item => 
              item.key === record.key ? { ...item, nominal_values: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Calibrated Values',
      dataIndex: 'calibrated_values',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setGaugeRodsData(prev => prev.map(item => 
              item.key === record.key ? { ...item, calibrated_values: e.target.value } : item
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
          onClick={() => handleDeleteRow(record.key, setGaugeRodsData)}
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
        <Title level={4} style={{ margin: 0 }}>External Micrometer Digital Calibration</Title>
      </Header>
      
      <Content style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
        {/* CalibrationDetails Component Placed Here */}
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
        
        <Card>
          <Title level={3}>Mechanical Calibration</Title>
          
          <Title level={4}>I. Calibration of Micrometer Thimble: <span style={{ fontSize: '14px' }}>(All values are in mm)</span></Title>
          <Table
            columns={thimbleColumns}
            dataSource={thimbleData}
            pagination={false}
            bordered
          />
          <Button
            type="dashed"
            onClick={() => handleAddRow(setThimbleData)}
            icon={<PlusOutlined />}
            style={{ marginTop: '16px' }}
          >
            Add Row
          </Button>

          <Title level={4} style={{ marginTop: '24px' }}>II. Calibration of Inter-changable anvils</Title>
          <Table
            columns={anvilsColumns}
            dataSource={anvilsData}
            pagination={false}
            bordered
          />
          <Button
            type="dashed"
            onClick={() => handleAddRow(setAnvilsData)}
            icon={<PlusOutlined />}
            style={{ marginTop: '16px' }}
          >
            Add Row
          </Button>

          <Title level={4} style={{ marginTop: '24px' }}>III. Calibration of Setting gauge rods: <span style={{ fontSize: '14px' }}>(All values are in mm)</span></Title>
          <Table
            columns={gaugeRodsColumns}
            dataSource={gaugeRodsData}
            pagination={false}
            bordered
          />
          <Button
            type="dashed"
            onClick={() => handleAddRow(setGaugeRodsData)}
            icon={<PlusOutlined />}
            style={{ marginTop: '16px' }}
          >
            Add Row
          </Button>

          <Title level={4} style={{ marginTop: '24px' }}>Allowable Values for 0.01 mm L.C. Micrometer as per IS: 2967 – 1983</Title>
          <Table
            columns={[
              {
                title: 'Parameters',
                dataIndex: 'parameter',
                width: 300,
                render: (_, record) => record.parameter,
              },
              {
                title: 'Permissible Error',
                dataIndex: 'value',
                width: 150,
                render: (text, record) => (
                  <Input
                    value={allowableValues[record.key] || ''}
                    onChange={(e) => {
                      setAllowableValues(prev => ({
                        ...prev,
                        [record.key]: e.target.value
                      }));
                    }}
                  />
                ),
              },
            ]}
            dataSource={[
              { key: 'permissible_total_error_150_200', parameter: 'Permissible total error Over a range of 150-200 mm.' },
              { key: 'permissible_total_error_200_250', parameter: 'Permissible total error Over a range of 200-250 mm.' },
              { key: 'permissible_total_error_250_300', parameter: 'Permissible total error Over a range of 250-300 mm.' },
              { key: 'permissible_measuring_faces_150_200', parameter: 'Permissible measuring faces Over a range of 150-200 mm.' },
              { key: 'permissible_measuring_faces_200_250', parameter: 'Permissible measuring faces Over a range of 200-250 mm.' },
              { key: 'permissible_measuring_faces_250_300', parameter: 'Permissible measuring faces Over a range of 250-300 mm.' },
              { key: 'flatness_of_measuring_faces', parameter: 'Flatness of measuring faces' },
            ]}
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
      </Content>
    </Layout>
  );
};

export default ExternalMicrometerDigital;