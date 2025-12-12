const excelService = require('../services/excel_services');

const downloadReport = async (req, res) => {
  try {
    const workbook = await excelService.generateFullReport();
    
    // Set headers so the browser/app knows it's an Excel file
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=' + 'Project_Report.xlsx'
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Export Error:", error);
    res.status(500).json({ error: "Failed to generate Excel report" });
  }
};

module.exports = {
  downloadReport
};