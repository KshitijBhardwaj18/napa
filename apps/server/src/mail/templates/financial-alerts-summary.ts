import { RiskLevel } from '@repo/db';
import type { AlertsSummaryPayload } from 'src/notifications/helpers/notification-payloads';

function listItems(items: string[]): string {
  if (items.length === 0) return '<li>(none)</li>';
  return items.map((item) => `<li>${item}</li>`).join('');
}

export const financialAlertsSummaryTemplate = (payload: AlertsSummaryPayload): string => {
  const { alerts } = payload;
  const hasAny = Object.values(alerts).some((alerts) => alerts.length > 0);

  const body = hasAny
    ? `
    <p style="color: #666666; font-size: 16px; line-height: 1.5;">Summary of new alerts:</p>
    <ul style="color: #666666; font-size: 14px;">
      ${alerts[RiskLevel.CRITICAL]?.length ? `<li><strong>Critical:</strong><ul>${listItems(alerts[RiskLevel.CRITICAL] ?? [])}</ul></li>` : ''}
      ${alerts[RiskLevel.HIGH]?.length ? `<li><strong>High:</strong><ul>${listItems(alerts[RiskLevel.HIGH] ?? [])}</ul></li>` : ''}
      ${alerts[RiskLevel.MEDIUM]?.length ? `<li><strong>Medium:</strong><ul>${listItems(alerts[RiskLevel.MEDIUM] ?? [])}</ul></li>` : ''}
    </ul>
    <p style="color: #666666; font-size: 16px; line-height: 1.5;">Please log into the portal for full details.</p>
  `
    : '<p style="color: #666666; font-size: 16px;">You have new alerts. Please log into the portal for details.</p>';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Alerts Summary</title>
      </head>
      <body>
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #ffdddd; padding: 20px;">
          <h2 style="color: #d9534f;">Sentinel: Summary of new alerts</h2>
          ${body}
          <hr style="border: none; border-top: 1px solid #eeeeee; margin: 20px 0;" />
          <p style="color: #999999; font-size: 12px; text-align: center;">
            This is an automated message from Sentinel. Log into the portal to see all details.
          </p>
        </div>
      </body>
    </html>
  `;
};
