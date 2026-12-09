import { Resend } from 'resend';
import nodemailer from 'nodemailer';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

function escapeHtml(value?: string): string {
  if (!value) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getRecipientEmail(): string {
  return process.env.EMAIL_TO || process.env.EMAIL_USER || 'sales@tawwakalautomation.com';
}

async function deliverEmail({
  subject,
  html,
  replyTo,
}: {
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ success: boolean; messageId?: string; error?: unknown }> {
  const to = getRecipientEmail();

  // 1. Prefer Resend if configured
  if (resend) {
    try {
      const { data: resendData, error } = await resend.emails.send({
        from: process.env.RESEND_FROM || 'Tawwakal Automation <onboarding@resend.dev>',
        to,
        replyTo: replyTo || undefined,
        subject,
        html,
      });

      if (!error && resendData?.id) {
        return { success: true, messageId: resendData.id };
      }
      console.warn('Resend email failed, trying SMTP fallback:', error);
    } catch (err) {
      console.warn('Resend exception, trying SMTP fallback:', err);
    }
  }

  // 2. Fallback / Primary SMTP via Nodemailer (EMAIL_USER + EMAIL_PASS)
  const smtpUser = process.env.EMAIL_USER;
  const smtpPass = process.env.EMAIL_PASS;

  if (!smtpUser || !smtpPass) {
    console.warn('No email provider configured (missing RESEND_API_KEY and EMAIL_USER/EMAIL_PASS).');
    return { success: false, error: 'Email service not configured' };
  }

  try {
    const transporter = process.env.SMTP_HOST
      ? nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_SECURE === 'true',
          auth: { user: smtpUser, pass: smtpPass },
        })
      : nodemailer.createTransport({
          service: 'gmail',
          auth: { user: smtpUser, pass: smtpPass },
        });

    const info = await transporter.sendMail({
      from: `"Tawwakal Automation" <${smtpUser}>`,
      to,
      replyTo: replyTo || undefined,
      subject,
      html,
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('SMTP email delivery failed:', error);
    return { success: false, error };
  }
}

interface InquiryEmailData {
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  productTitle: string;
  partNumber?: string;
  modelNumber?: string;
  preferredCondition?: string;
  deliveryCountry?: string;
  deliveryPort?: string;
  requiredDate?: string;
  attachments?: Array<{ name: string; url: string }>;
  quantity: number;
  notes?: string;
}

export async function sendInquiryEmail(data: InquiryEmailData) {
  const {
    customerName,
    customerPhone,
    customerEmail,
    productTitle,
    partNumber,
    modelNumber,
    preferredCondition,
    deliveryCountry,
    deliveryPort,
    requiredDate,
    attachments,
    quantity,
    notes,
  } = data;

  const attachmentsHtml =
    Array.isArray(attachments) && attachments.length > 0
      ? `<p><strong>Attachments:</strong> ${attachments
          .map(a => `<a href="${escapeHtml(a.url)}">${escapeHtml(a.name)}</a>`)
          .join(', ')}</p>`
      : '';

  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #202A3A; text-align: left;">
      <h2 style="color: #0B153B;">Tawwakal Automation — New Equipment Quotation Request</h2>
      <p>A new quotation request has been received for <strong>${escapeHtml(productTitle)}</strong>.</p>
      
      <div style="background: #F4F7FA; padding: 15px; border-radius: 6px; margin: 20px 0; border: 1px solid #DDE4EC;">
        <h3 style="margin-top: 0; color: #0B153B;">Customer Details</h3>
        <p><strong>Name / Company:</strong> ${escapeHtml(customerName)}</p>
        <p><strong>Phone / Contact Info:</strong> ${escapeHtml(customerPhone) || 'Not provided'}</p>
        <p><strong>Email:</strong> ${escapeHtml(customerEmail) || 'Not provided'}</p>
        <hr style="border: 0; border-top: 1px solid #DDE4EC;" />
        <h3 style="margin-top: 15px; color: #0B153B;">Requirement Details</h3>
        <p><strong>Product:</strong> ${escapeHtml(productTitle)}</p>
        ${partNumber ? `<p><strong>Part Number:</strong> ${escapeHtml(partNumber)}</p>` : ''}
        ${modelNumber ? `<p><strong>Model Number:</strong> ${escapeHtml(modelNumber)}</p>` : ''}
        <p><strong>Quantity:</strong> ${Number(quantity) || 1}</p>
        ${preferredCondition ? `<p><strong>Preferred Condition:</strong> ${escapeHtml(preferredCondition)}</p>` : ''}
        ${deliveryCountry || deliveryPort ? `<p><strong>Delivery Location:</strong> ${escapeHtml([deliveryPort, deliveryCountry].filter(Boolean).join(', '))}</p>` : ''}
        ${requiredDate ? `<p><strong>Required Date:</strong> ${escapeHtml(requiredDate)}</p>` : ''}
        ${attachmentsHtml}
        <p><strong>Notes / Specifications:</strong> ${escapeHtml(notes) || 'No extra notes provided.'}</p>
      </div>
      
      <p style="font-size: 12px; color: #8A98A8;">This email was automatically generated by the Tawwakal Automation website.</p>
    </div>
  `;

  return deliverEmail({
    subject: `New Equipment Quotation Request: ${productTitle}`,
    html,
    replyTo: customerEmail || undefined,
  });
}

interface ContactEmailData {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  message: string;
}

export async function sendContactEmail(data: ContactEmailData) {
  const { name, email, phone, company, message } = data;

  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #202A3A; text-align: left;">
      <h2 style="color: #0B153B;">Tawwakal Automation — New Website Enquiry</h2>
      <p>You have received a new message from the contact portal.</p>
      
      <div style="background: #F4F7FA; padding: 15px; border-radius: 6px; margin: 20px 0; border: 1px solid #DDE4EC;">
        <h3 style="margin-top: 0; color: #0B153B;">Sender Details</h3>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email) || 'Not provided'}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone) || 'Not provided'}</p>
        <p><strong>Company:</strong> ${escapeHtml(company) || 'N/A'}</p>
        <hr style="border: 0; border-top: 1px solid #DDE4EC;" />
        <h3 style="margin-top: 15px; color: #0B153B;">Message / Requirement</h3>
        <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
      </div>
      
      <p style="font-size: 12px; color: #8A98A8;">This email was automatically generated by the Tawwakal Automation website.</p>
    </div>
  `;

  return deliverEmail({
    subject: `General Enquiry: ${name} (${company || 'Direct'})`,
    html,
    replyTo: email || undefined,
  });
}
