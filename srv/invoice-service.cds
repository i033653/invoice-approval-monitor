using { invoiceMonitoring as db } from '../db/schema';

/**
 * Invoice Monitoring Service
 * Provides APIs for flagged invoices and weekly summaries
 */
service InvoiceMonitoringService @(path: '/odata/v4/invoice-monitoring') {
  
  /**
   * Flagged Invoices - Exposed for UI and external access
   */
  entity FlaggedInvoices as projection on db.FlaggedInvoices
    actions {
      action markAsApproved() returns FlaggedInvoices;
      action markAsRejected() returns FlaggedInvoices;
    };

  /**
   * Weekly Summaries - Read-only view for CFO dashboard
   */
  @readonly
  entity WeeklySummaries as projection on db.WeeklySummaries;

  /**
   * Function to get current week summary
   */
  function getCurrentWeekSummary() returns {
    totalFlagged: Integer;
    totalAmount: Decimal(15,2);
    currency: String(3);
    flaggedInvoices: array of {
      invoiceId: String(20);
      amount: Decimal(15,2);
      vendor: String(100);
      approver: String(100);
      daysPending: Integer;
    };
  };

  /**
   * Action to create flagged invoice (called by AI Agent)
   */
  action createFlaggedInvoice(
    invoiceId: String(20),
    amount: Decimal(15,2),
    currency: String(3),
    vendor: String(100),
    approver: String(100),
    daysPending: Integer,
    s4hanaDocNumber: String(30),
    companyCode: String(4),
    fiscalYear: String(4)
  ) returns FlaggedInvoices;

  /**
   * Action to generate weekly summary (called by n8n workflow)
   */
  action generateWeeklySummary() returns WeeklySummaries;
}
