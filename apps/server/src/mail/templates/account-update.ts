import { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';

export const accountUpdateTemplate = (payload: AccountUpdatePayload) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Account Update</title>
      </head>
      <body>
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333333;">Account Update: ${payload.updateTitle}</h2>
          <p style="color: #666666; font-size: 16px; line-height: 1.5;">
            ${payload.updateDetails}
          </p>
          <hr style="border: none; border-top: 1px solid #eeeeee; margin: 20px 0;" />
          <p style="color: #999999; font-size: 12px; text-align: center;">
            Summary of account updates (e.g. financial accounts, delegates, settings). Please log into the portal to see the updates.
          </p>
        </div>
      </body>
    </html>
  `;
};
