import React, { useRef } from 'react';
import { Modal, Button, Tag } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';

const POViewModal = ({ 
  visible, 
  onClose, 
  selectedPO, 
  isMobile, 
  operatorId,
  onStartTask,
  onContinueWork,
  hasCalibration
}) => {
  const printableRef = useRef(null);
  
  // Filter equipment items to show only items assigned to this operator
  const getMyEquipmentItems = (po) => {
    if (!po?.equipment_items || !operatorId) return [];
    
    return po.equipment_items.filter(item => {
      const assignedOps = item.assigned_operators || '';
      const operatorIds = assignedOps.split(',').map(id => id.trim());
      return operatorIds.includes(operatorId);
    });
  };

  const getStatusColor = (status) => {
    if (status === 'Completed') return '#52c41a';
    if (status === 'In Progress') return '#1890ff';
    return '#faad14';
  };

  const modalFooter = [
    <Button key="close" onClick={onClose}>
      Close
    </Button>,
    selectedPO?.status === 'Pending' && (
      <Button 
        key="start" 
        type="primary"
        onClick={() => {
          onClose();
          onStartTask(selectedPO);
        }}
        style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none'
        }}
      >
        Start Task
      </Button>
    ),
    selectedPO?.status === 'In Progress' && !hasCalibration && (
      <Button 
        key="continue" 
        type="primary"
        style={{ background: '#52c41a', borderColor: '#52c41a' }}
        onClick={() => {
          onClose();
          onContinueWork(selectedPO);
        }}
      >
        Continue Work
      </Button>
    )
  ];

  if (!selectedPO) return null;

  const myEquipmentItems = getMyEquipmentItems(selectedPO);

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      width={isMobile ? '95%' : 1050}
      footer={modalFooter}
      className="po-modal"
    >
      <div
        ref={printableRef}
        style={{ 
          width: '100%', 
          border: '1px solid black', 
          padding: isMobile ? '15px' : '20px', 
          margin: '0 auto',
          backgroundColor: '#fff',
          boxSizing: 'border-box',
          overflow: 'hidden'
        }}
      >
        <h2 style={{ textAlign: 'center', margin: '0 0 20px 0', fontSize: '18px' }}>
          Purchase Order Details
        </h2>
        
        {/* Header Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
          <table style={{
            marginTop: isMobile ? '10px' : '81px',
            border: '1px solid black',
            borderCollapse: 'collapse',
            width: isMobile ? '100%' : '180px',
            marginBottom: isMobile ? '15px' : '0'
          }}>
            <tbody>
              <tr>
                <td style={{
                  border: '1px solid black',
                  padding: '8px',
                  backgroundColor: '#d9e1f2',
                  fontWeight: 'bold'
                }}>
                  PO Information
                </td>
              </tr>
            </tbody>
          </table>
          
          <table style={{  
            borderCollapse: 'collapse',
            width: isMobile ? '100%' : '350px',
            fontFamily: 'Arial, sans-serif',
            fontSize: '13px'
          }}>
            <tbody>
              <tr>
                <td style={{ 
                  fontWeight: 'bold', 
                  backgroundColor: '#d9e1f2', 
                  padding: '6px', 
                  border: '1px solid black',
                  width: isMobile ? '120px' : '150px'
                }}>
                  PO Number :
                </td>
                <td style={{ 
                  fontWeight: 'bold', 
                  padding: '6px', 
                  border: '1px solid black',
                  color: '#667eea'
                }}>
                  {selectedPO.po_number}
                </td>
              </tr>
              <tr>
                <td style={{ 
                  fontWeight: 'bold', 
                  backgroundColor: '#d9e1f2', 
                  padding: '6px', 
                  border: '1px solid black' 
                }}>
                  Status :
                </td>
                <td style={{ 
                  padding: '6px', 
                  border: '1px solid black',
                  fontWeight: 'bold',
                  color: getStatusColor(selectedPO.status)
                }}>
                  {selectedPO.status}
                </td>
              </tr>
              <tr>
                <td style={{ 
                  fontWeight: 'bold', 
                  backgroundColor: '#d9e1f2', 
                  padding: '6px', 
                  border: '1px solid black' 
                }}>
                  Total Quantity :
                </td>
                <td style={{ padding: '6px', border: '1px solid black' }}>
                  {selectedPO.quantity || '-'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Customer Details & Product Section */}
        <div style={{ display: 'flex', marginTop: '15px', gap: '0', flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
          <div style={{ 
            width: isMobile ? '100%' : '50%', 
            border: '1px solid black', 
            padding: '12px',
            marginBottom: isMobile ? '15px' : '0'
          }}>
            <div style={{ 
              fontWeight: 'bold', 
              marginBottom: '8px', 
              backgroundColor: '#d9e1f2', 
              padding: '6px',
              border: '1px solid black',
              marginLeft: '-12px',
              marginRight: '-12px',
              marginTop: '-12px',
            }}>
              Customer Details
            </div>
            <pre style={{ 
              margin: 0, 
              whiteSpace: 'pre-wrap', 
              fontFamily: 'Arial, sans-serif', 
              fontSize: '12px',
              lineHeight: '1.5'
            }}>
              {selectedPO.customer_details}
            </pre>
          </div>
          
          <div style={{ 
            width: isMobile ? '100%' : '50%', 
            border: '1px solid black', 
            padding: '12px'
          }}>
            <div style={{ 
              fontWeight: 'bold', 
              marginBottom: '8px', 
              backgroundColor: '#d9e1f2', 
              padding: '6px',
              border: '1px solid black',
              marginLeft: '-12px',
              marginRight: '-12px',
              marginTop: '-12px',
            }}>
              Product Name
            </div>
            <div style={{ 
              margin: 0, 
              fontFamily: 'Arial, sans-serif', 
              fontSize: '12px',
              lineHeight: '1.5'
            }}>
              {selectedPO.product_name || '-'}
            </div>
          </div>
        </div>

        {/* Equipment Table - Scrollable on mobile */}
        <div style={{ marginTop: '20px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: isMobile ? '600px' : 'auto' }}>
            <tbody>
              <tr>
                <td style={{
                  border: '1px solid black',
                  backgroundColor: '#d9e1f2',
                  fontWeight: 'bold',
                  padding: '8px',
                  fontSize: '13px'
                }} colSpan="6">
                  <CheckCircleOutlined style={{ marginRight: 8 }} />
                  My Assigned Equipment ({myEquipmentItems.length})
                </td>
              </tr>
              {myEquipmentItems.length === 0 ? (
                <tr>
                  <td style={{
                    border: '1px solid black',
                    padding: '20px',
                    textAlign: 'center',
                    color: '#999',
                    fontSize: '12px'
                  }} colSpan="6">
                    No equipment specifically assigned to you
                  </td>
                </tr>
              ) : (
                <>
                  <tr>
                    <th style={{ 
                      border: '1px solid black', 
                      backgroundColor: '#d9e1f2',
                      padding: '6px',
                      fontSize: '11px',
                      width: '50px'
                    }}>
                      Sl No
                    </th>
                    <th style={{ 
                      border: '1px solid black', 
                      backgroundColor: '#d9e1f2',
                      padding: '6px',
                      fontSize: '11px'
                    }}>
                      Equipment Name
                    </th>
                    <th style={{ 
                      border: '1px solid black', 
                      backgroundColor: '#d9e1f2',
                      padding: '6px',
                      fontSize: '11px'
                    }}>
                      Specification
                    </th>
                    <th style={{ 
                      border: '1px solid black', 
                      backgroundColor: '#d9e1f2',
                      padding: '6px',
                      fontSize: '11px',
                      width: '70px'
                    }}>
                      Quantity
                    </th>
                    <th style={{ 
                      border: '1px solid black', 
                      backgroundColor: '#d9e1f2',
                      padding: '6px',
                      fontSize: '11px',
                      width: '60px'
                    }}>
                      Unit
                    </th>
                    <th style={{ 
                      border: '1px solid black', 
                      backgroundColor: '#d9e1f2',
                      padding: '6px',
                      fontSize: '11px'
                    }}>
                      Remarks
                    </th>
                  </tr>
                  {myEquipmentItems.map((item, index) => (
                    <tr key={item.id || index}>
                      <td style={{ 
                        border: '1px solid black', 
                        padding: '5px', 
                        textAlign: 'center',
                        fontSize: '11px'
                      }}>
                        {index + 1}
                      </td>
                      <td style={{ 
                        border: '1px solid black', 
                        padding: '5px',
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#667eea'
                      }}>
                        {item.equipment_name}
                      </td>
                      <td style={{ 
                        border: '1px solid black', 
                        padding: '5px',
                        fontSize: '11px'
                      }}>
                        {item.specification || '-'}
                      </td>
                      <td style={{ 
                        border: '1px solid black', 
                        padding: '5px', 
                        textAlign: 'center',
                        fontSize: '11px'
                      }}>
                        {item.quantity}
                      </td>
                      <td style={{ 
                        border: '1px solid black', 
                        padding: '5px', 
                        textAlign: 'center',
                        fontSize: '11px'
                      }}>
                        {item.unit}
                      </td>
                      <td style={{ 
                        border: '1px solid black', 
                        padding: '5px',
                        fontSize: '11px'
                      }}>
                        {item.remarks || '-'}
                      </td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
          </table>
        </div>

        {/* Remarks Section */}
        {selectedPO.remarks && (
          <div style={{ marginTop: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    backgroundColor: '#d9e1f2',
                    fontWeight: 'bold',
                    padding: '8px',
                    fontSize: '13px'
                  }}>
                    Remarks
                  </td>
                </tr>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    padding: '10px',
                    backgroundColor: '#fffbe6'
                  }}>
                    <pre style={{ 
                      margin: 0, 
                      whiteSpace: 'pre-wrap', 
                      fontFamily: 'Arial, sans-serif', 
                      fontSize: '12px',
                      lineHeight: '1.5'
                    }}>
                      {selectedPO.remarks}
                    </pre>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default POViewModal;