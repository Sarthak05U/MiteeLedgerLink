const { PrismaClient } = require('@prisma/client');
const ExcelJS = require('exceljs');
const prisma = new PrismaClient();

const generateFullReport = async () => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Mitee LedgerLink';
  workbook.created = new Date();

  // ==========================================
  // SHEET 1: PROJECT MASTER REPORT (The "Big Picture")
  // ==========================================
  const projectSheet = workbook.addWorksheet('Project Master Report');
  
  projectSheet.columns = [
    { header: 'Project Start', key: 'date', width: 15 },
    { header: 'Project Name', key: 'project', width: 25 },
    { header: 'Client Name', key: 'client', width: 25 },
    
    // Client Side Math
    { header: 'Client Budget (₹)', key: 'client_budget', width: 18 }, // A
    { header: 'Received (₹)', key: 'client_paid', width: 15 },        // B
    { header: 'Client Pending (₹)', key: 'client_pending', width: 18 }, // A - B
    
    // Project Health (New Requirement)
    { header: 'Total Agency Costs (₹)', key: 'total_agency_cost', width: 20 }, // C
    { header: 'Project Margin (Profit) (₹)', key: 'margin', width: 20 },       // A - C
    
    // Agency Side Breakdown
    { header: 'Agency Name', key: 'agency', width: 25 },
    { header: 'Service', key: 'service', width: 15 },
    { header: 'Agency Cost (₹)', key: 'agency_cost', width: 15 },     // D
    { header: 'Paid to Agency (₹)', key: 'agency_paid', width: 18 },  // E
    { header: 'Pending to Agency (₹)', key: 'agency_pending', width: 20 } // D - E
  ];

  // Fetch Projects with DEEP nesting
  const projects = await prisma.project.findMany({
    where: { status: 1 },
    include: {
      client: true,
      client_transaction: true, // To calc total received per project
      project_work_order: {
        include: {
          agency: { include: { service_type: true } },
          agency_transaction: true // To calc total paid to agency
        }
      }
    },
    orderBy: { start_date: 'desc' }
  });

  projects.forEach(proj => {
    // 1. Project Level Calculations
    const clientBudget = parseFloat(proj.total_cost_agreed) || 0;
    
    // Filter transactions strictly for this project
    const clientPaid = proj.client_transaction
      .filter(t => t.project_id === proj.id)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
    const clientPending = clientBudget - clientPaid;

    // Calculate Total Agency Expense for this project (Sum of all work orders)
    const totalAgencyExpense = proj.project_work_order
      .reduce((sum, wo) => sum + parseFloat(wo.total_cost_agreed), 0);

    const margin = clientBudget - totalAgencyExpense; // Profit or Loss

    // 2. Loop through Agencies (Work Orders) to add rows
    if (proj.project_work_order.length === 0) {
      // Case: Project exists but no agencies assigned yet
      projectSheet.addRow({
        date: proj.start_date ? proj.start_date.toISOString().split('T')[0] : '-',
        project: proj.name,
        client: proj.client?.name,
        client_budget: clientBudget,
        client_paid: clientPaid,
        client_pending: clientPending,
        total_agency_cost: 0,
        margin: clientBudget, // Full margin since no expense
        agency: 'No Agencies',
        service: '-',
        agency_cost: 0,
        agency_paid: 0,
        agency_pending: 0
      });
    } else {
      proj.project_work_order.forEach(wo => {
        const agencyCost = parseFloat(wo.total_cost_agreed) || 0;
        const agencyPaid = wo.agency_transaction.reduce((sum, t) => sum + parseFloat(t.amount), 0);
        const agencyPending = agencyCost - agencyPaid;

        projectSheet.addRow({
          date: proj.start_date ? proj.start_date.toISOString().split('T')[0] : '-',
          project: proj.name,
          client: proj.client?.name,
          client_budget: clientBudget,
          client_paid: clientPaid,
          client_pending: clientPending,
          total_agency_cost: totalAgencyExpense,
          margin: margin,
          agency: wo.agency?.name,
          service: wo.agency?.service_type?.name,
          agency_cost: agencyCost,
          agency_paid: agencyPaid,
          agency_pending: agencyPending
        });
      });
    }
  });

  // ==========================================
  // SHEET 2: AGENCY LEDGER (Agency-Centric)
  // ==========================================
  const agencySheet = workbook.addWorksheet('Agency Ledger');
  agencySheet.columns = [
    { header: 'Agency Name', key: 'name', width: 25 },
    { header: 'Service', key: 'service', width: 20 },
    { header: 'Project Assigned', key: 'project', width: 25 },
    { header: 'Start Date', key: 'date', width: 15 },
    { header: 'Agreed Cost (₹)', key: 'agreed', width: 20 },
    { header: 'Total Paid (₹)', key: 'paid', width: 20 },
    { header: 'Balance Due (₹)', key: 'balance', width: 20 },
  ];

  const agencies = await prisma.agency.findMany({
    include: {
      service_type: true,
      project_work_order: {
        include: {
          project: true,
          agency_transaction: true
        }
      }
    }
  });

  agencies.forEach(agency => {
    // Loop through every project this agency has touched
    agency.project_work_order.forEach(wo => {
      const agreed = parseFloat(wo.total_cost_agreed) || 0;
      const paid = wo.agency_transaction.reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      agencySheet.addRow({
        name: agency.name,
        service: agency.service_type?.name,
        project: wo.project?.name,
        date: wo.project?.start_date ? wo.project.start_date.toISOString().split('T')[0] : '-',
        agreed: agreed,
        paid: paid,
        balance: agreed - paid
      });
    });
  });

  // ==========================================
  // SHEET 3: TRANSACTION LOGS (Audit Trail)
  // ==========================================
  const txnSheet = workbook.addWorksheet('Daily Transaction Log');
  txnSheet.columns = [
    { header: 'Type', key: 'type', width: 10 }, // IN or OUT
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Party Name', key: 'party', width: 25 },
    { header: 'Project Context', key: 'project', width: 25 },
    { header: 'Amount (₹)', key: 'amount', width: 15 },
    { header: 'Mode', key: 'mode', width: 15 },
    { header: 'Notes', key: 'notes', width: 30 },
  ];

  const modeMap = { 1: 'Cash', 2: 'UPI', 3: 'Cheque', 4: 'Net Banking' };

  // Fetch IN (Client)
  const clientTxns = await prisma.client_transaction.findMany({
    include: { client: true, project: true }
  });
  
  // Fetch OUT (Agency)
  const agencyTxns = await prisma.agency_transaction.findMany({
    include: { 
      project_work_order: { include: { project: true, agency: true } } 
    }
  });

  // Combine and Sort by Date
  const allTxns = [
    ...clientTxns.map(t => ({
      type: 'IN (Credit)',
      date: t.date,
      party: t.client?.name,
      project: t.project?.name,
      amount: parseFloat(t.amount),
      mode: modeMap[t.mode_of_payment],
      notes: t.notes
    })),
    ...agencyTxns.map(t => ({
      type: 'OUT (Debit)',
      date: t.date,
      party: t.project_work_order?.agency?.name,
      project: t.project_work_order?.project?.name,
      amount: parseFloat(t.amount),
      mode: modeMap[t.mode_of_payment],
      notes: t.notes
    }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date)); // Newest first

  allTxns.forEach(t => {
    txnSheet.addRow({
      type: t.type,
      date: t.date ? t.date.toISOString().split('T')[0] : '-',
      party: t.party,
      project: t.project,
      amount: t.amount,
      mode: t.mode,
      notes: t.notes
    });
  });

  // --- STYLING ---
  [projectSheet, agencySheet, txnSheet].forEach(sheet => {
    sheet.getRow(1).font = { bold: true, size: 12 };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFDDDDDD' }
    };
  });

  return workbook;
};

module.exports = {
  generateFullReport
};