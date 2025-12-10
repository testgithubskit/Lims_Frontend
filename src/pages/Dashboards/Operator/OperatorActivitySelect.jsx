import React from 'react';
import { Card, Row, Col, Typography, Button, Tag, Empty } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';

// Import all images
import autocollimatorAnalogeImg from '../../../assets/Autocollimator_analogue.gif';
import autocollimatorDigitalImg from '../../../assets/Autocollimator_digital.jpg';
import clinometerImg from '../../../assets/Clinometer.jpg';
import depthMicroCheckerImg from '../../../assets/dpa.jpg';
import inclinometerAnalogeImg from '../../../assets/Inclinometer.avif';
import inclinometerDigitalImg from '../../../assets/Inclinometer_digital.jpg';
import laserMicrometerImg from '../../../assets/Laser_micrometer.jpg';
import lengthBarImg from '../../../assets/Length_bars.jpg';
import longSlipImg from '../../../assets/long_slip.jpg';
import spiritLevelImg from '../../../assets/Spirit_Level.jpg';
import externalMicrometerAnalogueImg from '../../../assets/Micrometer-Analog.jpg';
import externalMicrometerDigitalImg from '../../../assets/digital-external-micrometers.jpg';
import vernierDepthGaugeImg from '../../../assets/vda.jpg';
import electronicLevelImg from '../../../assets/Electronic_Level.jpg';
import frameLevelImg from '../../../assets/fl.jpg';
import indexingTableImg from '../../../assets/Indexing_table.jpeg';
import rotaryTableImg from '../../../assets/rt.jpg';
import vernierCaliperImg from '../../../assets/Vernier_Caliper.jpg';

// Import all form components from r1 folder
import AutocollimatorDigital from './r1/AutocollimatorDigital';
import Clinometer from './r1/Clinometer';
import DepthMicroChecker from './r1/DepthMicroChecker';
import ElectronicLevel from './r1/ElectronicLevel';
import ExternalMicrometerAnalogue from './r1/ExternalMicrometerAnalogue';
import ExternalMicrometerDigital from './r1/ExternalMicrometerDigital';
import FrameLevel from './r1/FrameLevel';
import InclinometerAnaloge from './r1/InclinometerAnaloge';
import InclinometerDigital from './r1/InclinometerDigital';
import IndexingTable from './r1/IndexingTable';
import LaserMicrometer from './r1/LaserMicrometer';
import LengthBar from './r1/LengthBar';
import LongSlip from './r1/LongSlip';
import RotaryTable from './r1/RotaryTable';
import SpiritLevel from './r1/SpiritLevel';
import VernierCaliper from './r1/VernierCaliper';
import VernierDepthGauge from './r1/VernierDepthGauge';

const { Title, Text } = Typography;
const { Meta } = Card;

// Map equipment names from database to activity components
const equipmentToComponentMap = {
  'autocollimator analoge': 'autocollimator-analoge',
  'autocollimator analogue': 'autocollimator-analoge',
  'autocollimator digital': 'AutocollimatorDigital',
  'clinometer': 'Clinometer',
  'depth micro checker': 'DepthMicroChecker',
  'depth micrometer': 'DepthMicroChecker',
  'inclinometer analoge': 'InclinometerAnaloge',
  'inclinometer analogue': 'InclinometerAnaloge',
  'inclinometer digital': 'InclinometerDigital',
  'laser micrometer': 'LaserMicrometer',
  'length bar': 'LengthBar',
  'long slip': 'LongSlip',
  'long slip 125 to 300': 'LongSlip',
  'spirit level': 'SpiritLevel',
  'external micrometer analogue': 'ExternalMicrometerAnalogue',
  'external micrometer analog': 'ExternalMicrometerAnalogue',
  'external micrometer digital': 'ExternalMicrometerDigital',
  'vernier depth gauge': 'VernierDepthGauge',
  'electronic level': 'ElectronicLevel',
  'frame level': 'FrameLevel',
  'indexing table': 'IndexingTable',
  'rotary table': 'RotaryTable',
  'vernier caliper': 'VernierCaliper'
};

