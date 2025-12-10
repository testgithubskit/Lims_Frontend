import React, { useState, useEffect } from 'react';
import { Card, Typography, Button, Table, Tag, Spin, Modal, message, Select } from 'antd';
import { HistoryOutlined, ReloadOutlined, EyeOutlined, FilterOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Text } = Typography;
const { Option } = Select;
const API_BASE_URL = 'http://localhost:8000/api';

const Reports = () => {
  const [loading, setLoading] = useState(false);
  const [quotations, setQuotations] = useState([]);
  const [filteredQuotations, setFilteredQuotations] = useState([]);
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [isQuotationModalVisible, setIsQuotationModalVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState('total');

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
    } catch (error) {
      message.error('Failed to fetch quotations');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filterQuotationsByStatus = () => {
    if (filterStatus === 'total') {
      setFilteredQuotations(quotations);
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
      setIsQuotationModalVisible(true);
    } catch (error) {
      message.error('Failed to fetch quotation details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const reportsColumns = [
    {
      title: 'Sl.No',
      dataIndex: 'id',
      width: 80,
      align: 'center'
    },
    {
      title: 'Date',
      dataIndex: 'date',
      width: 120
    },
    {
      title: 'Customer Details',
      dataIndex: 'customer_details',
      width: 300,
      ellipsis: true
    },
    {
      title: 'Contact Person',
      dataIndex: 'contact_person',
      width: 150
    },
    {
      title: 'Subject',
      dataIndex: 'subject',
      width: 300,
      ellipsis: true
    },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 120,
      render: (status) => {
        let color = 'default';
        if (status === 'Approved') color = 'green';
        else if (status === 'Rejected') color = 'red';
        else if (status === 'Pending') color = 'gold';
        return <Tag color={color}>{status}</Tag>;
      }
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      width: 150,
      ellipsis: true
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
        open={isQuotationModalVisible}
        onCancel={() => {
          setIsQuotationModalVisible(false);
          setSelectedQuotation(null);
        }}
        width={1050}
        footer={[]}
        className="quotation-modal"
      >
        <div style={{height:'100%', width:'900px', border:'1px solid black', padding:'20px', margin: '0 auto'}}>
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
              <div style={{color: 'blue', fontWeight: 'bold'}}>K.NIRANJAN REDDY</div>
              <div>CH ( MNTM )</div>
            </div>
            
            <div style={{textAlign: 'center'}}>
              <div style={{color: '#00B0F0', fontWeight: 'bold'}}>YATHISHKUMAR G</div>
              <div>Prepared by</div>
            </div>
            
            <div style={{textAlign: 'center'}}>
              <div style={{color: '#FF00FF', fontWeight: 'bold'}}>KHUSHBOO</div>
              <div>Officer Incharge</div>
            </div>
          </div>

          <div style={{marginTop: '50px', marginLeft:'20px'}}>
            <div>CH ( PP & BD)</div>
          </div>
        </div>

        <style>{`
          @media print {
            .quotation-modal .ant-modal-header,
            .quotation-modal .ant-modal-footer {
              display: none !important;
            }
            .quotation-modal .ant-modal-body {
              padding: 0 !important;
            }
          }
        `}</style>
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
          <Title level={4} style={{ margin: 0, color: "#1890ff" }}>
            <HistoryOutlined /> Quotation History & Reports
          </Title>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Select
              value={filterStatus}
              onChange={handleFilterChange}
              style={{ width: 180 }}
              suffixIcon={<FilterOutlined />}
            >
              <Option value="total">Total (All)</Option>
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
            <HistoryOutlined style={{ fontSize: 64, color: '#d9d9d9' }} />
            <Title level={5} style={{ marginTop: 16, color: '#8c8c8c' }}>
              No {filterStatus === 'total' ? 'reports' : filterStatus} quotations available
            </Title>
            <Text type="secondary">
              {filterStatus === 'total' 
                ? 'Generated quotations will appear here'
                : `No ${filterStatus} quotations found`}
            </Text>
          </div>
        ) : (
          <Table
            columns={reportsColumns}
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

export default Reports;