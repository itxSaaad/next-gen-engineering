// Reporting depends on a billing contract supplied at composition time.
export function makeReporting(getInvoiceSummary) {
  return {
    report(invoiceId) {
      const invoice = getInvoiceSummary(invoiceId);
      if (!invoice) return null;
      return { invoiceId, totalMinor: invoice.totalMinor, currency: invoice.currency };
    }
  };
}

