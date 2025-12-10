import React, { useState } from 'react';
import { Table, Input, Button, Card, Typography, message, Layout, Row, Col, DatePicker, Form } from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import cmtiLogo from '../../../../assets/cmti.webp';


const { Title, Text } = Typography;
const { Header, Content } = Layout;
const { TextArea } = Input;

const LaserMicrometer = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([{ key: '1', actual_size: '', first_set: '', second_set: '', third_set: '' }]);
  const [form] = Form.useForm();
  
  // Calibration details state
  const [formData, setFormData] = useState({
    ulrNumber: "",
    certificateNumber: "",
    reportIssuedDate: "",
    customerDetails: "", // Combined name and address
    itemDescription: "",
    identificationNumber: "",
    serialNumber: "",
    dcNumber: "",
    dcNumberDated: "",
    poNumber: "",
    poNumberDated: "",
    calibrationDate: "",
    calibrationPlace: "",
    referenceDocumentIS: "",
    referenceDocumentWP: "",
    temperature: "",
    uncertainty: "",
  });

  // Equipment details state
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

  // Equipment columns definition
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
  
  const handleAdd = () => {
    const newKey = Date.now().toString();
    setData([...data, { key: newKey, actual_size: '', first_set: '', second_set: '', third_set: '' }]);
  };

  const handleDelete = (key) => {
    setData(data.filter(item => item.key !== key));
  };

  const calculateAverage = (record) => {
    // Only calculate if all three values are present and are valid numbers
    if (
      record.first_set && 
      record.second_set && 
      record.third_set && 
      !isNaN(parseFloat(record.first_set)) && 
      !isNaN(parseFloat(record.second_set)) && 
      !isNaN(parseFloat(record.third_set))
    ) {
      const avg = (parseFloat(record.first_set) + parseFloat(record.second_set) + parseFloat(record.third_set)) / 3;
      return avg.toFixed(3);
    }
    return '';
  };
  
  const calculateError = (record) => {
    if (record.actual_size && !isNaN(parseFloat(record.actual_size))) {
      const avg = calculateAverage(record);
      if (avg) {
        const error = parseFloat(avg) - parseFloat(record.actual_size);
        return error.toFixed(3);
      }
    }
    return '0.000';
  };

  const handleSubmit = async (event) => {
    if (event) event.preventDefault();
    
    try {
      // Extract measurements data with calculated averages and errors
      const measurements = data.map(item => {
        const average = calculateAverage(item);
        const averageError = calculateError(item);
        
        return {
          actual_size: item.actual_size || '',
          first_set: item.first_set || '',
          second_set: item.second_set || '',
          third_set: item.third_set || '',
          average: average || '0.000',
          average_error: averageError || '0.000'
        };
      });
      
      // Create the request payload with updated structure
      const requestData = {
        certificate_id: 1,
        test_number: formData.certificateNumber || '',
        
        first_sheet: {
          ulr_no: formData.ulrNumber || '',
          report_issued_date: formData.reportIssuedDate || '',
          customer_name_and_address: formData.customerDetails || '',
          item_description: formData.itemDescription || '',
          identification_no: formData.identificationNumber || '',
          Sl_no: formData.serialNumber || '',
          DC_no: formData.dcNumber || '',
          DC_no_dated: formData.dcNumberDated || '',
          PO_no: formData.poNumber || '',
          PO_no_dated: formData.poNumberDated || '',
          date_of_calibration: formData.calibrationDate || '',
          place_of_calibration: formData.calibrationPlace || '',
          reference_document_based_on_IS: formData.referenceDocumentIS || '',
          reference_document_based_on_IS_and_WP_no: formData.referenceDocumentWP || '',
          temperature_during_calibration: formData.temperature || '',
          uncertainty_of_measurement: formData.uncertainty || '',
          test_number: formData.certificateNumber || ''
        },
        first_sheet_equipments: equipmentDetails.map(equipment => ({
          equipment_details: equipment.equipmentDetail || ''
        })),
        values: measurements.map(measurement => ({
          actual_size: String(measurement.actual_size || ''),
          first_set: String(measurement.first_set || ''),
          second_set: String(measurement.second_set || ''),
          third_set: String(measurement.third_set || ''),
          average: String(measurement.average || '0.000'),
          average_error: String(measurement.average_error || '0.000')
        }))
      };
      
      console.log('Submitting Data:', requestData);
      
      // Make the API request
      const response = await fetch('http://172.18.100.90:8000/testing/laser_micrometer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Server error: ${response.status}, ${JSON.stringify(errorData)}`);
      }

      const responseData = await response.json();
      console.log('Submission successful:', responseData);
      message.success('Calibration data submitted successfully');
      navigate('dashboard/operator');
      
    } catch (error) {
      console.error('Submission Error:', error);
      message.error(`Submission failed: ${error.message}`);
    }
  };

  const columns = [
    {
      title: 'Sl.No',
      key: 'slNo',
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Actual size of Setting plug gauges',
      dataIndex: 'actual_size',
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            const numValue = e.target.value.replace(/[^0-9.]/g, '');
            setData(prev => prev.map(item =>
              item.key === record.key ? { ...item, actual_size: numValue } : item
            ));
          }}
          placeholder="Enter numeric value"
        />
      ),
    },
    {
      title: '1st Set',
      dataIndex: 'first_set',
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            const numValue = e.target.value.replace(/[^0-9.]/g, '');
            setData(prev => prev.map(item =>
              item.key === record.key ? { ...item, first_set: numValue } : item
            ));
          }}
          placeholder="Enter numeric value"
        />
      ),
    },
    {
      title: '2nd Set',
      dataIndex: 'second_set',
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            const numValue = e.target.value.replace(/[^0-9.]/g, '');
            setData(prev => prev.map(item =>
              item.key === record.key ? { ...item, second_set: numValue } : item
            ));
          }}
          placeholder="Enter numeric value"
        />
      ),
    },
    {
      title: '3rd Set',
      dataIndex: 'third_set',
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            const numValue = e.target.value.replace(/[^0-9.]/g, '');
            setData(prev => prev.map(item =>
              item.key === record.key ? { ...item, third_set: numValue } : item
            ));
          }}
          placeholder="Enter numeric value"
        />
      ),
    },
    {
      title: 'Average',
      key: 'average',
      render: (_, record) => calculateAverage(record),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type="text"
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record.key)}
          disabled={data.length <= 1}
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
        <Title level={4} style={{ margin: 0 }}>Laser Micrometer Calibration</Title>
      </Header>
      
      <Content style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
        {/* Basic Information Card */}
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

        {/* Mechanical Calibration Card - Kept as is */}
        <Card style={{ marginTop: '24px' }}>
          <Title level={3}>Mechanical Calibration</Title>
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            bordered
          />
          <Button
            type="dashed"
            onClick={handleAdd}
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

export default LaserMicrometer;