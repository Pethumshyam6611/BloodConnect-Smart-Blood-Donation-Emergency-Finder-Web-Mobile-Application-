import QRCode from 'qrcode';
import { generateDonorCardNumber } from '../utils/helpers';

export class QRService {
  /**
   * Generate QR code for donor card
   */
  static async generateDonorQRCode(donorData: {
    donorId: string;
    fullName: string;
    bloodGroup: string;
    donorCardNumber: string;
  }): Promise<string> {
    try {
      const qrData = JSON.stringify({
        type: 'DONOR_CARD',
        donorId: donorData.donorId,
        cardNumber: donorData.donorCardNumber,
        name: donorData.fullName,
        bloodGroup: donorData.bloodGroup,
        issuedAt: new Date().toISOString(),
      });

      const qrCodeDataURL = await QRCode.toDataURL(qrData, {
        errorCorrectionLevel: 'H',
        type: 'image/png',
        quality: 0.95,
        margin: 1,
        width: 300,
      });

      return qrCodeDataURL;
    } catch (error) {
      console.error('QR Code generation error:', error);
      throw new Error('Failed to generate QR code');
    }
  }

  /**
   * Verify QR code data
   */
  static verifyDonorQRCode(qrData: string): {
    valid: boolean;
    data?: any;
    error?: string;
  } {
    try {
      const parsed = JSON.parse(qrData);

      if (parsed.type !== 'DONOR_CARD') {
        return { valid: false, error: 'Invalid QR code type' };
      }

      if (!parsed.donorId || !parsed.cardNumber) {
        return { valid: false, error: 'Missing required fields' };
      }

      return { valid: true, data: parsed };
    } catch (error) {
      return { valid: false, error: 'Invalid QR code format' };
    }
  }
}
