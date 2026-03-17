export type DelegateInviteTemplatePayload = {
  inviterName: string;
  acceptUrl: string;
  logoUrl: string;
};

export const delegateInvitationTemplate = ({ inviterName, acceptUrl, logoUrl }: DelegateInviteTemplatePayload) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <title>Delegate Invitation</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #ffffff;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; background-color: #ffffff;">
    <tr>
      <td style="padding: 40px 20px; background-color: #ffffff;">
        <!-- Sentinel Logo -->
        <div style="margin-bottom: 30px; text-align: left;">
          <img src="${logoUrl}" alt="Sentinel" style="max-width: 210px; height: auto;" />
        </div>
        
        <!-- Greeting and Message -->
        <p style="color: #111827; font-size: 16px; margin-bottom: 20px; line-height: 1.6; text-align: left;">Hi,</p>
        <p style="color: #111827; font-size: 16px; margin-bottom: 30px; line-height: 1.6; text-align: left;">
          You've been invited by <strong>${inviterName}</strong> to join our platform as their delegate. Please use the link below to verify your invitation and complete the setup:
        </p>
        
        <!-- Verify Button -->
        <div style="margin: 30px 0; text-align: left;">
          <a href="${acceptUrl}" style="display: inline-block; background-color: #1C55BE; color: #ffffff; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600;">Verify as Delegate</a>
        </div>
        
        <!-- Footer Message -->
        <p style="color: #666666; font-size: 14px; margin-top: 30px; line-height: 1.6; text-align: left;">
          If you didn't request this or believe this was sent by mistake, you can safely ignore this email.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
`;
