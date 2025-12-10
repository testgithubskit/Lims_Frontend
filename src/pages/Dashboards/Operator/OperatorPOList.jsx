// import React, { useState, useEffect } from 'react';
// import { Card, Button, message, Tag, Table, Badge, Spin, Typography } from 'antd';
// import { FileTextOutlined, ReloadOutlined, EyeOutlined, PlayCircleOutlined, FileDoneOutlined } from '@ant-design/icons';
// import axios from 'axios';
// import AutocollimatorReportViewer from './r1/AutocollimatorReportViewer';
// import ClinometerReportViewer from './r1/ClinometerReportViewer';
// import POViewModal from './POViewModal';

// const { Title } = Typography;

// const OperatorPOList = ({ operator, onPOSelected }) => {
//   const [loading, setLoading] = useState(false);
//   const [purchaseOrders, setPurchaseOrders] = useState([]);
//   const [selectedPO, setSelectedPO] = useState(null);
//   const [modalVisible, setModalVisible] = useState(false);
//   const [reportModalVisible, setReportModalVisible] = useState(false);
//   const [clinReportModalVisible, setClinReportModalVisible] = useState(false);
//   const [selectedCalibrationId, setSelectedCalibrationId] = useState(null);
//   const [selectedClinCalibrationId, setSelectedClinCalibrationId] = useState(null);
//   const [calibrations, setCalibrations] = useState({});
//   const [operatorStatuses, setOperatorStatuses] = useState({});
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
//   const operatorId = operator?.employee_id;
//   const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000';

//   useEffect(() => {
//     fetchPurchaseOrders();
    
