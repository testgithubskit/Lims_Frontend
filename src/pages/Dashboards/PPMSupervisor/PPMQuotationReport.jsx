import React from 'react';

// Import images from assets folder
import cmtiLogo from '../../../assets/cmti.webp';
import qrCode from '../../../assets/qr.png';
import signature from '../../../assets/signature.png';

const PPMQuotationReport = ({ quotationData }) => {
  // Helper function to convert number to words
  const numberToWords = (num) => {
    if (num === 0) return "Zero";
    
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const teens = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    
    const convertChunk = (n) => {
      if (n === 0) return "";
      if (n < 10) return ones[n];
      if (n < 20) return teens[n - 10];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + ones[n % 10] : "");
      return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 !== 0 ? " " + convertChunk(n % 100) : "");
    };
    
    if (num < 1000) return convertChunk(num);
    if (num < 100000) {
      return convertChunk(Math.floor(num / 1000)) + " Thousand" + 
             (num % 1000 !== 0 ? " " + convertChunk(num % 1000) : "");
    }
    return convertChunk(Math.floor(num / 100000)) + " Lakh" + 
           (num % 100000 !== 0 ? " " + numberToWords(num % 100000) : "");
  };

  const totalAmount = quotationData.items?.reduce((sum, item) => sum + (item.total_cost || 0), 0) || 0;

  return (
    <div id="ppm-quotation-print">
      {/* PAGE 1 */}
      <div className="print-page">
        {/* Logo - Right aligned with exact positioning */}
        <img 
          style={{ paddingLeft: '410px', marginBottom: '5px' }} 
          src={cmtiLogo} 
          alt="CMTI Logo"
          onError={(e) => {
            e.target.onerror = null;
            e.target.style.display = 'none';
            console.error('Logo image failed to load');
          }}
        />
        
        <h2 style={{ textAlign: 'center', fontSize: '20px', fontWeight: 'bold', margin: '3px 0' }}>
          Quotation
        </h2>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', margin: '3px 0' }}>
          <p style={{ fontWeight: 'bold', fontSize: '15px', margin: 0 }}>
            Quotation No. : {quotationData.quotation_no}
          </p>
          <p style={{ fontWeight: 'bold', fontSize: '15px', margin: 0 }}>
            Date: {quotationData.date}
          </p>
        </div>

        {/* Customer Details Header */}
        <p style={{ fontWeight: 'bold', fontSize: '15px', margin: '3px 0' }}>
          Customer Details
        </p>

        {/* Customer Details Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid black', fontSize: '13px' }}>
          <tbody>
            <tr>
              <td rowSpan="5" style={{ border: '1px solid black', padding: '5px', width: '50%', verticalAlign: 'top' }}>
                {quotationData.customer_details}
              </td>
              <td style={{ border: '1px solid black', padding: '5px', width: '25%' }}>Contact Person</td>
              <td style={{ border: '1px solid black', padding: '5px', width: '25%' }}>{quotationData.contact_person}</td>
            </tr>
            <tr>
              <td style={{ border: '1px solid black', padding: '5px' }}>Designation</td>
              <td style={{ border: '1px solid black', padding: '5px' }}>{quotationData.designation}</td>
            </tr>
            <tr>
              <td style={{ border: '1px solid black', padding: '5px' }}>Department</td>
              <td style={{ border: '1px solid black', padding: '5px' }}>{quotationData.department}</td>
            </tr>
            <tr>
              <td style={{ border: '1px solid black', padding: '5px' }}>Mobile Number</td>
              <td style={{ border: '1px solid black', padding: '5px' }}>{quotationData.mobile_number}</td>
            </tr>
            <tr>
              <td style={{ border: '1px solid black', padding: '5px' }}>Phone Number</td>
              <td style={{ border: '1px solid black', padding: '5px' }}>{quotationData.phone_number}</td>
            </tr>
          </tbody>
        </table>

        <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid black', fontSize: '13px', marginTop: '0' }}>
          <tbody>
            <tr>
              <td style={{ border: '1px solid black', padding: '5px', width: '20%' }}>Customer Code</td>
              <td style={{ border: '1px solid black', padding: '5px', width: '30%' }}>{quotationData.customer_code}</td>
              <td style={{ border: '1px solid black', padding: '5px', width: '20%' }}>E-mail ID</td>
              <td style={{ border: '1px solid black', padding: '5px', width: '30%' }}>
                <a href={`mailto:${quotationData.email_id}`} style={{ color: 'blue', textDecoration: 'underline' }}>{quotationData.email_id}</a>
              </td>
            </tr>
            <tr>
              <td style={{ border: '1px solid black', padding: '5px' }}>GST Details</td>
              <td style={{ border: '1px solid black', padding: '5px' }}>{quotationData.gst_details}</td>
              <td style={{ border: '1px solid black', padding: '5px' }}>Enquiry Ref & Date</td>
              <td style={{ border: '1px solid black', padding: '5px' }}>{quotationData.enquiry_ref}</td>
            </tr>
          </tbody>
        </table>
        
        <p style={{ padding: '3px', fontWeight: 'bold', fontSize: '15px', margin: '3px 0' }}>
          Subject : {quotationData.subject}
        </p>
        
        <p style={{ padding: '3px', fontSize: '12px', margin: '3px 0' }}>
          Dear sir/madam,<br/>
          We thank you for your enquiry. We are pleased to inform you that we will take up the under mentioned work as per our following Terms & Conditions.
        </p>
        
        <p style={{ padding: '3px', fontWeight: 'bold', fontSize: '15px', margin: '3px 0' }}>1. Quotation</p>

        <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid black', fontSize: '14px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f0f0f0' }}>
              <th style={{ border: '1px solid black', padding: '5px' }}>Sl. No.</th>
              <th style={{ border: '1px solid black', padding: '5px' }}>Sample / Activity</th>
              <th style={{ border: '1px solid black', padding: '5px' }}>Specification</th>
              <th style={{ border: '1px solid black', padding: '5px' }}>HSN / SAC Code</th>
              <th style={{ border: '1px solid black', padding: '5px' }}>Qty</th>
              <th style={{ border: '1px solid black', padding: '5px' }}>Unit</th>
              <th style={{ border: '1px solid black', padding: '5px' }}>Unit Rate</th>
              <th style={{ border: '1px solid black', padding: '5px' }}>Total cost in Rs.</th>
            </tr>
          </thead>
          <tbody>
            {quotationData.items?.map((item, index) => (
              <tr key={index}>
                <td style={{ border: '1px solid black', padding: '5px', textAlign: 'center' }}>
                  {index + 1}
                </td>
                <td style={{ border: '1px solid black', padding: '5px' }}>
                  {item.sample}
                </td>
                <td style={{ border: '1px solid black', padding: '5px', textAlign: 'center' }}>
                  {item.specification}
                </td>
                <td style={{ border: '1px solid black', padding: '5px', textAlign: 'center' }}>
                  {item.hsn_sac_code}
                </td>
                <td style={{ border: '1px solid black', padding: '5px', textAlign: 'center' }}>
                  {item.qty}
                </td>
                <td style={{ border: '1px solid black', padding: '5px', textAlign: 'center' }}>
                  {item.unit}
                </td>
                <td style={{ border: '1px solid black', padding: '5px', textAlign: 'center' }}>
                  {item.unit_rate}
                </td>
                <td style={{ border: '1px solid black', padding: '5px', textAlign: 'center' }}>
                  {item.total_cost}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid black', fontSize: '14px', marginTop: '0' }}>
          <tbody>
            <tr>
              <td style={{ border: '1px solid black', padding: '5px', textAlign: 'right', fontWeight: 'bold' }}>
                <span style={{ paddingRight: '70px' }}>Total</span>
                {totalAmount}
              </td>
            </tr>
            <tr>
              <td style={{ border: '1px solid black', padding: '5px', textAlign: 'right', fontWeight: 'bold' }}>
                Amount in words : Rupees {numberToWords(Math.round(totalAmount))} Only
              </td>
            </tr>
          </tbody>
        </table>
        
        <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid black', fontSize: '12px', marginTop: '0' }}>
          <tbody>
            <tr>
              <td style={{ border: '1px solid black', padding: '5px' }}>
                <strong>Goods & Service Tax : </strong>In addition to the above charges GST will be charged as applicable at the time of billing<br/>
                <strong>CMTI GST NO.: 29AAATC2085K1ZJ</strong>
              </td>
            </tr>
          </tbody>
        </table>
        
        <p>
          <span style={{ padding: '5px', fontWeight: 'bold', fontSize: '13px' }}>Activity Note:</span>
          <span style={{ fontSize: '12px' }}> {quotationData.activity_note || '1. Quoted price are for each qty.'} </span>
        </p>
       
        <table style={{ fontSize: '14px', lineHeight: '1' }}>
          <tbody>
            <tr>
              <td style={{ padding: '2px', fontWeight: 'bold', verticalAlign: 'top' }}>2. Place of Work:</td>
              <td style={{ padding: '2px' }}>{quotationData.place_of_work}</td>
            </tr>
            <tr>
              <td style={{ padding: '2px', fontWeight: 'bold', verticalAlign: 'top' }}>3. Scope of Work:</td>
              <td style={{ padding: '2px' }}>{quotationData.scope_of_work}</td>
            </tr>
            <tr>
              <td style={{ padding: '2px', fontWeight: 'bold', verticalAlign: 'top' }}>4. Validity Period:</td>
              <td style={{ padding: '2px' }}>The rates quoted above are valid up to {quotationData.validity_period}</td>
            </tr>
            <tr>
              <td style={{ padding: '2px', fontWeight: 'bold', verticalAlign: 'top' }}>5. Payment Terms:</td>
              <td style={{ padding: '2px' }}>100% Payment before collection of item and report.</td>
            </tr>
            <tr>
              <td style={{ padding: '2px', fontWeight: 'bold', verticalAlign: 'top' }}>6. Delivery Period:</td>
              <td style={{ padding: '2px' }}>{quotationData.delivery_period}</td>
            </tr>
          </tbody>
        </table>

        {/* Footer */}
        <div className="footer" style={{ marginTop: '15px' }}>
          <div style={{ fontWeight: 'bold', fontSize: '13px' }}>CMTI</div>
          <div style={{ fontWeight: 'bold' }}>Embassy Signet, Benguluru, Karnataka 560103</div>
          <div style={{ marginTop: '5px' }}>
            Tel.: 91-80-22188233 / 300, E-mail: cmti@cmti.res.in / ppm@cmti.res.in, Fax: 91-80-23370428, Website: www.lstigrinnotech.res.in
          </div>
        </div>
      </div>

      {/* PAGE 2 */}
      <div className="print-page" style={{ paddingTop: '5px' }}>
        {/* Logo - Right aligned */}
        <div style={{ textAlign: 'right', marginBottom: '10px' }}>
          <img 
            src={cmtiLogo} 
            alt="CMTI Logo"
            style={{ width: '150px', height: 'auto' }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = 'none';
            }}
          />
        </div>
            
        <div style={{ padding: '5px', fontSize: '13px', lineHeight: '1.2' }}>
          <p style={{ fontWeight: 'bold', fontSize: '13px', margin: '0 0 5px 0', padding: '0' }}>
            7. Terms and conditions:
          </p>
          <div style={{ paddingLeft: '20px', fontSize: '11px', margin: '0' }}>
            <p style={{ margin: '2px 0' }}>
              <strong>I.</strong> Please note that customers have to make their own arrangement at their cost to deliver the item & collect it back after completion of work from CMTI.
            </p>
            <p style={{ margin: '2px 0' }}>
              <strong>II.</strong> For safety of items/samples we insist items/samples are to be handed over to CMTI and collected it back in-person.
            </p>
            <p style={{ margin: '2px 0' }}>
              <strong>III.</strong> In case you insist that the items/ samples after the work to be dispatched by courier, we can do so AT YOUR RISK ON TO PAY BASIS WITH RELEVANT DOCUMENTS and CMTI will not be held responsible for any damages that may occur during transit.
            </p>
            <p style={{ margin: '2px 0' }}>
              <strong>IV.</strong> We are accredited by NABL for calibration/Testing of instruments / masters as per our scope of accreditation. The accreditation is on the basis of its compliance to NABL Criteria based on ISO/IEC 17025: 2017. All the measurements are traceable to National/International Standards. Details of scope of accreditation is available in www.cmti.res.in
            </p>
          </div>
          
          <p style={{ fontWeight: 'bold', fontSize: '13px', margin: '3px 0 0 0', padding: '0' }}>
            8. Governing Law and Dispute Resolution:
          </p>
          <p style={{ fontSize: '11px', margin: '2px 0', marginLeft: '20px' }}>
            This contract/order shall be governed by and construed in accordance with the laws of India, without reference to its conflict of laws provisions. The Parties agree that any disputes arising out of or in relation to this contract shall be first attempted to be resolved mutually between the Parties, failing which, such dispute shall be finally referred to arbitration to be conducted in accordance with Arbitration and Conciliation Act, 1996 as amended till date ("Rules"). The arbitration shall be held in Bengaluru, India and shall be conducted in English language by one arbitrator, appointed by both the Parties in accordance with said Rules. If parties fail to appoint a single arbitrator, then a panel of 3 is constituted, whereby each of the parties will appoint the third arbitrator, as a contingency measure. The decision of such arbitrator/s shall be final and binding on the Parties and judgment thereon may be entered in any court of competent jurisdiction. The Governing law for the purpose of this offer shall be India.
          </p>
          
          <p style={{ fontWeight: 'bold', fontSize: '13px', margin: '3px 0 0 0', padding: '0' }}>
            9. Jurisdiction:
          </p>
          <p style={{ fontSize: '11px', margin: '2px 0', marginLeft: '20px' }}>
            This contract shall be deemed to have been concluded in Bangalore for all purposes and therefore only courts of Bangalore shall have jurisdiction for the purpose of any adjudication in case of disputes and differences remain unsolved in spite of arbitration.
          </p>
          
          <p style={{ fontSize: '11px', margin: '5px 0 2px 0', marginLeft: '20px' }}>
            If you need any information/clarification please feel free to contact <strong>Mrs. Khushboo, Scientist-D, GH., C-MMTM Dept., Email id: metrologylab@cmti.res.in, Phone No.: 080-22188392, Fax No.: 080-23370428</strong>
          </p>
          
          <p style={{ fontSize: '11px', margin: '2px 0', marginLeft: '20px' }}>
            Please ensure to quote the Quotation No. and date in your Purchase Order for immediate action. We welcome you to utilize our facilities for your needs and we assure you the best of our services.
          </p>
        </div>

        {/* Signature Section */}
        <div style={{ marginTop: '10px', fontSize: '13px', padding: '5px' }}>
          <p style={{ margin: '2px 0' }}>Thanking you,</p>
          <p style={{ margin: '10px 0 2px 0' }}>Yours faithfully,</p>
          <p style={{ margin: '0' }}>For lstigrinnotech</p>
          
          <div style={{ display: 'flex', marginTop: '10px', justifyContent: 'space-between' }}>
            <div style={{ width: '50%' }}>
              <div style={{ display: 'flex', gap: '80px' }}>
                <img 
                  src={signature} 
                  alt="Signature" 
                  style={{ width: '100px', height: '80px' }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.alt = 'Signature';
                    e.target.style.border = '1px dashed #ccc';
                  }}
                />
                <img 
                  src={cmtiLogo} 
                  alt="CMTI Logo"
                  style={{ width: '150px', height: '80px' }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.alt = 'CM';
                    e.target.style.border = '1px dashed #ccc';
                  }}
                />
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '270px' }}>
            <div style={{ marginTop: '10px' }}>
              <p style={{ margin: '5px 0' }}>KUSUMA.A</p>
              <p style={{ margin: '3px 0' }}>Office Superintendent I</p>
              <p style={{ margin: '3px 0' }}>Project Planning & Business Development</p>
              <p style={{ fontWeight: 'bold', margin: '5px 0' }}>lstigrinnotech Bank Details:</p>
              <div style={{ fontSize: '13px', lineHeight: '1.6' }}>
                <div>Bank Name: State Bank of India</div>
                <div>A/c No.: 10521852015</div>
                <div>IFS Code: SBIN0803297</div>
                <div>Branch: Yeshwanthpura</div>
              </div>
            </div>
            <div>
              <img 
                src={qrCode} 
                alt="QR Code" 
                style={{ width: '200px', height: '180px' }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.alt = 'QR Code';
                  e.target.style.border = '1px dashed #ccc';
                }}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="footer">
          <div style={{ fontWeight: 'bold', fontSize: '13px' }}>CMTI</div>
          <div style={{ fontWeight: 'bold' }}>Embassy Signet, Benguluru, Karnataka 560103</div>
          <div style={{ marginTop: '5px' }}>
            Tel.: 91-80-22188233 / 300, E-mail: cmti@cmti.res.in / ppm@cmti.res.in, Fax: 91-80-23370428, Website: www.lstigrinnotech.res.in
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        #ppm-quotation-print {
          max-width: 100%;
          margin: 0 auto;
          background: white;
        }

        .print-page {
          width: 100%;
          max-width: 1100px;
          min-height: 990px;
          padding: 10px;
          margin: 0 auto 20px;
          border: 1px solid #ddd;
          box-sizing: border-box;
          background: white;
          font-family: Arial, sans-serif;
          position: relative;
        }

        .footer {
          margin-top: 30px;
          border-top: 1px solid #000;
          text-align: center;
          padding: 10px 0;
          font-size: 12px;
        }

        @media print {
          @page {
            size: A4;
            margin: 15mm;
          }
          
          body {
            margin: 0;
            padding: 0;
          }

          #ppm-quotation-print {
            max-width: 100%;
            margin: 0;
          }
          
          .print-page {
            width: 100%;
            min-height: auto;
            padding: 0;
            margin: 0;
            border: none;
            page-break-after: always;
            page-break-inside: avoid;
            box-sizing: border-box;
          }
          
          .print-page:last-child {
            page-break-after: auto;
          }

          table {
            page-break-inside: avoid;
            border-collapse: collapse !important;
          }

          .footer {
            margin-top: 30px;
            position: static;
          }

          /* Force borders to print */
          table, th, td {
            border: 1px solid black !important;
            border-collapse: collapse !important;
          }
          
          table {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            color-adjust: exact;
          }
        }

        @media screen {
          .print-page {
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
          }
        }
      `}</style>
    </div>
  );
};

export default PPMQuotationReport;