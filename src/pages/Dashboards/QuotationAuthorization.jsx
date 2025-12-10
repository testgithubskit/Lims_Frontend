import React, { useState, useEffect, useRef } from 'react';
import { Card, Typography, Button, Table, Tag, Spin, Modal, Input, message, Select } from 'antd';
import { 
  CheckCircleOutlined, 
  ReloadOutlined, 
  EyeOutlined,
  CheckOutlined,
  CloseOutlined,
  SaveOutlined,
  PrinterOutlined,
  FilterOutlined
} from '@ant-design/icons';
import axios from 'axios';

const { Title, Text } = Typography;
const { Option } = Select;
const API_BASE_URL = 'http://localhost:8000/api';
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

  .quotation-printable {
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
    padding: 2px 4px;
    line-height: 1.2;
  }

  h2 {
    margin: 0 0 8px 0;
    text-align: center;
  }
  @media print {
    .quotation-printable {
      page-break-after: avoid !important;
      page-break-inside: avoid !important;
    }
  }
`;

const applyPrintScaling = (doc) => {
  const printableElement = doc.querySelector('.quotation-printable');
  if (!printableElement) return;

  const availableHeight = PRINTABLE_HEIGHT_PX;
  const contentHeight = printableElement.scrollHeight;

  if (contentHeight <= availableHeight) return;

  const scale = availableHeight / contentHeight;
  printableElement.style.transformOrigin = 'top center';
  printableElement.style.transform = `scale(${scale})`;
  printableElement.style.margin = '0 auto';
};

const QuotationAuthorization = () => {
  const [loading, setLoading] = useState(false);
  const [quotations, setQuotations] = useState([]);
  const [filteredQuotations, setFilteredQuotations] = useState([]);
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [remarks, setRemarks] = useState({});
  const [actionLoading, setActionLoading] = useState({});
  const [filterStatus, setFilterStatus] = useState('all');
  const printableRef = useRef(null);

  useEffect(() => {
    fetchQuotations();
  }, []);

  useEffect(() => {
    filterQuotationsByStatus();
  }, [filterStatus, quotations]);

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/quotations`);
      setQuotations(response.data.quotations);
      
      const initialRemarks = {};
      response.data.quotations.forEach(q => {
        initialRemarks[q.id] = q.remarks || '';
      });
      setRemarks(initialRemarks);
    } catch (error) {
      message.error('Failed to fetch quotations');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filterQuotationsByStatus = () => {
    if (filterStatus === 'all') {
      setFilteredQuotations(quotations);
    } else if (filterStatus === 'pending') {
      setFilteredQuotations(quotations.filter(q => q.status === 'Pending' || !q.status));
    } else if (filterStatus === 'approved') {
      setFilteredQuotations(quotations.filter(q => q.status === 'Approved'));
    } else if (filterStatus === 'rejected') {
      setFilteredQuotations(quotations.filter(q => q.status === 'Rejected'));
    }
  };

  const handleFilterChange = (value) => {
    setFilterStatus(value);
  };

  const viewQuotation = async (quotationId) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/quotations/${quotationId}`);
      setSelectedQuotation(response.data);
      setIsViewModalVisible(true);
    } catch (error) {
      message.error('Failed to fetch quotation details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (quotationId, status) => {
    try {
      setActionLoading(prev => ({ ...prev, [quotationId]: true }));
      
      const updateData = {
        status: status,
        remarks: remarks[quotationId] || ''
      };

      await axios.put(`${API_BASE_URL}/quotations/${quotationId}/status`, updateData);
      
      message.success(`Quotation ${status.toLowerCase()} successfully!`);
      fetchQuotations();
    } catch (error) {
      message.error(`Failed to ${status.toLowerCase()} quotation`);
      console.error(error);
    } finally {
      setActionLoading(prev => ({ ...prev, [quotationId]: false }));
    }
  };

  const handleRemarksChange = (quotationId, value) => {
    setRemarks(prev => ({
      ...prev,
      [quotationId]: value
    }));
  };

  const handleSaveRemarks = async (quotationId) => {
    try {
      setActionLoading(prev => ({ ...prev, [`remarks_${quotationId}`]: true }));
      
      const currentQuotation = quotations.find(q => q.id === quotationId);
      const updateData = {
        status: currentQuotation.status,
        remarks: remarks[quotationId] || ''
      };

      await axios.put(`${API_BASE_URL}/quotations/${quotationId}/status`, updateData);
      
      message.success('Remarks saved successfully!');
      fetchQuotations();
    } catch (error) {
      message.error('Failed to save remarks');
      console.error(error);
    } finally {
      setActionLoading(prev => ({ ...prev, [`remarks_${quotationId}`]: false }));
    }
  };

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
          <title>Quotation</title>
          <style>
            ${PRINT_STYLES}
          </style>
        </head>
        <body>
          <div class="quotation-printable">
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

  const authorizationColumns = [
    {
      title: 'Sl.No',
      dataIndex: 'id',
      width: 80,
      align: 'center',
      fixed: 'left'
    },
    {
      title: 'Contact Person',
      dataIndex: 'contact_person',
      align: 'center',
      width: 150,
      render: (text) => text || '-'
    },
    {
      title: 'Subject',
      dataIndex: 'subject',
      align: 'center',
      width: 300,
      ellipsis: true
    },
    {
      title: 'Authorize',
      width: 200,
      align: 'center',
      render: (text, record) => {
        if (record.status === 'Approved') {
          return (
            <Tag color="green" style={{ fontSize: 14, padding: '4px 12px' }}>
              <CheckOutlined /> Approved
            </Tag>
          );
        }
        
        if (record.status === 'Rejected') {
          return (
            <Tag color="red" style={{ fontSize: 14, padding: '4px 12px' }}>
              <CloseOutlined /> Rejected
            </Tag>
          );
        }
        
        return (
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <Button
              type="primary"
              icon={<CheckOutlined />}
              onClick={() => handleStatusUpdate(record.id, 'Approved')}
              loading={actionLoading[record.id]}
              style={{ background: '#52c41a', borderColor: '#52c41a' }}
            >
              Approve
            </Button>
            <Button
              danger
              icon={<CloseOutlined />}
              onClick={() => handleStatusUpdate(record.id, 'Rejected')}
              loading={actionLoading[record.id]}
            >
              Reject
            </Button>
          </div>
        );
      }
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      align: 'center',
      width: 300,
      render: (text, record) => {
        if (record.status === 'Approved' || record.status === 'Rejected') {
          return (
            <div style={{ 
              padding: '8px 12px', 
              background: '#f5f5f5', 
              borderRadius: 4,
              minHeight: 32
            }}>
              {record.remarks || '-'}
            </div>
          );
        }
        
        return (
          <div style={{ display: 'flex', gap: 8 }}>
            <Input
              placeholder="Enter remarks"
              value={remarks[record.id] || ''}
              onChange={(e) => handleRemarksChange(record.id, e.target.value)}
            />
            <Button
              type="primary"
              icon={<SaveOutlined />}
              onClick={() => handleSaveRemarks(record.id)}
              loading={actionLoading[`remarks_${record.id}`]}
            >
              Save
            </Button>
          </div>
        );
      }
    },
    {
      title: 'Action',
      width: 100,
      align: 'center',
      fixed: 'right',
      render: (text, record) => (
        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={() => viewQuotation(record.id)}
        >
          View
        </Button>
      )
    }
  ];

  const renderQuotationModal = () => {
    if (!selectedQuotation) return null;

    const totalAmount = selectedQuotation.items?.reduce((sum, item) => sum + (item.total_cost || 0), 0) || 0;

    return (
      <Modal
        title={null}
        open={isViewModalVisible}
        onCancel={() => {
          setIsViewModalVisible(false);
          setSelectedQuotation(null);
        }}
        width={1050}
        footer={[
          <Button key="print" type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>
            Print
          </Button>,
          <Button key="close" onClick={() => {
            setIsViewModalVisible(false);
            setSelectedQuotation(null);
          }}>
            Close
          </Button>
        ]}
        className="quotation-modal"
      >
        <div
          ref={printableRef}
          className="quotation-printable"
          style={{ height: '100%', width: '900px', border: '1px solid black', padding: '20px', margin: '0 auto' }}
        >
          <h2 style={{textAlign:'center'}}>Quotation</h2>
          
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
            <table style={{
              marginTop:'81px',
              border: '1px solid black',
              borderCollapse: 'collapse',
              width: '130px'
            }}>
              <tbody>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    padding: '5px',
                    backgroundColor:'#d9e1f2',
                    fontWeight:'bold'
                  }}>
                    Customer details
                  </td>
                </tr>
              </tbody>
            </table>
            
            <table style={{  
              borderCollapse: "collapse",
              width: "300px",
              fontFamily: "Arial, sans-serif",
              fontSize: "14px",
            }}>
              <tbody>
                <tr>
                  <td style={{ fontWeight: "bold", backgroundColor: "#d9e1f2", padding: "5px", border: "1px solid black" }}>
                    Centre :
                  </td>
                  <td style={{ fontWeight: "bold", padding: "5px", border: "1px solid black" }}>
                    {selectedQuotation.centre || ''}
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "bold", backgroundColor: "#d9e1f2", padding: "5px", border: "1px solid black" }}>
                    Lab :
                  </td>
                  <td style={{fontWeight: "bold", padding: "5px", border: "1px solid black" }}>
                    {selectedQuotation.lab || ''}
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "bold", backgroundColor: "#d9e1f2", padding: "5px", border: "1px solid black" }}>
                    Enq No. :
                  </td>
                  <td style={{ padding: "5px", border: "1px solid black" }}>
                    {selectedQuotation.enq_no || ''}
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "bold", backgroundColor: "#d9e1f2", padding: "5px", border: "1px solid black" }}>
                    Date:
                  </td>
                  <td style={{ padding: "5px", border: "1px solid black" }}>
                    {selectedQuotation.date || ''}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="details">
            <div style={{ display: 'flex'}}>
              <div style={{width: '400px', border: '1px solid black', padding: '10px'}}>
                {selectedQuotation.customer_details || ''}
              </div>
              <div style={{width: '600px'}}>
                <table style={{
                  borderCollapse: 'collapse',
                  width: '100%'
                }}>
                  <tbody>
                    <tr>
                      <td style={{border: '1px solid black', width: '180px', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                        Contact Person : 
                      </td>
                      <td style={{border: '1px solid black', width:'350px'}}>
                        {selectedQuotation.contact_person || ''}
                      </td>
                    </tr>
                    <tr>
                      <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                        Designation :
                      </td>
                      <td style={{border: '1px solid black'}}>
                        {selectedQuotation.designation || ''}
                      </td>
                    </tr>
                    <tr>
                      <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                        Department :
                      </td>
                      <td style={{border: '1px solid black'}}>
                        {selectedQuotation.department || ''}
                      </td>
                    </tr>
                    <tr>
                      <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                        Mobile number :
                      </td>
                      <td style={{border: '1px solid black'}}>
                        {selectedQuotation.mobile_number || ''}
                      </td>
                    </tr>
                    <tr>
                      <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                        Phone number :
                      </td>
                      <td style={{border: '1px solid black'}}>
                        {selectedQuotation.phone_number || ''}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{display: 'flex'}}>
              <table style={{
                borderCollapse: 'collapse',
                width: '400px'
              }}>
                <tbody>
                  <tr>
                    <td style={{border: '1px solid black', width: '60px', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                      Customer code :
                    </td>
                    <td style={{border: '1px solid black', width:'140px'}}>
                      {selectedQuotation.customer_code || ''}
                    </td>
                  </tr>
                  <tr>
                    <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                      GST Details :
                    </td>
                    <td style={{border: '1px solid black'}}>
                      {selectedQuotation.gst_details || ''}
                    </td>
                  </tr>
                </tbody>
              </table>
              <table style={{
                borderCollapse: 'collapse',
                width: '566px'
              }}>
                <tbody>
                  <tr>
                    <td style={{border: '1px solid black', width:'183px', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                      E-mail ID :
                    </td>
                    <td style={{border: '1px solid black', width:'350px'}}>
                      {selectedQuotation.email_id || ''}
                    </td>
                  </tr>
                  <tr>
                    <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                      Enquiry Ref & date :
                    </td>
                    <td style={{border: '1px solid black'}}>
                      {selectedQuotation.enquiry_ref || ''}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div style={{marginTop: '20px'}} className="subject">
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <tbody>
                <tr>
                  <td style={{
                    border: '1px solid black', 
                    width: '100px', 
                    backgroundColor: '#d9e1f2', 
                    fontWeight: 'bold'
                  }}>Subject</td>
                  <td style={{border: '1px solid black'}} colSpan="7">
                    {selectedQuotation.subject || ''}
                  </td>
                </tr>

                <tr style={{height:'20px'}}>
                  <td style={{
                    border: '1px solid black', 
                    backgroundColor: 'white', 
                    fontWeight: 'bold'
                  }} colSpan="8"></td>
                </tr>
                
                <tr>
                  <td style={{
                    border: '1px solid black', 
                    backgroundColor: '#d9e1f2', 
                    fontWeight: 'bold'
                  }} colSpan="8">1. Quotation</td>
                </tr>
                
                <tr>
                  <th style={{border: '1px solid black', backgroundColor: '#d9e1f2'}}>Sl No.</th>
                  <th style={{border: '1px solid black', backgroundColor: '#d9e1f2'}}>Sample / Activity</th>
                  <th style={{border: '1px solid black', backgroundColor: '#d9e1f2'}}>Description</th>
                  <th style={{border: '1px solid black', backgroundColor: '#d9e1f2'}}>Specification</th>
                  <th style={{border: '1px solid black', backgroundColor: '#d9e1f2'}}>Qty</th>
                  <th style={{border: '1px solid black', backgroundColor: '#d9e1f2'}}>Unit</th>
                  <th style={{border: '1px solid black', backgroundColor: '#d9e1f2'}}>Unit Rate in Rs.</th>
                  <th style={{border: '1px solid black', backgroundColor: '#d9e1f2'}}>Total cost in Rs.</th>
                </tr>

                {selectedQuotation.items?.map((item, index) => (
                  <tr key={index}>
                    <td style={{border: '1px solid black'}}>{index + 1}</td>
                    <td style={{border: '1px solid black'}}>{item.sample || ''}</td>
                    <td style={{border: '1px solid black'}}>{item.description || ''}</td>
                    <td style={{border: '1px solid black'}}>{item.specification || ''}</td>
                    <td style={{border: '1px solid black'}}>{item.qty || ''}</td>
                    <td style={{border: '1px solid black'}}>{item.unit || ''}</td>
                    <td style={{border: '1px solid black'}}>
                      {item.unit_rate ? item.unit_rate.toLocaleString() : ''}
                    </td>
                    <td style={{border: '1px solid black'}}>
                      {item.total_cost ? item.total_cost.toLocaleString() : ''}
                    </td>
                  </tr>
                ))}
                
                <tr>
                  <td colSpan="7" style={{border: '1px solid black', textAlign: 'right', fontWeight: 'bold'}}>
                    Total
                  </td>
                  <td style={{border: '1px solid black'}}>
                    {totalAmount.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="activity">
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <tbody>
                {[1, 2, 3, 4, 5].map(num => {
                  const note = selectedQuotation[`activity_note_${num}`];
                  if (!note) return null;
                  return (
                    <tr key={num}>
                      <td style={{
                        border: '1px solid black',
                        backgroundColor: num === 1 ? '#d9e1f2' : 'white',
                        width: '140px',
                        fontWeight: 'bold',
                        textAlign: 'right'
                      }}>
                        {num === 1 ? 'Activity note : 1' : num}
                      </td>
                      <td style={{border: '1px solid black'}}>
                        {note}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <tbody>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    backgroundColor: '#d9e1f2',
                    width: '120px',
                    fontWeight:'bold'
                  }}>2. Payment</td>
                  <td style={{border: '1px solid black'}}>
                    {selectedQuotation.payment || ''}
                  </td>
                </tr>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    backgroundColor: '#d9e1f2',
                    fontWeight:'bold',
                    width:'140px'
                  }}>3. Delivery period :</td>
                  <td style={{border: '1px solid black'}}>
                    {selectedQuotation.delivery_period || ''}
                  </td>
                </tr>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    backgroundColor: '#d9e1f2',
                    fontWeight:'bold'
                  }}>4. Scope of work</td>
                  <td style={{border: '1px solid black'}}></td>
                </tr>
              </tbody>
            </table>

            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <tbody>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    backgroundColor: '#d9e1f2',
                    width: '140px',
                    fontWeight:'bold',
                    textAlign:'right'
                  }}>Note : 1</td>
                  <td style={{border: '1px solid black'}}></td>
                </tr>
                <tr>
                  <td style={{border: '1px solid black', textAlign:'right', fontWeight:'bold'}}>2</td>
                  <td style={{border: '1px solid black'}}></td>
                </tr>
                <tr>
                  <td style={{border: '1px solid black', textAlign:'right', fontWeight:'bold'}}>3</td>
                  <td style={{border: '1px solid black'}}></td>
                </tr>
                <tr>
                  <td style={{border: '1px solid black', textAlign:'right', fontWeight:'bold'}}>4</td>
                  <td style={{border: '1px solid black'}}></td>
                </tr>
              </tbody>
            </table>

            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <tbody>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    backgroundColor: '#d9e1f2',
                    width: '140px',
                    fontWeight:'bold'
                  }}>5. Place of work :</td>
                  <td style={{border: '1px solid black'}}>
                    {selectedQuotation.place_of_work || ''}
                  </td>
                </tr>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    backgroundColor: '#d9e1f2',
                    fontWeight:'bold'
                  }}>6. OT Charges :</td>
                  <td style={{border: '1px solid black'}}>
                    {selectedQuotation.ot_charges || ''}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{marginTop: '20px'}} className="ood">
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <tbody>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    padding: '5px',
                    textAlign: 'center',
                    backgroundColor: '#e3dcc8',
                    fontWeight: 'bold'
                  }}>
                    For OOD Only (onsite Assighnment)
                  </td>
                </tr>
              </tbody>
            </table>

            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <tbody>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    width: '140px',
                    backgroundColor: '#d9e1f2',
                    fontWeight: 'bold'
                  }}>
                    7. Terms & Conditions :
                  </td>
                  <td style={{
                    border: '1px solid black',
                    padding: '5px',
                    textAlign: 'center'
                  }}>
                    {selectedQuotation.terms_conditions_1 || ''}
                  </td>
                  <td style={{
                    border: '1px solid black',
                    padding: '5px',
                    textAlign: 'center'
                  }}>
                    {selectedQuotation.terms_conditions_2 || ''}
                  </td>
                </tr>
                <tr>
                  <td style={{
                    border: '1px solid black',
                    backgroundColor: '#d9e1f2',
                    fontWeight: 'bold'
                  }}>
                    8. No. of person/s visiting
                  </td>
                  <td style={{
                    border: '1px solid black',
                    padding: '5px',
                    textAlign: 'center'
                  }}>
                    NA
                  </td>
                  <td style={{
                    border: '1px solid black',
                    padding: '5px',
                    textAlign: 'center'
                  }}>
                    (for Outstation Assighnment only)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{marginTop: '60px', display: 'flex', justifyContent: 'space-between', padding: '0 20px'}}>
            <div style={{textAlign: 'center'}}>
              <div style={{color: '#FF00FF', fontWeight: 'bold'}}>KHUSHBOO</div>
              <div>Officer Incharge</div>
            </div>
          </div>

          <div style={{marginTop: '50px', marginLeft:'20px'}}>
            <div>CH ( PP & BD)</div>
          </div>
        </div>
      </Modal>
    );
  };

  return (
    <>
      <Card
        style={{
          maxWidth: "100%",
          margin: "0",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <Title level={4} style={{ margin: 0, color: "#1890ff" }}>
              <CheckCircleOutlined /> Quotation Authorization
            </Title>
            <Text type="secondary" style={{ fontSize: 14, marginTop: 4, display: 'block' }}>
              Total: {filteredQuotations.length} quotation{filteredQuotations.length !== 1 ? 's' : ''}
            </Text>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Select
              value={filterStatus}
              onChange={handleFilterChange}
              style={{ width: 200 }}
              suffixIcon={<FilterOutlined />}
            >
              <Option value="all">All</Option>
              <Option value="pending">Pending (New Data)</Option>
              <Option value="approved">Approved</Option>
              <Option value="rejected">Rejected</Option>
            </Select>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchQuotations}
              loading={loading}
            >
              Refresh
            </Button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Spin size="large" />
          </div>
        ) : filteredQuotations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <CheckCircleOutlined style={{ fontSize: 64, color: '#d9d9d9' }} />
            <Title level={5} style={{ marginTop: 16, color: '#8c8c8c' }}>
              No {filterStatus === 'all' ? '' : filterStatus} quotations available
            </Title>
            <Text type="secondary">
              {filterStatus === 'all' 
                ? 'No quotations found in the system'
                : filterStatus === 'pending' 
                ? 'New quotations requiring authorization will appear here'
                : `No ${filterStatus} quotations found`}
            </Text>
          </div>
        ) : (
          <Table
            columns={authorizationColumns}
            dataSource={filteredQuotations}
            pagination={{
              pageSize: 10,
              showTotal: (total) => `Total ${total} quotations`
            }}
            bordered
            scroll={{ x: 1200 }}
          />
        )}
      </Card>
      
      {renderQuotationModal()}
    </>
  );
};

export default QuotationAuthorization;