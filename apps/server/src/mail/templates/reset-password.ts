export type ResetPasswordEmailTemplatePayload = {
  name: string;
  resetLink: string;
};

export const resetPasswordEmailTemplate = ({ name, resetLink }: ResetPasswordEmailTemplatePayload) => {
  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <tr>
            <td style="padding: 32px 24px; background-color: #f8fafc;">
              <h1 style="color: #0f172a; font-size: 22px; margin: 0 0 16px;">Reset your Sentinel password</h1>
              <p style="color: #111827; font-size: 14px; line-height: 1.5; margin: 0 0 16px;">
                Hello ${name ?? ''},
              </p>
              <p style="color: #111827; font-size: 14px; line-height: 1.5; margin: 0 0 24px;">
                You requested to reset your Sentinel password. Click the button below to securely set a new password.
              </p>
              <p style="text-align: center; margin: 0 0 24px;">
                <a
                  href="${resetLink}"
                  style="
                    display: inline-block;
                    padding: 10px 20px;
                    background-color: #1C55BE;
                    color: #ffffff;
                    text-decoration: none;
                    border-radius: 999px;
                    font-size: 14px;
                    font-weight: 600;
                  "
                >
                  Reset Password
                </a>
              </p>
              <p style="color: #6b7280; font-size: 12px; line-height: 1.5; margin: 0 0 8px;">
                This link will expire in 30 minutes. If you did not request this, you can safely ignore this email.
              </p>
              <p style="color: #9ca3af; font-size: 11px; line-height: 1.5; margin: 8px 0 0;">
                If the button above doesn’t work, copy and paste this URL into your browser:<br/>
                <span style="word-break: break-all; color: #1d4ed8;">${resetLink}</span>
              </p>
            </td>
          </tr>
        </table>
  `;
};
