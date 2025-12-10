import React, { useState } from 'react';
import { Table, Input, Button, Card, Typography, message, Layout, Row, Col, DatePicker } from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';

const { Title } = Typography;
const { Header, Content } = Layout;
const { TextArea } = Input;

const AutocollimatorDigital = ({ selectedPO, onBack }) => {
  const [xAxisData, setXAxisData] = useState([{ key: '1' }]);
  const [yAxisData, setYAxisData] = useState([{ key: '1' }]);
  const [submitting, setSubmitting] = useState(false);
  
  // Get operator from localStorage / selected PO
  const user = JSON.parse(localStorage.getItem("user") || '{}');
  const operatorName = user.name || 'Operator';
  const operatorEmployeeId = user.employee_id || '';
  
  const [formData, setFormData] = useState({
    ulrNumber: "",
    certificateNumber: "",
    reportIssuedDate: "",
    customerDetails: "",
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

  const [equipmentDetails, setEquipmentDetails] = useState([
    { key: 1, equipmentDetail: "" }
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDateChange = (date, dateString, fieldName) => {
    setFormData({ ...formData, [fieldName]: dateString });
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

  const handleXAxisAdd = () => {
    const newKey = Date.now().toString();
    setXAxisData([...xAxisData, { key: newKey }]);
  };

  const handleYAxisAdd = () => {
    const newKey = Date.now().toString();
    setYAxisData([...yAxisData, { key: newKey }]);
  };

  const handleXAxisDelete = (key) => {
    if (xAxisData.length === 1) {
      message.warning('Cannot delete the last row');
      return;
    }
    setXAxisData(xAxisData.filter(item => item.key !== key));
  };

  const handleYAxisDelete = (key) => {
    if (yAxisData.length === 1) {
      message.warning('Cannot delete the last row');
      return;
    }
    setYAxisData(yAxisData.filter(item => item.key !== key));
  };

  const handleSubmit = async () => {
    try {
      // Check if PO is selected
      if (!selectedPO || !selectedPO.id) {
        message.error('No Purchase Order selected. Please go back and select a PO.');
        return;
      }

      if (!operatorEmployeeId) {
        message.error('Operator information missing. Please re-login.');
        return;
      }

      // Validate basic required fields
      const requiredFields = {
        ulrNumber: 'ULR Number',
        certificateNumber: 'Certificate Number',
        reportIssuedDate: 'Report Issued Date',
        itemDescription: 'Item Description',
        identificationNumber: 'Identification Number',
        serialNumber: 'Serial Number',
        dcNumber: 'DC Number',
        dcNumberDated: 'DC Number Dated',
        poNumber: 'PO Number',
        poNumberDated: 'PO Number Dated',
        calibrationDate: 'Calibration Date',
        calibrationPlace: 'Calibration Place',
        referenceDocumentIS: 'Reference Document IS',
        referenceDocumentWP: 'Reference Document WP',
        temperature: 'Temperature',
        uncertainty: 'Uncertainty'
      };

      for (const [field, label] of Object.entries(requiredFields)) {
        if (!formData[field] || formData[field].trim() === '') {
          message.error(`${label} is required`);
          return;
        }
      }

      // Filter valid equipment details
      const validEquipment = equipmentDetails
        .map(item => item.equipmentDetail)
        .filter(detail => detail && detail.trim() !== '');
      
      if (validEquipment.length === 0) {
        message.error('Please add at least one equipment detail');
        return;
      }

      // Filter valid X-Axis calibrations
      const validXAxis = xAxisData.filter(
        item => item.nominal_angle && item.positive_direction && item.negative_direction
      );
      
      if (validXAxis.length === 0) {
        message.error('Please add at least one complete X-Axis calibration entry');
        return;
      }

      // Filter valid Y-Axis calibrations
      const validYAxis = yAxisData.filter(
        item => item.nominal_angle && item.positive_direction && item.negative_direction
      );
      
      if (validYAxis.length === 0) {
        message.error('Please add at least one complete Y-Axis calibration entry');
        return;
      }

      setSubmitting(true);

      // Prepare submission data
      const submissionData = {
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
          equipment_details: validEquipment
        },
        x_axis_calibrations: validXAxis.map(item => ({
          nominal_angle: item.nominal_angle,
          positive_direction: item.positive_direction,
          negative_direction: item.negative_direction
        })),
        y_axis_calibrations: validYAxis.map(item => ({
          nominal_angle: item.nominal_angle,
          positive_direction: item.positive_direction,
          negative_direction: item.negative_direction
        }))
      };

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      
      console.log('Submitting calibration data for PO ID:', selectedPO.id);
      console.log('Operator:', operatorName);
      
      // Submit to backend
      const response = await axios.post(
        `${API_URL}/api/autocollimator/calibrations?po_id=${selectedPO.id}&operator_id=${encodeURIComponent(operatorEmployeeId)}&operator_name=${encodeURIComponent(operatorName)}`,
        submissionData
      );

      if (response.status === 200) {
        message.success('Calibration data submitted successfully!');
        
        // Update PO status to Completed
        try {
          await axios.put(
            `${API_URL}/api/purchase-orders/${selectedPO.id}/status?status=Completed`
          );
          console.log('PO status updated to Completed');
        } catch (statusError) {
          console.error('Failed to update PO status:', statusError);
          // Don't block the flow if status update fails
        }
        
        // Reset form
        setFormData({
          ulrNumber: "",
          certificateNumber: "",
          reportIssuedDate: "",
          customerDetails: "",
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
        setEquipmentDetails([{ key: 1, equipmentDetail: "" }]);
        setXAxisData([{ key: '1' }]);
        setYAxisData([{ key: '1' }]);
        
        // Navigate back after successful submission
        setTimeout(() => {
          onBack();
        }, 1500);
      }
    } catch (error) {
      console.error('Submission error:', error);
      if (error.response) {
        const errorMsg = error.response.data?.detail || 'Failed to submit data';
        message.error(`Error: ${errorMsg}`);
      } else if (error.request) {
        message.error('Network error. Please check if the server is running.');
      } else {
        message.error('Failed to submit data. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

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
      width: 80,
      render: (_, record, index) => index + 1,
    },
    {
      title: 'Nominal Angle',
      dataIndex: 'nominal_angle',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            const newData = record.type === 'x' ? 
              xAxisData.map(item => item.key === record.key ? { ...item, nominal_angle: e.target.value } : item) :
              yAxisData.map(item => item.key === record.key ? { ...item, nominal_angle: e.target.value } : item);
            record.type === 'x' ? setXAxisData(newData) : setYAxisData(newData);
          }}
        />
      ),
    },
    {
      title: '+ ve Direction',
      dataIndex: 'positive_direction',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            const newData = record.type === 'x' ? 
              xAxisData.map(item => item.key === record.key ? { ...item, positive_direction: e.target.value } : item) :
              yAxisData.map(item => item.key === record.key ? { ...item, positive_direction: e.target.value } : item);
            record.type === 'x' ? setXAxisData(newData) : setYAxisData(newData);
          }}
        />
      ),
    },
    {
      title: '- ve Direction',
      dataIndex: 'negative_direction',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            const newData = record.type === 'x' ? 
              xAxisData.map(item => item.key === record.key ? { ...item, negative_direction: e.target.value } : item) :
              yAxisData.map(item => item.key === record.key ? { ...item, negative_direction: e.target.value } : item);
            record.type === 'x' ? setXAxisData(newData) : setYAxisData(newData);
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
          danger
          icon={<DeleteOutlined />}
          onClick={() => record.type === 'x' ? handleXAxisDelete(record.key) : handleYAxisDelete(record.key)}
        />
      ),
    },
  ];

  return (
    <Layout>
      <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={onBack} type="text" />
          <Title level={4} style={{ margin: 0 }}>Autocollimator Digital Calibration</Title>
        </div>
        {selectedPO && (
          <div style={{ fontSize: '14px', color: '#666' }}>
            PO: <span style={{ color: '#1890ff', fontWeight: 600 }}>{selectedPO.po_number}</span>
          </div>
        )}
      </Header>
      
      <Content style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
        <Card 
          title={<Title level={4}>Basic Information</Title>}
          style={{ width: "100%", padding: "20px", margin: "0 auto", marginBottom: "24px" }}
        >
          <Row gutter={[16, 16]}>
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
              <DatePicker
                value={formData.reportIssuedDate ? dayjs(formData.reportIssuedDate) : null}
                onChange={(date, dateString) => handleDateChange(date, dateString, 'reportIssuedDate')}
                style={{ width: '100%' }}
                format="YYYY-MM-DD"
              />
            </Col>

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
              <DatePicker
                value={formData.dcNumberDated ? dayjs(formData.dcNumberDated) : null}
                onChange={(date, dateString) => handleDateChange(date, dateString, 'dcNumberDated')}
                style={{ width: '100%' }}
                format="YYYY-MM-DD"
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

            <Col span={8}>
              <Title level={5}>
                <span style={{ color: "red" }}>*</span> PO Number Dated
              </Title>
              <DatePicker
                value={formData.poNumberDated ? dayjs(formData.poNumberDated) : null}
                onChange={(date, dateString) => handleDateChange(date, dateString, 'poNumberDated')}
                style={{ width: '100%' }}
                format="YYYY-MM-DD"
              />
            </Col>
            <Col span={8}>
              <Title level={5}>
                <span style={{ color: "red" }}>*</span> Date of Calibration
              </Title>
              <DatePicker
                value={formData.calibrationDate ? dayjs(formData.calibrationDate) : null}
                onChange={(date, dateString) => handleDateChange(date, dateString, 'calibrationDate')}
                style={{ width: '100%' }}
                format="YYYY-MM-DD"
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
          
          <Title level={4}>I. Calibration of X-Axis <span style={{ fontSize: '14px' }}>(All Values are in arc sec)</span></Title>
          <Table
            columns={columns}
            dataSource={xAxisData.map(item => ({ ...item, type: 'x' }))}
            pagination={false}
            bordered
          />
          <Button
            type="dashed"
            onClick={handleXAxisAdd}
            icon={<PlusOutlined />}
            style={{ marginTop: '16px' }}
          >
            Add Row
          </Button>

          <Title level={4} style={{ marginTop: '24px' }}>II. Calibration of Y-Axis <span style={{ fontSize: '14px' }}>(All Values are in arc sec)</span></Title>
          <Table
            columns={columns}
            dataSource={yAxisData.map(item => ({ ...item, type: 'y' }))}
            pagination={false}
            bordered
          />
          <Button
            type="dashed"
            onClick={handleYAxisAdd}
            icon={<PlusOutlined />}
            style={{ marginTop: '16px' }}
          >
            Add Row
          </Button>

          <Button
            type="primary"
            onClick={handleSubmit}
            loading={submitting}
            disabled={submitting}
            style={{ marginTop: '24px', marginLeft: "10px" }}
          >
            {submitting ? 'Submitting...' : 'Submit'}
          </Button>
        </Card>
      </Content>
    </Layout>
  );
};

export default AutocollimatorDigital;