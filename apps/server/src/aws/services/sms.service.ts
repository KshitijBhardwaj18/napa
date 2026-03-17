import { PinpointSMSVoiceV2Client, SendTextMessageCommand } from '@aws-sdk/client-pinpoint-sms-voice-v2';
import { Injectable, Logger } from '@nestjs/common';
import { config } from '../../common/config';

@Injectable()
export class SmsService {
  private readonly smsClient: PinpointSMSVoiceV2Client;
  private readonly logger = new Logger(SmsService.name);

  constructor() {
    this.smsClient = new PinpointSMSVoiceV2Client({
      region: config.sms.region,
      credentials: {
        accessKeyId: config.sms.accessKeyId,
        secretAccessKey: config.sms.secretAccessKey,
      },
    });
  }

  async sendSms(phoneNumber: string, message: string) {
    if (!config.sms.originationNumber) {
      this.logger.warn('SMS origination number not configured. Skipping SMS.');
      return;
    }

    try {
      const command = new SendTextMessageCommand({
        DestinationPhoneNumber: phoneNumber,
        OriginationIdentity: config.sms.originationNumber,
        MessageBody: message,
      });

      const response = await this.smsClient.send(command);
      this.logger.log(`SMS dispatched to ${phoneNumber}: MessageId ${response.MessageId}`);
      return response;
    } catch (error) {
      this.logger.error(`Failed to send SMS to ${phoneNumber}: ${error}`);
      throw error;
    }
  }
}
