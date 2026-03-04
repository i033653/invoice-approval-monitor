sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"flaggedinvoices/test/integration/pages/FlaggedInvoicesList",
	"flaggedinvoices/test/integration/pages/FlaggedInvoicesObjectPage"
], function (JourneyRunner, FlaggedInvoicesList, FlaggedInvoicesObjectPage) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('flaggedinvoices') + '/test/flpSandbox.html#flaggedinvoices-tile',
        pages: {
			onTheFlaggedInvoicesList: FlaggedInvoicesList,
			onTheFlaggedInvoicesObjectPage: FlaggedInvoicesObjectPage
        },
        async: true
    });

    return runner;
});

