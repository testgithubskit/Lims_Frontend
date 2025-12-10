import React, { useRef } from 'react';
import { Modal, Button, message } from 'antd';
import { PrinterOutlined, FileDoneOutlined } from '@ant-design/icons';

const MM_TO_PX = 96 / 25.4;
const PRINTABLE_HEIGHT_PX = (297 - 16) * MM_TO_PX;

const PRINT_STYLES = `
  @page {
    size: A4 portrait;
    margin: 8mm;
  }

  html, body {
    margin: 0;
    padding: 0;
    background: #fff;
    font-family: Arial, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .po-printable {
    width: calc(210mm - 16mm) !important;
    max-width: calc(210mm - 16mm) !important;
    height: calc(297mm - 16mm) !important;
    box-sizing: border-box;
    border: 1px solid #000;
    padding: 10mm 8mm !important;
    margin: 0 auto !important;
    overflow: hidden;
    page-break-after: avoid;
    page-break-inside: avoid;
  }

  table {
    border-collapse: collapse;
    width: 100%;
    font-size: 10px;
    color: #000;
  }

  td, th {
    border: 1px solid #000;
    padding: 4px 6px;
    line-height: 1.3;
  }

  h2 {
    margin: 0 0 12px 0;
    text-align: center;
    font-size: 18px;
  }

  @media print {
    .po-printable {
      page-break-after: avoid !important;
      page-break-inside: avoid !important;
    }
  }
`;

const applyPrintScaling = (doc) => {
  const printableElement = doc.querySelector('.po-printable');
  if (!printableElement) return;

  const availableHeight = PRINTABLE_HEIGHT_PX;
  const contentHeight = printableElement.scrollHeight;

  if (contentHeight <= availableHeight) return;

  const scale = availableHeight / contentHeight;
  printableElement.style.transformOrigin = 'top center';
  printableElement.style.transform = `scale(${scale})`;
  printableElement.style.margin = '0 auto';
};

const PODetailsModal = ({ 
  visible, 
  onClose, 
  selectedPO, 
  calibrations,
  onViewReport 
}) => {
  const printableRef = useRef(null);

  const handlePrint = () => {
    if (!printableRef.current) {
      message.error('Nothing to print');
      return;
    }

    const printWindow = window.open('', '_blank', 'width=900,height=1200');

    if (!printWindow) {
      message.error('Unable to open print preview. Please allow popups.');
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Purchase Order - ${selectedPO?.po_number || ''}</title>
          <style>
            ${PRINT_STYLES}
          </style>
        </head>
        <body>
          <div class="po-printable">
            ${printableRef.current.innerHTML}
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();

    const triggerPrint = () => {
      applyPrintScaling(printWindow.document);
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    };

    if (printWindow.document.readyState === 'complete') {
      triggerPrint();
    } else {
      printWindow.onload = triggerPrint;
    }
  };

  const getStatusColor = (status) => {
    if (status === 'Completed') return '#52c41a';
    if (status === 'In Progress') return '#1890ff';
    return '#faad14';
  };

  if (!selectedPO) return null;

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      width={1050}
      footer={[
        // selectedPO?.status === 'Completed' && calibrations[selectedPO?.id] && (
        //   <Button 
        //     key="viewReport" 
        //     type="primary"
        //     icon={<FileDoneOutlined />}
        //     onClick={() => onViewReport(selectedPO)}
        //     style={{ background: '#52c41a', borderColor: '#52c41a' }}
        //   >
        //     View Calibration Report
        //   </Button>
        // ),
       
        <Button 
          key="close" 
          onClick={onClose}
        >
          Close
        </Button>
      ]}
      className="po-modal"
    >
      <div
        ref={printableRef}
        className="po-printable"
        style={{ 
          height: '100%', 
          width: '900px', 
          border: '1px solid black', 
          padding: '20px', 
          margin: '0 auto' 
        }}
      >
        <h2 style={{ textAlign: 'center' }}>Purchase Order Report</h2>
        
        {/* Header Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <table style={{
            marginTop: '81px',
            border: '1px solid black',
            borderCollapse: 'collapse',
            width: '180px'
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
            width: '350px',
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
                  width: '150px'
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
                  Created Date :
                </td>
                <td style={{ padding: '6px', border: '1px solid black' }}>
                  {new Date(selectedPO.created_at).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                  })}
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

        {/* Customer Details Section */}
        <div style={{ display: 'flex', marginTop: '15px' }}>
          <div style={{ width: '450px', border: '1px solid black', padding: '12px' }}>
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
          
          <div style={{ width: '450px' }}>
            <table style={{
              borderCollapse: 'collapse',
              width: '100%',
              fontSize: '12px'
            }}>
              <tbody>
                <tr>
                  <td style={{
                    border: '1px solid black', 
                    width: '160px', 
                    backgroundColor: '#d9e1f2', 
                    fontWeight: 'bold',
                    padding: '6px'
                  }}>
                    Product Name :
                  </td>
                  <td style={{ border: '1px solid black', padding: '6px' }}>
                    {selectedPO.product_name || '-'}
                  </td>
                </tr>
                {/* <tr>
                  <td style={{
                    border: '1px solid black', 
                    backgroundColor: '#d9e1f2', 
                    fontWeight: 'bold',
                    padding: '6px'
                  }}>
                    Created By :
                  </td>
                  <td style={{ border: '1px solid black', padding: '6px' }}>
                    {selectedPO.created_by}
                  </td>
                </tr> */}
                <tr>
                  <td style={{
                    border: '1px solid black', 
                    backgroundColor: '#d9e1f2', 
                    fontWeight: 'bold',
                    padding: '6px'
                  }}>
                    Last Updated :
                  </td>
                  <td style={{ border: '1px solid black', padding: '6px' }}>
                    {new Date(selectedPO.updated_at).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Equipment Items Section */}
        {selectedPO.equipment_items && selectedPO.equipment_items.length > 0 && (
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
                  }} colSpan="7">
                    Equipment Items ({selectedPO.equipment_items.length})
                  </td>
                </tr>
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
                    Assigned Operator(s)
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
                {selectedPO.equipment_items.map((item, index) => {
                  // Parse assigned operators from the item
                  const assignedOps = item.assigned_operators 
                    ? item.assigned_operators.split(',').map(s => s.trim()).filter(Boolean)
                    : [];
                  
                  return (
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
                        fontSize: '11px'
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
                        {assignedOps.length > 0 ? assignedOps.join(', ') : '-'}
                      </td>
                      <td style={{ 
                        border: '1px solid black', 
                        padding: '5px',
                        fontSize: '11px'
                      }}>
                        {item.remarks || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Equipment Details Summary */}
        {selectedPO.equipment_details && (
          <div style={{ marginTop: '15px' }}>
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
                    Equipment Details Summary
                  </td>
                </tr>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    padding: '10px'
                  }}>
                    <pre style={{ 
                      margin: 0, 
                      whiteSpace: 'pre-wrap', 
                      fontFamily: 'Arial, sans-serif', 
                      fontSize: '12px',
                      lineHeight: '1.5'
                    }}>
                      {selectedPO.equipment_details}
                    </pre>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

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

        {/* Footer */}
        <div style={{ 
          marginTop: '40px', 
          paddingTop: '15px', 
          borderTop: '2px solid #d9d9d9',
          fontSize: '11px',
          color: '#666',
          textAlign: 'center'
        }}>
          <div>This is a system-generated Purchase Order report</div>
          <div style={{ marginTop: '4px' }}>
            Generated on: {new Date().toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default PODetailsModal;