//     const handleResize = () => {
//       setIsMobile(window.innerWidth < 768);
//     };
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   const fetchOperatorStatusForPO = async (poId) => {
//     if (!operatorId) return;
//     try {
//       const res = await axios.get(
//         `${API_URL}/api/purchase-orders/${poId}/operator-status`,
//         { params: { operator_id: operatorId } }
//       );
//       setOperatorStatuses(prev => ({
//         ...prev,
//         [poId]: res.data?.status || 'Pending',
//       }));
//     } catch (err) {
//       console.error('Error fetching operator status for PO:', poId, err);
//     }
//   };

//   const fetchPurchaseOrders = async () => {
//     try {
//       if (!operatorId) {
//         message.error('Operator information missing. Please re-login.');
//         return;
//       }
//       setLoading(true);
//       const response = await axios.get(`${API_URL}/api/purchase-orders`);

//       const operatorPOs = (response.data.purchase_orders || []).filter((po) => {
//         if (!operatorId) return false;
//         if (!po.assigned_operator) return false;
//         if (po.assigned_operator.includes(',')) {
//           const tokens = po.assigned_operator.split(',').map(token => token.trim());
//           return tokens.includes(operatorId);
//         }
//         return po.assigned_operator.trim() === operatorId;
//       });
      
//       setPurchaseOrders(operatorPOs);

//       // Fetch per-operator status and calibration info
//       operatorPOs.forEach(po => {
//         fetchOperatorStatusForPO(po.id);
//         if (po.status === 'Completed' || po.status === 'In Progress') {
//           fetchCalibrationForPO(po.id);
//         }
//       });
//     } catch (error) {
//       console.error('Error fetching purchase orders:', error);
//       message.error('Failed to fetch purchase orders');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchCalibrationForPO = async (poId) => {
//     try {
//       let bestEntry = null;

//       try {
//         const autoResponse = await axios.get(`${API_URL}/api/autocollimator/calibrations/po/${poId}`);
//         if (autoResponse.data.calibrations && autoResponse.data.calibrations.length > 0) {
//           const myCalibration = autoResponse.data.calibrations.find(
//             cal => cal.operator_employee_id === operatorId
//           );
//           if (myCalibration) {
//             bestEntry = {
//               type: 'autocollimator',
//               id: myCalibration.id,
//               operator_employee_id: myCalibration.operator_employee_id
//             };
//           }
//         }
//       } catch (error) {
//         console.error('No autocollimator calibration for PO:', poId, error);
//       }
      
//       if (!bestEntry) {
//         try {
//           const clinoResponse = await axios.get(`${API_URL}/api/clinometer/calibrations/po/${poId}`);
//           if (clinoResponse.data.calibrations && clinoResponse.data.calibrations.length > 0) {
//             const myCalibration = clinoResponse.data.calibrations.find(
//               cal => cal.operator_employee_id === operatorId
//             );
//             if (myCalibration) {
//               bestEntry = {
//                 type: 'clinometer',
//                 id: myCalibration.id,
//                 operator_employee_id: myCalibration.operator_employee_id
//               };
//             }
//           }
//         } catch (e) {
//           console.error('No clinometer calibration for PO:', poId, e);
//         }
//       }

//       if (bestEntry) {
//         setCalibrations((prev) => ({
//           ...prev,
//           [poId]: bestEntry
//         }));
//       }
//     } catch (error) {
//       console.error('Error fetching calibration for PO:', poId, error);
//     }
//   };

//   const handleViewDetails = (po) => {
//     setSelectedPO(po);
//     setModalVisible(true);
//   };

//   const handleStartTask = async (po) => {
//     try {
//       await axios.put(
//         `${API_URL}/api/purchase-orders/${po.id}/status`,
//         null,
//         {
//           params: {
//             status: 'In Progress',
//             operator_id: operatorId,
//           },
//         }
//       );
//       message.success('Task started successfully!');
//       await fetchPurchaseOrders();
      
//       if (onPOSelected) {
//         onPOSelected(po);
//       }
//     } catch (error) {
//       message.error('Failed to start task');
//     }
//   };

//   const handleViewReport = (po) => {
//     const calibration = calibrations[po.id];
//     if (!calibration) {
//       fetchCalibrationForPO(po.id);
//       message.info('Fetching calibration data. Please try again in a moment.');
//       return;
//     }
//     setSelectedPO(po);
//     if (calibration.type === 'clinometer') {
//       setSelectedClinCalibrationId(calibration.id);
//       setClinReportModalVisible(true);
//     } else {
//       setSelectedCalibrationId(calibration.id);
//       setReportModalVisible(true);
//     }
//   };

//   // Filter equipment items to show only items assigned to this operator
//   const getMyEquipmentItems = (po) => {
//     if (!po?.equipment_items || !operatorId) return [];
    
//     return po.equipment_items.filter(item => {
//       const assignedOps = item.assigned_operators || '';
//       const operatorIds = assignedOps.split(',').map(id => id.trim());
//       return operatorIds.includes(operatorId);
//     });
//   };

//   const getMyStatus = (po) => {
//     // Prefer backend per-operator status; fall back to overall PO status
//     return operatorStatuses[po.id] || po.status || 'Pending';
//   };

//   const poColumns = [
//     {
//       title: 'Sl No',
//       key: 'slno',
//       width: 70,
//       align: 'center',
//       render: (text, record, index) => index + 1,
//       fixed: isMobile ? false : 'left'
//     },
//     {
//       title: 'PO Number',
//       dataIndex: 'po_number',
//       key: 'po_number',
//       width: 150,
//       fixed: isMobile ? false : 'left',
//       render: (text) => <strong style={{ color: '#1890ff' }}>{text}</strong>
//     },
//     {
//       title: 'Status',
//       key: 'status',
//       width: 130,
//       align: 'center',
//       filters: [
//         { text: 'Pending', value: 'Pending' },
//         { text: 'In Progress', value: 'In Progress' },
//         { text: 'Completed', value: 'Completed' }
//       ],
//       onFilter: (value, record) => getMyStatus(record) === value,
//       render: (_, record) => {
//         const status = getMyStatus(record);
//         return (
//           <Tag
//             color={
//               status === 'Completed' ? 'success' :
//               status === 'In Progress' ? 'processing' : 'warning'
//             }
//           >
//             {status}
//           </Tag>
//         );
//       }
//     },
//     {
//       title: 'My Equipment',
//       key: 'my_equipment',
//       width: 200,
//       render: (_, record) => {
//         const myItems = getMyEquipmentItems(record);
//         return (
//           <div>
//             {myItems.length === 0 ? (
//               <span style={{ color: '#999' }}>-</span>
//             ) : (
//               myItems.map((item, idx) => (
//                 <Tag 
//                   key={idx} 
//                   color="blue" 
//                   style={{ marginBottom: 4, display: 'block', width: 'fit-content' }}
//                 >
//                   {item.equipment_name}
//                 </Tag>
//               ))
//             )}
//           </div>
//         );
//       }
//     },
//     {
//       title: 'Product Name',
//       dataIndex: 'product_name',
//       key: 'product_name',
//       width: 150,
//       render: (text) => text || 'N/A'
//     },
//     {
//       title: 'Customer',
//       dataIndex: 'customer_details',
//       key: 'customer_details',
//       width: 200,
//       ellipsis: true,
//       render: (text) => text?.substring(0, 40) + (text?.length > 40 ? '...' : '')
//     },
//     {
//       title: 'Created Date',
//       dataIndex: 'created_at',
//       key: 'created_at',
//       width: 120,
//       sorter: (a, b) => new Date(a.created_at) - new Date(b.created_at),
//       render: (date) => new Date(date).toLocaleDateString()
//     },
//     {
//       title: 'Actions',
//       key: 'actions',
//       width: 200,
//       align: 'center',
//       fixed: isMobile ? false : 'right',
//       render: (text, record) => {
//         const hasMyCalibration = calibrations[record.id]?.operator_employee_id === operatorId;
//         const myStatus = getMyStatus(record);
        
//         return (
//           <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
//             <Button
//               size="small"
//               icon={<EyeOutlined />}
//               onClick={() => handleViewDetails(record)}
//             >
//               View
//             </Button>
            
//             {myStatus === 'Pending' && (
//               <Button
//                 size="small"
//                 type="primary"
//                 icon={<PlayCircleOutlined />}
//                 onClick={() => handleStartTask(record)}
//                 style={{ 
//                   background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
//                   border: 'none'
//                 }}
//               >
//                 Start
//               </Button>
//             )}
            
//             {myStatus === 'In Progress' && !hasMyCalibration && (
//               <Button
//                 size="small"
//                 type="primary"
//                 style={{ background: '#52c41a', borderColor: '#52c41a' }}
//                 onClick={() => onPOSelected && onPOSelected(record)}
//               >
//                 Continue
//               </Button>
//             )}
            
//             {hasMyCalibration && (
//               <Button
//                 size="small"
//                 type="dashed"
//                 icon={<FileDoneOutlined />}
//                 onClick={() => handleViewReport(record)}
//                 style={{ borderColor: '#52c41a', color: '#52c41a' }}
//               >
//                 Report
//               </Button>
//             )}
//           </div>
//         );
//       }
//     }
//   ];

//   const pendingCount = purchaseOrders.filter(po => getMyStatus(po) === 'Pending').length;
//   const inProgressCount = purchaseOrders.filter(po => getMyStatus(po) === 'In Progress').length;
//   const completedCount = purchaseOrders.filter(po => getMyStatus(po) === 'Completed').length;

//   if (loading) {
//     return (
//       <div style={{ 
//         textAlign: 'center', 
//         padding: 60,
//         display: 'flex',
//         flexDirection: 'column',
//         alignItems: 'center',
//         justifyContent: 'center'
//       }}>
//         <Spin size="large" />
//         <p style={{ marginTop: 16 }}>Loading your purchase orders...</p>
//       </div>
//     );
//   }

//   return (
//     <div>
//       <Card
//         style={{
//           flex: 1,
//           width: '100%',
//           display: 'flex',
//           flexDirection: 'column',
//           borderRadius: "12px",
//           boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//           overflow: 'hidden'
//         }}
//         bodyStyle={{
//           flex: 1,
//           display: 'flex',
//           flexDirection: 'column',
//           padding: '24px',
//           overflow: 'hidden'
//         }}
//       >
//         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
//           <Title level={4} style={{ margin: 0, color: "#1890ff" }}>
//             <FileTextOutlined /> My Purchase Orders
//           </Title>
//           <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
//             <Button icon={<ReloadOutlined />} onClick={fetchPurchaseOrders}>
//               Refresh
//             </Button>
//           </div>
//         </div>

//         <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 24 }}>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//             <Badge count={pendingCount} style={{ backgroundColor: '#faad14' }} />
//             <span style={{ fontSize: 14, color: '#666' }}>Pending</span>
//           </div>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//             <Badge count={inProgressCount} style={{ backgroundColor: '#1890ff' }} />
//             <span style={{ fontSize: 14, color: '#666' }}>In Progress</span>
//           </div>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//             <Badge count={completedCount} style={{ backgroundColor: '#52c41a' }} />
//             <span style={{ fontSize: 14, color: '#666' }}>Completed</span>
//           </div>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//             <Badge count={purchaseOrders.length} style={{ backgroundColor: '#595959' }} />
//             <span style={{ fontSize: 14, color: '#666' }}>Total</span>
//           </div>
//         </div>

//         <Table
//           columns={poColumns}
//           dataSource={purchaseOrders.map(po => ({ ...po, key: po.id }))}
//           loading={loading}
//           pagination={{
//             pageSize: 20,
//             showSizeChanger: true,
//             showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} purchase orders`,
//             pageSizeOptions: ['10', '20', '50', '100']
//           }}
//           scroll={{ x: 1400 }}
//           bordered
//           size={isMobile ? 'small' : 'middle'}
//           locale={{
//             emptyText: (
//               <div style={{ padding: 40, color: '#999' }}>
//                 <FileTextOutlined style={{ fontSize: 48, marginBottom: 16 }} />
//                 <p style={{ fontSize: 16 }}>No purchase orders assigned to you</p>
//                 <p style={{ fontSize: 14 }}>Check back later for new assignments</p>
//               </div>
//             )
//           }}
//         />
//       </Card>

//       {/* PO Details Modal */}
//       <POViewModal
//         visible={modalVisible}
//         onClose={() => setModalVisible(false)}
//         selectedPO={selectedPO}
//         isMobile={isMobile}
//         operatorId={operatorId}
//         onStartTask={handleStartTask}
//         onContinueWork={(po) => onPOSelected && onPOSelected(po)}
//         hasCalibration={selectedPO && calibrations[selectedPO.id]}
//       />

//       {/* Report Viewers */}
//       <AutocollimatorReportViewer
//         visible={reportModalVisible}
//         onClose={() => setReportModalVisible(false)}
//         calibrationId={selectedCalibrationId}
//         poNumber={selectedPO?.po_number}
//       />
//       <ClinometerReportViewer
//         visible={clinReportModalVisible}
//         onClose={() => setClinReportModalVisible(false)}
//         calibrationId={selectedClinCalibrationId}
//         poNumber={selectedPO?.po_number}
//       />
//     </div>
//   );
// };

// export default OperatorPOList;