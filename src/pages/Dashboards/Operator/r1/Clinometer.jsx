import React, { useState } from 'react';
import { Table, Input, Button, Card, Typography, message, Layout, Row, Col } from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title } = Typography;
const { Header, Content } = Layout;
const { TextArea } = Input;

const Clinometer = ({ selectedPO, onBack }) => {
  const [bubbleData, setBubbleData] = useState([{ key: '1' }]);
  const [drumScaleData, setDrumScaleData] = useState([{ key: '1' }]);
  const [mainScaleData, setMainScaleData] = useState([{ key: '1' }]);
  const [submitting, setSubmitting] = useState(false);

  // Get operator from localStorage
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
    setFormData(prev => ({ ...prev, [name]: value }));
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

  const handleAdd = (setData) => {
    const newKey = Date.now().toString();
    setData(prev => [...prev, { key: newKey }]);
  };

  const handleDelete = (key, setData) => {
    setData(prev => {
      if (prev.length === 1) {
        message.warning('Cannot delete the last row');
        return prev;
      }
      return prev.filter(item => item.key !== key);
    });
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

      // Filter valid Bubble calibrations
      const validBubble = bubbleData.filter(
        item => item.leftside_scale_reading && item.leftside_calibrated_values &&
                item.rightside_scale_reading && item.rightside_calibrated_values
      );

      // Filter valid Drum Scale calibrations
      const validDrumScale = drumScaleData.filter(
        item => item.scale_reading && item.calibrated_values
      );

      // Filter valid Main Scale calibrations
      const validMainScale = mainScaleData.filter(
        item => item.scale_reading && item.clockwise_calibrated_values && item.counter_clockwise_calibrated_values
      );

      if (validBubble.length === 0 && validDrumScale.length === 0 && validMainScale.length === 0) {
        message.error('Please add at least one complete calibration entry');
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
        bubble_calibrations: validBubble.map(item => ({
          leftside_scale_reading: item.leftside_scale_reading,
          leftside_calibrated_values: item.leftside_calibrated_values,
          rightside_scale_reading: item.rightside_scale_reading,
          rightside_calibrated_values: item.rightside_calibrated_values
        })),
        drum_scale_calibrations: validDrumScale.map(item => ({
          scale_reading: item.scale_reading,
          calibrated_values: item.calibrated_values
        })),
        main_scale_calibrations: validMainScale.map(item => ({
          scale_reading: item.scale_reading,
          clockwise_calibrated_values: item.clockwise_calibrated_values,
          counter_clockwise_calibrated_values: item.counter_clockwise_calibrated_values
        }))
      };

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

      console.log('Submitting clinometer calibration data for PO ID:', selectedPO.id);
      console.log('Operator:', operatorName);

      // Submit to backend
      const response = await axios.post(
        `${API_URL}/api/clinometer/calibrations?po_id=${selectedPO.id}&operator_id=${encodeURIComponent(operatorEmployeeId)}&operator_name=${encodeURIComponent(operatorName)}`,
        submissionData
      );

      if (response.status === 200) {
        message.success('Clinometer calibration data submitted successfully!');

        // Update PO status
        try {
          await axios.put(
            `${API_URL}/api/purchase-orders/${selectedPO.id}/status?status=Completed`
          );
          console.log('PO status update triggered');
        } catch (statusError) {
          console.error('Failed to update PO status:', statusError);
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
        setBubbleData([{ key: '1' }]);
        setDrumScaleData([{ key: '1' }]);
        setMainScaleData([{ key: '1' }]);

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

  const bubbleColumns = [
    {
      title: 'Sl.No',
      key: 'slNo',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Left Side',
      children: [
        {
          title: 'Scale Reading',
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
          title: 'Calibrated Values',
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
      ],
    },
    {
      title: 'Right Side',
      children: [
        {
          title: 'Scale Reading',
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
          title: 'Calibrated Values',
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
      ],
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record.key, setBubbleData)}
        />
      ),
    },
  ];

  const drumScaleColumns = [
    {
      title: 'Sl.No',
      key: 'slNo',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Scale Reading',
      dataIndex: 'scale_reading',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setDrumScaleData(prev => prev.map(item =>
              item.key === record.key ? { ...item, scale_reading: e.target.value } : item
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
            setDrumScaleData(prev => prev.map(item =>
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
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record.key, setDrumScaleData)}
        />
      ),
    },
  ];

  const mainScaleColumns = [
    {
      title: 'Sl.No',
      key: 'slNo',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Scale Reading',
      dataIndex: 'scale_reading',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setMainScaleData(prev => prev.map(item =>
              item.key === record.key ? { ...item, scale_reading: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Clockwise Direction',
      dataIndex: 'clockwise_calibrated_values',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setMainScaleData(prev => prev.map(item =>
              item.key === record.key ? { ...item, clockwise_calibrated_values: e.target.value } : item
            ));
          }}
        />
      ),
    },
    {
      title: 'Counter Clockwise Direction',
      dataIndex: 'counter_clockwise_calibrated_values',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setMainScaleData(prev => prev.map(item =>
              item.key === record.key ? { ...item, counter_clockwise_calibrated_values: e.target.value } : item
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
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record.key, setMainScaleData)}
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
            onClick={onBack}
            type="text"
          />
        </div>
        <Title level={4} style={{ margin: 0 }}>Clinometer Calibration</Title>
        {selectedPO && (
          <div style={{ fontSize: '14px', color: '#666' }}>
            PO: <span style={{ color: '#1890ff', fontWeight: 600 }}>{selectedPO.po_number}</span>
          </div>
        )}
      </Header>

      <Content style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
        {/* Basic Information Card */}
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
              <Input
                name="reportIssuedDate"
                value={formData.reportIssuedDate}
                onChange={handleChange}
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

        {/* Equipment Details Section */}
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

        {/* Mechanical Calibration Section */}
        <Card>
          <Title level={3}>Mechanical Calibration</Title>

          <Title level={4}>I. Calibration of Bubble Accuracy (Sensitivity) <span style={{ fontSize: '14px' }}>(all values are in mm/m)</span></Title>
          <Table
            columns={bubbleColumns}
            dataSource={bubbleData}
            pagination={false}
            bordered
          />
          <Button
            type="dashed"
            onClick={() => handleAdd(setBubbleData)}
            icon={<PlusOutlined />}
            style={{ marginTop: '16px' }}
          >
            Add Row
          </Button>

          <Title level={4} style={{ marginTop: '24px' }}>II. Calibration of Drum Scale Accuracy</Title>
          <Table
            columns={drumScaleColumns}
            dataSource={drumScaleData}
            pagination={false}
            bordered
          />
          <Button
            type="dashed"
            onClick={() => handleAdd(setDrumScaleData)}
            icon={<PlusOutlined />}
            style={{ marginTop: '16px' }}
          >
            Add Row
          </Button>

          <Title level={4} style={{ marginTop: '24px' }}>III. Calibration of Main Scale Accuracy</Title>
          <Table
            columns={mainScaleColumns}
            dataSource={mainScaleData}
            pagination={false}
            bordered
          />
          <Button
            type="dashed"
            onClick={() => handleAdd(setMainScaleData)}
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
            style={{ marginTop: '24px', marginLeft: '10px' }}
          >
            {submitting ? 'Submitting...' : 'Submit'}
          </Button>
        </Card>
      </Content>
    </Layout>
  );
};

export default Clinometer;