const activities = [
  {
    title: 'Autocollimator Analoge',
    image: autocollimatorAnalogeImg,
    component: 'autocollimator-analoge'
  },
  {
    title: 'Autocollimator Digital',
    image: autocollimatorDigitalImg,
    component: 'AutocollimatorDigital'
  },
  {
    title: 'Clinometer',
    image: clinometerImg,
    component: 'Clinometer'
  },
  {
    title: 'Depth Micro Checker',
    image: depthMicroCheckerImg,
    component: 'DepthMicroChecker'
  },
  {
    title: 'Inclinometer Analoge',
    image: inclinometerAnalogeImg,
    component: 'InclinometerAnaloge'
  },
  {
    title: 'Inclinometer Digital',
    image: inclinometerDigitalImg,
    component: 'InclinometerDigital'
  },
  {
    title: 'Laser Micrometer',
    image: laserMicrometerImg,
    component: 'LaserMicrometer'
  },
  {
    title: 'Length Bar',
    image: lengthBarImg,
    component: 'LengthBar'
  },
  {
    title: 'Long Slip 125 to 300',
    image: longSlipImg,
    component: 'LongSlip'
  },
  {
    title: 'Spirit Level',
    image: spiritLevelImg,
    component: 'SpiritLevel'
  },
  {
    title: 'External Micrometer Analogue',
    image: externalMicrometerAnalogueImg,
    component: 'ExternalMicrometerAnalogue'
  },
  {
    title: 'External Micrometer Digital',
    image: externalMicrometerDigitalImg,
    component: 'ExternalMicrometerDigital'
  },
  {
    title: 'Vernier Depth Gauge',
    image: vernierDepthGaugeImg,
    component: 'VernierDepthGauge'
  },
  {
    title: 'Electronic Level',
    image: electronicLevelImg,
    component: 'ElectronicLevel'
  },
  {
    title: 'Frame Level',
    image: frameLevelImg,
    component: 'FrameLevel'
  },
  {
    title: 'Indexing Table',
    image: indexingTableImg,
    component: 'IndexingTable'
  },
  {
    title: 'Rotary Table',
    image: rotaryTableImg,
    component: 'RotaryTable'
  },
  {
    title: 'Vernier Caliper',
    image: vernierCaliperImg,
    component: 'VernierCaliper'
  }
];

// Component mapping
const componentMap = {
  'AutocollimatorDigital': AutocollimatorDigital,
  'Clinometer': Clinometer,
  'DepthMicroChecker': DepthMicroChecker,
  'ElectronicLevel': ElectronicLevel,
  'ExternalMicrometerAnalogue': ExternalMicrometerAnalogue,
  'ExternalMicrometerDigital': ExternalMicrometerDigital,
  'FrameLevel': FrameLevel,
  'InclinometerAnaloge': InclinometerAnaloge,
  'InclinometerDigital': InclinometerDigital,
  'IndexingTable': IndexingTable,
  'LaserMicrometer': LaserMicrometer,
  'LengthBar': LengthBar,
  'LongSlip': LongSlip,
  'RotaryTable': RotaryTable,
  'SpiritLevel': SpiritLevel,
  'VernierCaliper': VernierCaliper,
  'VernierDepthGauge': VernierDepthGauge
};

