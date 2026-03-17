import { ReportReadyPayload } from 'src/notifications/helpers/notification-payloads';
import { config } from 'src/common/config';

export const reportReadyTemplate = (payload: ReportReadyPayload) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Monthly Report Ready</title>
      </head>
      <body>
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #333333;">Your Monthly Report is Ready</h2>
          <p style="color: #666666; font-size: 16px; line-height: 1.5;">
            Great news! Your comprehensive financial report for <strong>${payload.reportMonth} ${payload.reportYear}</strong> is now compiled and ready for review.
            Click the button below to view your report.
          </p>
          <br />
          <br />
          <a href="${payload.reportUrl}" style="background-color: #007BFF; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
            View Report
          </a>
          <p style="color: #666666; font-size: 16px; line-height: 1.5;">
            Please log into the portal to view your monthly report.
          </p>
          <hr style="border: none; border-top: 1px solid #eeeeee; margin: 20px 0;" />
          <p style="color: #999999; font-size: 12px; text-align: center;">
            This is an automated message from Sentinel. You can manage your notification preferences in your Account Settings.
          </p>
        </div>
      </body>
    </html>
  `;
};
