import type { Tenant, Payment, MaintenanceRequest, Complaint, Broadcast, User } from '../types';

// A utility to simulate network delay
const simulateEmailSend = (delay = 500) => new Promise(res => setTimeout(res, delay));

export const sendPaymentConfirmationEmail = async (tenant: Tenant, payment: Payment): Promise<void> => {
    await simulateEmailSend();
    console.log(`
        --- Sending Payment Confirmation Email ---
        To: ${tenant.email}
        Subject: Payment Received - Thank You!

        Dear ${tenant.name},

        We have successfully received your payment of UGX ${payment.amountPaid.toLocaleString()}.
        Your current balance is UGX ${(payment.amountDue - payment.amountPaid).toLocaleString()}.

        Thank you,
        Nyumba Management
        -----------------------------------------
    `);
};

export const sendNewMaintenanceRequestEmail = async (admin: User, tenant: Tenant, request: MaintenanceRequest): Promise<void> => {
    await simulateEmailSend();
    console.log(`
        --- Sending New Maintenance Request Notification to Admin ---
        To: ${admin.email}
        Subject: New Maintenance Request: ${request.title}

        A new maintenance request has been submitted by ${tenant.name} (${tenant.email}).

        Title: ${request.title}
        Description: ${request.description}
        Urgency: ${request.urgency}

        Please log in to the admin panel to view and update the request.
        -------------------------------------------------------------
    `);
};

export const sendMaintenanceStatusUpdateEmail = async (tenant: Tenant, request: MaintenanceRequest): Promise<void> => {
    await simulateEmailSend();
    console.log(`
        --- Sending Maintenance Status Update Email ---
        To: ${tenant.email}
        Subject: Update on your Maintenance Request: "${request.title}"

        Dear ${tenant.name},

        The status of your maintenance request "${request.title}" has been updated to: ${request.status}.

        You can view the details in your tenant portal.

        Thank you,
        Nyumba Management
        ------------------------------------------------
    `);
};

export const sendNewComplaintEmail = async (admin: User, tenant: Tenant, complaint: Complaint): Promise<void> => {
    await simulateEmailSend();
    console.log(`
        --- Sending New Complaint Notification to Admin ---
        To: ${admin.email}
        Subject: New Complaint Submitted: ${complaint.title}

        A new complaint has been submitted by ${tenant.name} (${tenant.email}).

        Title: ${complaint.title}
        Description: ${complaint.description}
        
        Please review it in the admin dashboard.
        ------------------------------------------------
    `);
};

export const sendComplaintStatusUpdateEmail = async (tenant: Tenant, complaint: Complaint): Promise<void> => {
    await simulateEmailSend();
    console.log(`
        --- Sending Complaint Status Update Email ---
        To: ${tenant.email}
        Subject: Update on your Complaint: "${complaint.title}"

        Dear ${tenant.name},

        The status of your complaint "${complaint.title}" has been updated to: ${complaint.status}.

        Thank you,
        Nyumba Management
        ---------------------------------------------
    `);
};

export const sendBroadcastEmail = async (tenants: Tenant[], broadcast: Broadcast): Promise<void> => {
    await simulateEmailSend();
    const recipientEmails = tenants.map(t => t.email).join(', ');
    console.log(`
        --- Sending Broadcast Email ---
        BCC: ${recipientEmails}
        Subject: Announcement from Nyumba Management

        Dear Tenants,

        Please see the following announcement:

        "${broadcast.message}"

        Thank you,
        Nyumba Management
        -------------------------------
    `);
};