const OperatorActivitySelect = ({ selectedPO, onBack, onStatusRefresh }) => {
  const [selectedActivity, setSelectedActivity] = React.useState(null);
  
  // Get current operator from localStorage
  const user = JSON.parse(localStorage.getItem("user") || '{}');
  const currentOperatorId = user.employee_id || '';

  const handleActivityClick = (componentName) => {
    // Only allow selection if PO is selected
    if (!selectedPO) {
      return;
    }
    setSelectedActivity(componentName);
  };

  const handleBackToActivities = () => {
    setSelectedActivity(null);
  };

  // Filter activities based on equipment assigned to THIS operator
  const getAssignedActivities = () => {
    if (!selectedPO || !selectedPO.equipment_items || !currentOperatorId) {
      return [];
    }

    const assignedEquipment = [];
    
    selectedPO.equipment_items.forEach(item => {
      // Check if this equipment is assigned to current operator
      const assignedOps = item.assigned_operators || '';
      const operatorIds = assignedOps.split(',').map(id => id.trim());
      
      if (operatorIds.includes(currentOperatorId)) {
        // Find the matching activity for this equipment
        const equipmentNameLower = (item.equipment_name || '').toLowerCase();
        const componentName = equipmentToComponentMap[equipmentNameLower];
        
        if (componentName) {
          const activity = activities.find(a => a.component === componentName);
          if (activity) {
            assignedEquipment.push({
              ...activity,
              equipmentItem: item
            });
          }
        }
      }
    });

    return assignedEquipment;
  };

  // If an activity is selected, render its component
  if (selectedActivity) {
    const SelectedComponent = componentMap[selectedActivity];
    
    if (SelectedComponent) {
      return (
        <SelectedComponent 
          selectedPO={selectedPO} 
          onBack={handleBackToActivities}
          onStatusRefresh={onStatusRefresh}
        />
      );
    }
  }

  // Get equipment assigned to this operator (if PO is selected)
  const assignedActivities = selectedPO ? getAssignedActivities() : [];
  const displayActivities = selectedPO ? assignedActivities : activities;

  return (
    <div style={{ 
      padding: '24px',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box'
    }}>
      {selectedPO && (
        <>
          <div style={{ marginBottom: 24 }}>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={onBack}
              style={{ marginBottom: 16 }}
            >
              Back to PO List
            </Button>
            <Card style={{ 
              background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)', 
              border: 'none',
              borderRadius: 12
            }}>
              <div style={{ color: '#fff' }}>
                <Text strong style={{ fontSize: 18, color: '#fff' }}>
                  Working on PO: {selectedPO.po_number}
                </Text>
                <div style={{ marginTop: 8, fontSize: 14, opacity: 0.9 }}>
                  Product: {selectedPO.product_name || 'N/A'}
                </div>
                <div style={{ marginTop: 4, fontSize: 14, opacity: 0.9 }}>
                  Your Assigned Equipment: {assignedActivities.length}
                </div>
              </div>
            </Card>
          </div>

          <Title level={3} style={{ color: '#1976d2', marginBottom: '24px' }}>
            Your Assigned Equipment
          </Title>
        </>
      )}

      {!selectedPO && (
        <Title level={3} style={{ color: '#1976d2', marginBottom: '24px' }}>
          Select Activity
        </Title>
      )}
      
      {selectedPO && displayActivities.length === 0 ? (
        <Empty 
          description={
            <span style={{ color: '#666' }}>
              No equipment assigned to you for this PO
            </span>
          }
        />
      ) : (
        <Row gutter={[16, 16]}>
          {displayActivities.map((activity, index) => (
            <Col xs={24} sm={12} md={8} lg={6} key={index}>
              <Card
                hoverable={selectedPO ? true : false}
                style={{ 
                  height: '100%',
                  boxShadow: selectedPO ? '0 4px 12px rgba(25, 118, 210, 0.2)' : '0 4px 8px rgba(0,0,0,0.1)',
                  transition: 'all 0.3s',
                  border: '1px solid #e0e0e0',
                  borderRadius: 12,
                  cursor: selectedPO ? 'pointer' : 'not-allowed',
                  opacity: selectedPO ? 1 : 0.6
                }}
                onMouseEnter={(e) => {
                  if (selectedPO) {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(25, 118, 210, 0.3)';
                    e.currentTarget.style.borderColor = '#1976d2';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedPO) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(25, 118, 210, 0.2)';
                    e.currentTarget.style.borderColor = '#e0e0e0';
                  }
                }}
                cover={
                  <div style={{ 
                    height: '160px', 
                    overflow: 'hidden',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    background: '#f5f5f5',
                    position: 'relative'
                  }}>
                    <img
                      alt={activity.title}
                      src={activity.image}
                      style={{ 
                        width: '100%',
                        height: '100%',
                      }}
                    />
                    {selectedPO && activity.equipmentItem && (
                      <Tag 
                        color="blue" 
                        style={{ 
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          borderRadius: 8
                        }}
                      >
                        Qty: {activity.equipmentItem.quantity || 1}
                      </Tag>
                    )}
                  </div>
                }
                onClick={() => handleActivityClick(activity.component)}
              >
                <Meta
                  title={
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ color: '#1976d2', fontWeight: 600 }}>{activity.title}</div>
                    </div>
                  }
                />
                {!selectedPO && (
                  <div style={{ 
                    textAlign: 'center', 
                    marginTop: 8, 
                    fontSize: 12, 
                    color: '#999' 
                  }}>
                    Select a PO to access
                  </div>
                )}
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default OperatorActivitySelect;