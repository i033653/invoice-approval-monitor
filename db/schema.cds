namespace invoiceMonitoring;

using { cuid, managed } from '@sap/cds/common';

/**
 * Flagged Invoices - High value invoices pending approval for extended periods
 */
entity FlaggedInvoices : cuid, managed {
  invoiceId       : String(20) @title: 'Invoice ID' @mandatory;
  amount          : Decimal(15,2) @title: 'Amount' @mandatory;
  currency        : String(3) @title: 'Currency' default 'USD';
  vendor          : String(100) @title: 'Vendor Name' @mandatory;
  approver        : String(100) @title: 'Approver' @mandatory;
  daysPending     : Integer @title: 'Days Pending' @mandatory;
  dateFlagged     : Date @title: 'Date Flagged' @mandatory;
  status          : String(20) @title: 'Status' default 'PENDING' @assert.range: ['PENDING', 'APPROVED', 'REJECTED'];
  s4hanaDocNumber : String(30) @title: 'S/4HANA Document Number';
  companyCode     : String(4) @title: 'Company Code';
  fiscalYear      : String(4) @title: 'Fiscal Year';
}

/**
 * Weekly Summary - Aggregated summary data for weekly reports
 */
entity WeeklySummaries : cuid, managed {
  weekStartDate   : Date @title: 'Week Start Date' @mandatory;
  weekEndDate     : Date @title: 'Week End Date' @mandatory;
  totalFlagged    : Integer @title: 'Total Flagged Invoices' @mandatory;
  totalAmount     : Decimal(15,2) @title: 'Total Amount';
  currency        : String(3) @title: 'Currency' default 'USD';
  reportGenerated : DateTime @title: 'Report Generated';
  sentToCFO       : Boolean @title: 'Sent to CFO' default false;
}
