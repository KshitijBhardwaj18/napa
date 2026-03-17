export type DelegateAccessChangeTemplatePayload = {
  ownerName: string;
  logoUrl: string;
};

export const delegateAccessChangeTemplate = ({ ownerName, logoUrl }: DelegateAccessChangeTemplatePayload) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <title>Delegate Access Level Changed</title>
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
          Your delegate access for <strong>${ownerName}</strong>'s account has been updated. Please log in to the platform to view the changes.
        </p>
        
        <!-- Explanation -->
        <p style="color: #111827; font-size: 14px; margin-top: 24px; line-height: 1.6; text-align: left;">
          If you have any questions about your access level, please contact <strong>${ownerName}</strong>.
        </p>
        
        <!-- Footer Message -->
        <p style="color: #666666; font-size: 14px; margin-top: 30px; line-height: 1.6; text-align: left;">
          If you believe this change was made in error, please reach out to the account owner directly.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
`;
