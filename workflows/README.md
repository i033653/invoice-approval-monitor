# n8n Workflow: Weekly Invoice Summary Emailer

## Overview

This n8n workflow automatically sends a weekly email summary to the CFO every Monday morning at 8:00 AM, containing information about high-value invoices (over $50K) that have been pending approval for more than 3 days.

## Workflow Components

### 1. Monday Morning Schedule (Schedule Trigger)
- **Type**: Schedule Trigger
- **Cron Expression**: `0 8 * * 1` (Every Monday at 8:00 AM)
- **Purpose**: Initiates the workflow automatically every Monday morning

### 2. Get Weekly Summary from Agent (HTTP Request)
- **Type**: HTTP Request
- **Method**: GET
- **URL**: `$env.AGENT_URL/getCurrentWeekSummary()`
- **Purpose**: Fetches the current week's summary from the Invoice Monitor Agent

### 3. Format Email Content (Code)
- **Type**: JavaScript Code
- **Purpose**: Formats the summary data into a readable email
- **Output**: Email subject and body with invoice count and total amount

### 4. Send Email to CFO (Email Send)
- **Type**: Email Send
- **From**: `$env.FROM_EMAIL`
- **To**: `$env.CFO_EMAIL`
- **Purpose**: Sends the formatted email to the CFO

## Required Environment Variables

The workflow requires the following environment variables to be configured in n8n:

```
AGENT_URL=<URL of the Invoice Monitor Agent>
CAP_APP_URL=<URL of the CAP Application UI>
FROM_EMAIL=<Sender email address>
CFO_EMAIL=<CFO email address>
```

## Workflow ID

The workflow is deployed with ID: `LMDOSfkYqDZI4u9v`

## Integration Points

- **Invoice Monitor Agent**: Provides the weekly summary data via API
- **CAP Application**: Linked in the email for detailed invoice viewing
- **Email System**: Configured through n8n email credentials

## Testing

To test the workflow manually:
1. Open the workflow in n8n
2. Click "Execute Workflow" button
3. Verify the email is received by the CFO

## Maintenance

- Update the cron expression in the Schedule Trigger to change the delivery time
- Modify the email template in the "Format Email Content" node
- Update environment variables as needed for different environments
