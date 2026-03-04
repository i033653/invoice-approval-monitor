const cds = require('@sap/cds');

module.exports = cds.service.impl(async function() {
  const { FlaggedInvoices, WeeklySummaries } = this.entities;

  /**
   * Action: Mark invoice as approved
   */
  this.on('markAsApproved', 'FlaggedInvoices', async (req) => {
    const { ID } = req.params[0];
    await UPDATE(FlaggedInvoices, ID).with({ status: 'APPROVED' });
    return SELECT.one.from(FlaggedInvoices).where({ ID });
  });

  /**
   * Action: Mark invoice as rejected
   */
  this.on('markAsRejected', 'FlaggedInvoices', async (req) => {
    const { ID } = req.params[0];
    await UPDATE(FlaggedInvoices, ID).with({ status: 'REJECTED' });
    return SELECT.one.from(FlaggedInvoices).where({ ID });
  });

  /**
   * Function: Get current week summary
   */
  this.on('getCurrentWeekSummary', async (req) => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday
    startOfWeek.setHours(0, 0, 0, 0);

    // Get all flagged invoices with PENDING status from current week
    const flaggedInvoices = await SELECT.from(FlaggedInvoices)
      .where({ 
        status: 'PENDING',
        dateFlagged: { '>=': startOfWeek.toISOString().split('T')[0] }
      });

    const totalFlagged = flaggedInvoices.length;
    const totalAmount = flaggedInvoices.reduce((sum, inv) => sum + parseFloat(inv.amount || 0), 0);

    return {
      totalFlagged,
      totalAmount,
      currency: 'USD',
      flaggedInvoices: flaggedInvoices.map(inv => ({
        invoiceId: inv.invoiceId,
        amount: inv.amount,
        vendor: inv.vendor,
        approver: inv.approver,
        daysPending: inv.daysPending
      }))
    };
  });

  /**
   * Action: Create flagged invoice (called by AI Agent)
   */
  this.on('createFlaggedInvoice', async (req) => {
    const { 
      invoiceId, amount, currency, vendor, approver, 
      daysPending, s4hanaDocNumber, companyCode, fiscalYear 
    } = req.data;

    // Check if invoice already flagged
    const existing = await SELECT.one.from(FlaggedInvoices).where({ invoiceId });
    
    if (existing) {
      // Update existing record
      await UPDATE(FlaggedInvoices, existing.ID).with({
        amount,
        daysPending,
        modifiedAt: new Date().toISOString()
      });
      return SELECT.one.from(FlaggedInvoices).where({ ID: existing.ID });
    } else {
      // Create new flagged invoice
      const result = await INSERT.into(FlaggedInvoices).entries({
        invoiceId,
        amount,
        currency: currency || 'USD',
        vendor,
        approver,
        daysPending,
        dateFlagged: new Date().toISOString().split('T')[0],
        status: 'PENDING',
        s4hanaDocNumber,
        companyCode,
        fiscalYear
      });
      return SELECT.one.from(FlaggedInvoices).where({ ID: result.ID });
    }
  });

  /**
   * Action: Generate weekly summary (called by n8n workflow)
   */
  this.on('generateWeeklySummary', async (req) => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // Saturday

    // Get all PENDING flagged invoices
    const flaggedInvoices = await SELECT.from(FlaggedInvoices)
      .where({ status: 'PENDING' });

    const totalFlagged = flaggedInvoices.length;
    const totalAmount = flaggedInvoices.reduce((sum, inv) => sum + parseFloat(inv.amount || 0), 0);

    // Create weekly summary record
    const result = await INSERT.into(WeeklySummaries).entries({
      weekStartDate: startOfWeek.toISOString().split('T')[0],
      weekEndDate: endOfWeek.toISOString().split('T')[0],
      totalFlagged,
      totalAmount,
      currency: 'USD',
      reportGenerated: new Date().toISOString(),
      sentToCFO: false
    });

    return SELECT.one.from(WeeklySummaries).where({ ID: result.ID });
  });
});
