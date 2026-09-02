import { ServiceTicket, CompanyInfo } from '../types';

export interface EmailNotificationResponse {
  success: boolean;
  ticketId?: string;
  recipientEmail?: string;
  results?: {
    emailStatus?: string;
    webhookStatus?: string;
  };
  error?: string;
}

/**
 * Service to dispatch notification emails using the SMTP credentials configured in .env.
 * Sends a POST request to the backend /api/notify-new-ticket endpoint.
 */
export async function sendTicketNotificationEmail(
  ticket: ServiceTicket,
  companyInfo?: CompanyInfo
): Promise<EmailNotificationResponse> {
  try {
    const response = await fetch('/api/notify-new-ticket', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ticketId: ticket.id,
        customerName: ticket.customerName,
        customerPhone: ticket.customerPhone,
        customerAddress: ticket.customerAddress,
        deviceBrand: ticket.deviceBrand,
        deviceType: ticket.deviceType,
        problemDescription: ticket.problemDescription,
        symptoms: ticket.symptoms,
        deliveryType: ticket.deliveryType,
        technicianEmail: companyInfo?.technicianEmail || 'luthfi2264a@gmail.com',
        enableEmail: companyInfo?.enableEmailNotification !== false,
        webhookUrl: companyInfo?.whatsappWebhookUrl,
        webhookToken: companyInfo?.whatsappWebhookToken,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${response.status}`);
    }

    const data: EmailNotificationResponse = await response.json();
    return data;
  } catch (error: any) {
    console.warn('[MailService] Failed to send ticket notification email:', error?.message || error);
    return {
      success: false,
      ticketId: ticket.id,
      error: error?.message || 'Failed to dispatch email',
    };
  }
}

export const MailService = {
  sendTicketNotificationEmail,
};
