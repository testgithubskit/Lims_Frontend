import React, { useRef } from 'react';
import { Modal, Button, message } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';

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

const QuotationModal = ({ visible, onCancel, quotationData }) => {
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

  if (!quotationData) return null;

  const totalAmount = quotationData.items?.reduce((sum, item) => sum + (item.total_cost || 0), 0) || 0;

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onCancel}
      width={1050}
      footer={[
        <Button key="print" type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>
          Print
        </Button>,
        <Button key="close" onClick={onCancel}>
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
                  {quotationData.centre || ''}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: "bold", backgroundColor: "#d9e1f2", padding: "5px", border: "1px solid black" }}>
                  Lab :
                </td>
                <td style={{fontWeight: "bold", padding: "5px", border: "1px solid black" }}>
                  {quotationData.lab || ''}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: "bold", backgroundColor: "#d9e1f2", padding: "5px", border: "1px solid black" }}>
                  Enq No. :
                </td>
                <td style={{ padding: "5px", border: "1px solid black" }}>
                  {quotationData.enq_no || ''}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: "bold", backgroundColor: "#d9e1f2", padding: "5px", border: "1px solid black" }}>
                  Date:
                </td>
                <td style={{ padding: "5px", border: "1px solid black" }}>
                  {quotationData.date || ''}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="details">
          <div style={{ display: 'flex'}}>
            <div style={{width: '400px', border: '1px solid black', padding: '10px'}}>
              {quotationData.customer_details || ''}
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
                      {quotationData.contact_person || ''}
                    </td>
                  </tr>
                  <tr>
                    <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                      Designation :
                    </td>
                    <td style={{border: '1px solid black'}}>
                      {quotationData.designation || ''}
                    </td>
                  </tr>
                  <tr>
                    <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                      Department :
                    </td>
                    <td style={{border: '1px solid black'}}>
                      {quotationData.department || ''}
                    </td>
                  </tr>
                  <tr>
                    <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                      Mobile number :
                    </td>
                    <td style={{border: '1px solid black'}}>
                      {quotationData.mobile_number || ''}
                    </td>
                  </tr>
                  <tr>
                    <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                      Phone number :
                    </td>
                    <td style={{border: '1px solid black'}}>
                      {quotationData.phone_number || ''}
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
                    {quotationData.customer_code || ''}
                  </td>
                </tr>
                <tr>
                  <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                    GST Details :
                  </td>
                  <td style={{border: '1px solid black'}}>
                    {quotationData.gst_details || ''}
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
                    {quotationData.email_id || ''}
                  </td>
                </tr>
                <tr>
                  <td style={{border: '1px solid black', backgroundColor:'#d9e1f2', fontWeight:'bold'}}>
                    Enquiry Ref & date :
                  </td>
                  <td style={{border: '1px solid black'}}>
                    {quotationData.enquiry_ref || ''}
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
                  {quotationData.subject || ''}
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

              {quotationData.items?.map((item, index) => (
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
                const note = quotationData[`activity_note_${num}`];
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
                  {quotationData.payment || ''}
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
                  {quotationData.delivery_period || ''}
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
                  {quotationData.place_of_work || ''}
                </td>
              </tr>
              <tr>
                <td style={{
                  border: '1px solid black',
                  backgroundColor: '#d9e1f2',
                  fontWeight:'bold'
                }}>6. OT Charges :</td>
                <td style={{border: '1px solid black'}}>
                  {quotationData.ot_charges || ''}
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
                  {quotationData.terms_conditions_1 || ''}
                </td>
                <td style={{
                  border: '1px solid black',
                  padding: '5px',
                  textAlign: 'center'
                }}>
                  {quotationData.terms_conditions_2 || ''}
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
    </Modal>
  );
};

export default QuotationModal;