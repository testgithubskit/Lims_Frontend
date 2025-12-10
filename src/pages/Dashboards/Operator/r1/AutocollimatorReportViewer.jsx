import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Spin } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';

const AutocollimatorReportViewer = ({ visible, onClose, calibrationId, poNumber }) => {
  const [loading, setLoading] = useState(false);
  const [calibrationData, setCalibrationData] = useState(null);

  useEffect(() => {
    if (visible && calibrationId) {
      fetchCalibrationData();
    }
  }, [visible, calibrationId]);

  const fetchCalibrationData = async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      
      const response = await fetch(`${API_URL}/api/autocollimator/calibrations/${calibrationId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch calibration data');
      }
      
      const data = await response.json();
      setCalibrationData(data);
    } catch (error) {
      console.error('Error fetching calibration data:', error);
      message.error('Failed to load calibration report');
    } finally {
      setLoading(false);
    }
  };

  

  const PRINT_STYLES = `
    html, body { margin: 0; padding: 0; background: #fff; }
    #calibration-report-content { background: #fff; padding: 0; }
    .report-page { width: 210mm; min-height: 297mm; padding: 40mm 18mm 12mm 18mm; margin: 0 auto 20px; background: #fff; box-sizing: border-box; font-family: 'Verdana', sans-serif; }
    .page-content { width: 100%; height: 100%; }
    @media print {
      body { background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .report-page { width: 210mm; height: 297mm; padding: 40mm 18mm 12mm 18mm; margin: 0; box-shadow: none; page-break-after: always; }
      .report-page:last-child { page-break-after: auto; }
    }
    @page { size: A4; margin: 0; }
  `;

  const handleDownload = () => {
    const container = document.getElementById('calibration-report-content');
    if (!container) {
      message.error('Nothing to download');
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
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Autocollimator Report</title>
          <style>${PRINT_STYLES}</style>
        </head>
        <body>
          <div id="calibration-report-content">${container.innerHTML}</div>
        </body>
      </html>
    `);

    printWindow.document.close();

    const triggerPrint = () => {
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

  // Function to render the header with ULR and Certificate Table
  const renderHeader = (sheetNumber, totalSheets) => {
    return (
      <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
        <div style={{ fontSize: "13px", whiteSpace: "nowrap", marginRight: "10px", fontWeight: "normal", minWidth: "180px" }}>
          ULR No. {calibrationData?.ulr_number || 'N/A'}
        </div>
        <div
          style={{
            display: "inline-block",
            border: "1px solid black",
            textAlign: "left",
            flex: 1,
            fontSize: "13px",
          }}
        >
          <div style={{ display: "flex", borderBottom: "1px solid black", fontWeight: "bold" }}>
            <div style={{ padding: "4px 8px", whiteSpace: "nowrap" }}>
              CERTIFICATE NUMBER:
            </div>
            <div style={{ padding: "4px 8px" }}>{calibrationData?.certificate_number || 'N/A'}</div>
          </div>

          <div style={{ display: 'flex' }}>
            <div style={{ padding: '4px 8px', borderRight: '1px solid black', flex: 1, fontWeight: "bold" }}>
              DATE: {calibrationData?.report_issued_date || 'N/A'}
            </div>
            <div style={{ padding: '4px 8px', flex: 1, fontWeight: "bold" }}>
              Sheet: {sheetNumber} of {totalSheets}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Function to render calibration table
  const renderCalibrationTable = (items, startIndex = 0, axis = 'X') => {
    return (
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '2px solid black',
        marginBottom: '15px',
        fontSize: '13px'
      }}>
        <thead>
          <tr>
            <th rowSpan="2" style={{ border: '2px solid black', padding: '6px', textAlign: 'center', fontWeight: 'bold', width: '15%', background: '#f0f0f0' }}>
              Sl. No.
            </th>
            <th rowSpan="2" style={{ border: '2px solid black', padding: '6px', textAlign: 'center', fontWeight: 'bold', width: '35%', background: '#f0f0f0' }}>
              Nominal Angle
            </th>
            <th colSpan="2" style={{ border: '2px solid black', padding: '6px', textAlign: 'center', fontWeight: 'bold', background: '#f0f0f0' }}>
              Calibrated Values
            </th>
          </tr>
          <tr>
            <th style={{ border: '2px solid black', padding: '6px', textAlign: 'center', fontWeight: 'bold', background: '#f0f0f0' }}>
              + ve Direction
            </th>
            <th style={{ border: '2px solid black', padding: '6px', textAlign: 'center', fontWeight: 'bold', background: '#f0f0f0' }}>
              - ve Direction
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={`${axis}-${startIndex + idx}`}>
              <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center' }}>
                {startIndex + idx + 1}
              </td>
              <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center' }}>
                <span style={{ color: 'red', fontWeight: 'bold' }}>{item.nominal_angle}</span>
              </td>
              <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center' }}>
                <span style={{ color: 'red', fontWeight: 'bold' }}>{item.positive_direction}</span>
              </td>
              <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center' }}>
                <span style={{ color: 'red', fontWeight: 'bold' }}>{item.negative_direction}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  // Function to organize data into sheets with pagination
  const organizeDataIntoSheets = () => {
    if (!calibrationData) return { totalSheets: 1, sheets: [] };

    const MAX_TABLE_ROWS_PER_PAGE = 20;
    const sheets = [];
    
    const xAxisData = calibrationData.x_axis_calibrations || [];
    const yAxisData = calibrationData.y_axis_calibrations || [];
    
    let currentRowCount = 0;
    let currentSheet = {
      sheetNumber: 2,
      xAxisItems: [],
      yAxisItems: [],
      xAxisStartIndex: 0,
      yAxisStartIndex: 0,
      isFirstXAxisSheet: true,
      isFirstYAxisSheet: true,
      includeMethodSection: false
    };
    
    const availableRowsPerPage = MAX_TABLE_ROWS_PER_PAGE - 3;
    
    // Process X-Axis calibrations
    let xAxisProcessed = 0;
    if (xAxisData.length > 0) {
      currentRowCount += 3; // Title + table header rows
      
      while (xAxisProcessed < xAxisData.length && currentRowCount + 1 <= availableRowsPerPage) {
        currentSheet.xAxisItems.push(xAxisData[xAxisProcessed]);
        xAxisProcessed++;
        currentRowCount++;
      }
    }
    
    // Process Y-Axis calibrations
    let yAxisProcessed = 0;
    if (yAxisData.length > 0) {
      if (currentSheet.xAxisItems.length > 0) {
        currentRowCount += 1; // Spacing
      }
      currentRowCount += 3; // Title + table header rows
      
      while (yAxisProcessed < yAxisData.length && currentRowCount + 1 <= availableRowsPerPage) {
        currentSheet.yAxisItems.push(yAxisData[yAxisProcessed]);
        yAxisProcessed++;
        currentRowCount++;
      }
    }
    
    sheets.push(currentSheet);
    
    // Create additional sheets if needed
    while (xAxisProcessed < xAxisData.length || yAxisProcessed < yAxisData.length) {
      currentSheet = {
        sheetNumber: sheets.length + 2,
        xAxisItems: [],
        yAxisItems: [],
        xAxisStartIndex: xAxisProcessed,
        yAxisStartIndex: yAxisProcessed,
        isFirstXAxisSheet: false,
        isFirstYAxisSheet: false,
        includeMethodSection: false
      };
      
      currentRowCount = 0;
      
      if (xAxisProcessed < xAxisData.length) {
        currentRowCount += 3;
        while (xAxisProcessed < xAxisData.length && currentRowCount + 1 <= availableRowsPerPage) {
          currentSheet.xAxisItems.push(xAxisData[xAxisProcessed]);
          xAxisProcessed++;
          currentRowCount++;
        }
      }
      
      if (yAxisProcessed < yAxisData.length) {
        if (currentSheet.xAxisItems.length > 0) {
          currentRowCount += 1;
        }
        currentRowCount += 3;
        while (yAxisProcessed < yAxisData.length && currentRowCount + 1 <= availableRowsPerPage) {
          currentSheet.yAxisItems.push(yAxisData[yAxisProcessed]);
          yAxisProcessed++;
          currentRowCount++;
        }
      }
      
      sheets.push(currentSheet);
    }
    
    if (sheets.length > 0) {
      sheets[sheets.length - 1].includeMethodSection = true;
    }
    
    const totalSheets = sheets.length + 1;
    return { totalSheets, sheets };
  };

  // Render method section
  const renderMethodSection = () => {
    return (
      <div style={{ marginTop: '20px', fontSize: '13px', lineHeight: '1.6' }}>
        <p style={{ margin: '8px 0' }}>
          <strong>Method of Calibration:</strong> {calibrationData?.method_of_calibration || 
          "Calibration is carried out by placing the Double sided plane Mirror on the 1 meter bridge and by using Master Autocollimator."}
        </p>
        <p style={{ margin: '8px 0' }}>
          <strong>Note:</strong> {calibrationData?.note || 
          "Only Parameter requested by the customer has been calibrated."}
        </p>
        <p style={{ textAlign: 'center', margin: '15px 0' }}>---***---</p>
      </div>
    );
  };

  // Render content sheet
  const renderContentSheet = (sheet, sheetNumber, totalSheets) => {
    return (
      <div className="report-page" key={`sheet-${sheetNumber}`}>
        <div className="page-content">
          {renderHeader(sheetNumber, totalSheets)}
          
          <div style={{ textAlign: 'center', marginBottom: '15px', borderBottom: '1px solid #999', paddingBottom: '10px' }}>
            <p style={{ fontSize: '14px', fontWeight: 'normal', margin: 0, fontStyle: 'italic', color: 'blue' }}>
              (Autocollimator Analoge)
            </p>
          </div>
          
          <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px', marginTop: '15px' }}>
            {sheetNumber === 2 ? "Mechanical Calibration" : "Mechanical Calibration (Continued)"}
          </h3>
          
          {/* X-Axis Section */}
          {sheet.xAxisItems && sheet.xAxisItems.length > 0 && (
            <div style={{ marginBottom: '15px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '8px' }}>
                {sheet.isFirstXAxisSheet ? 
                  "I. Calibration of X-Axis:" : 
                  "I. Calibration of X-Axis: (Continued)"}
              </h4>
              {renderCalibrationTable(sheet.xAxisItems, sheet.xAxisStartIndex, 'X')}
            </div>
          )}
          
          {/* Y-Axis Section */}
          {sheet.yAxisItems && sheet.yAxisItems.length > 0 && (
            <div style={{ marginTop: '15px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '8px' }}>
                {sheet.isFirstYAxisSheet ? 
                  "II. Calibration of Y-Axis:" : 
                  "II. Calibration of Y-Axis: (Continued)"}
              </h4>
              {renderCalibrationTable(sheet.yAxisItems, sheet.yAxisStartIndex, 'Y')}
            </div>
          )}
          
          {sheet.includeMethodSection && renderMethodSection()}
        </div>
      </div>
    );
  };

  // Render cover sheet
  const renderCoverSheet = (totalSheets) => {
    return (
      <div className="report-page">
        <div className="page-content">
          {renderHeader(1, totalSheets)}

          {/* Customer Information Table */}
          <div style={{
            border: "1px solid black",
            padding: "8px",
            width: "100%",
            backgroundColor: "#ffffff",
            fontSize: "13px",
            marginBottom: '12px'
          }}>
            <table style={{ width: "100%", borderCollapse: "collapse", border: "none" }}>
              <tbody>
                <tr>
                  <td style={{ padding: "4px 0", width: "35%", textAlign: "left", border: "none", verticalAlign: "top", fontWeight: "normal" }}>
                    Name & Address of the Customer
                  </td>
                  <td style={{ width: "3%", textAlign: "center", border: "none", verticalAlign: "top" }}>:</td>
                  <td style={{ padding: "4px 0", width: "62%", textAlign: "left", border: "none" }}>
                    {calibrationData?.customer_details || 'N/A'}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "4px 0", fontWeight: "normal", textAlign: "left", border: "none", verticalAlign: "top" }}>
                    Description of the Item
                  </td>
                  <td style={{ textAlign: "center", border: "none", verticalAlign: "top" }}>:</td>
                  <td style={{ padding: "4px 0", textAlign: "left", border: "none" }}>
                    {calibrationData?.item_description || 'N/A'}
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "normal", padding: "4px 0", textAlign: "left", border: "none", verticalAlign: "top" }}>
                    Identification & SI. No.
                  </td>
                  <td style={{ textAlign: "center", border: "none", verticalAlign: "top" }}>:</td>
                  <td style={{ padding: "4px 0", textAlign: "left", border: "none" }}>
                    Id. No.: {calibrationData?.identification_number || 'N/A'} & SI No.: {calibrationData?.serial_number || 'N/A'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Additional Details */}
          <table style={{ width: "100%", borderCollapse: "collapse", border: "none", fontSize: '13px', lineHeight: '1.5' }}>
            <tbody>
              <tr>
                <td style={{ padding: "3px 0", width: "38%", textAlign: "left", border: "none", fontWeight: "normal", verticalAlign: "top" }}>
                  1. Customer's Reference
                </td>
                <td style={{ width: "3%", textAlign: "center", border: "none", verticalAlign: "top" }}>:</td>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal" }}>
                  D.C. No.: {calibrationData?.dc_number || 'N/A'}, Dated: {calibrationData?.dc_number_dated || 'N/A'} & P.O. No.: {calibrationData?.po_number || poNumber || 'N/A'}, Dated: {calibrationData?.po_number_dated || 'N/A'}.
                </td>
              </tr>
              <tr>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal" }}>
                  2. Date & Place of Calibration
                </td>
                <td style={{ textAlign: "center", border: "none" }}>:</td>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal" }}>
                  {calibrationData?.calibration_date || 'N/A'}, {calibrationData?.calibration_place || 'N/A'}.
                </td>
              </tr>
              <tr>
                <td colSpan="3" style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal", whiteSpace: 'normal', wordBreak: 'break-word' }}>
                  3. Equipment Used For Calibration & Traceability:
                </td>
              </tr>
              {(calibrationData?.equipment_details || []).map((equipment, index) => {
                const raw = typeof equipment === 'string' ? equipment : (equipment?.equipment_detail || '');
                const text = (raw || '').replace(/\r?\n/g, ' ').trim();
                return (
                  <tr key={index}>
                    <td colSpan="3" style={{ padding: "2px 0 2px 15px", textAlign: "left", border: "none", fontWeight: "normal", whiteSpace: 'normal', wordBreak: 'break-word', overflowWrap: 'normal' }}>
                      {String.fromCharCode(97 + index)}) {text}
                    </td>
                  </tr>
                );
              })}
              <tr>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal" }}>
                  4. Reference Document
                </td>
                <td style={{ textAlign: "center", border: "none" }}>:</td>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal" }}>
                  Based on IS: {calibrationData?.reference_document_is || 'N/A'} & W. P. No.: {calibrationData?.reference_document_wp || 'N/A'}.
                </td>
              </tr>
              <tr>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal" }}>
                  5. Temperature during Calibration
                </td>
                <td style={{ textAlign: "center", border: "none" }}>:</td>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal" }}>
                  {calibrationData?.temperature || 'N/A'}.
                </td>
              </tr>
              <tr>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal", verticalAlign: "top" }}>
                  6. Uncertainty of Measurement<br/>(At 95% Confidence Level with Coverage Factor k=2)
                </td>
                <td style={{ textAlign: "center", border: "none", verticalAlign: "top" }}>:</td>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal", verticalAlign: "top" }}>
                  {calibrationData?.uncertainty || 'N/A'}
                </td>
              </tr>
              <tr>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal" }}>
                  7. Results of Calibration
                </td>
                <td style={{ textAlign: "center", border: "none" }}>:</td>
                <td style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal" }}>
                  Refer sheet {totalSheets > 1 ? `2 to ${totalSheets}` : '2'}.
                </td>
              </tr>
              <tr>
                <td colSpan="3" style={{ padding: "3px 0", textAlign: "left", border: "none", fontWeight: "normal" }}>
                  8. The reported results are valid only for the condition of the received <strong>Autocollimator Digital</strong> at the time of and under the stated conditions of the Calibration.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <Modal
        open={visible}
        onCancel={onClose}
        footer={null}
        width={900}
        centered
      >
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Spin size="large" />
          <p style={{ marginTop: 16 }}>Loading calibration report...</p>
        </div>
      </Modal>
    );
  }

  if (!calibrationData) {
    return null;
  }

  const { totalSheets, sheets } = organizeDataIntoSheets();

  return (
    <Modal
      open={visible}
      onCancel={onClose}
      width="95%"
      style={{ top: 20, maxWidth: 1000 }}
      footer={[
        <Button key="download" icon={<DownloadOutlined />} onClick={handleDownload}>
          Download PDF
        </Button>,
        <Button key="close" type="primary" onClick={onClose}>
          Close
        </Button>
      ]}
    >
      <div id="calibration-report-content" style={{ backgroundColor: '#e0e0e0', padding: '30px 20px 20px 20px' }}>
        {renderCoverSheet(totalSheets)}
        {sheets.map((sheet, index) => renderContentSheet(sheet, index + 2, totalSheets))}
      </div>

      <style>{`
        .report-page {
          width: 210mm;
          min-height: 297mm;
          padding: 40mm 18mm 12mm 18mm;
          margin: 0 auto 20px;
          background: white;
          box-shadow: 0 0 10px rgba(0,0,0,0.1);
          box-sizing: border-box;
          font-family:' Verdana', sans-serif;
        }
        
        .page-content {
          width: 100%;
          height: 100%;
        }
        
        @media print {
          body {
            background: white;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          
          #calibration-report-content {
            background: white !important;
            padding: 0 !important;
          }
          
          .report-page {
            width: 210mm;
            height: 297mm;
            padding: 40mm 18mm 12mm 18mm;
            margin: 0;
            box-shadow: none;
            page-break-after: always;
          }
          
          .report-page:last-child {
            page-break-after: auto;
          }
          
          .ant-modal-wrap,
          .ant-modal-mask,
          .ant-modal {
            position: static !important;
            width: auto !important;
            height: auto !important;
          }
          
          .ant-modal-content {
            box-shadow: none !important;
          }
          
          .ant-modal-footer,
          .ant-modal-header,
          .ant-modal-close {
            display: none !important;
          }
        }
        
        @page {
          size: A4;
          margin: 0;
        }
      `}</style>
    </Modal>
  );
};

export default AutocollimatorReportViewer;
