export interface TemplateField {
  key: string;
  label: string;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: "default" | "numeric" | "email-address";
  required?: boolean;
}

export interface DocumentTemplate {
  id: string;
  name: string;
  icon: string;
  fields: TemplateField[];
  generateHtml: (data: Record<string, string>) => string;
}

const commonStyles = `
  body { font-family: 'Times New Roman', serif; padding: 40px; color: #1a1a1a; line-height: 1.6; }
  h1 { text-align: center; font-size: 22px; text-transform: uppercase; border-bottom: 2px solid #0A1628; padding-bottom: 10px; color: #0A1628; }
  h2 { font-size: 16px; color: #0A1628; margin-top: 20px; }
  .header { text-align: center; margin-bottom: 30px; }
  .date { text-align: right; margin-bottom: 20px; font-size: 14px; }
  .section { margin-bottom: 15px; }
  .signature { margin-top: 50px; display: flex; justify-content: space-between; }
  .sig-block { text-align: center; width: 40%; }
  .sig-line { border-top: 1px solid #333; margin-top: 60px; padding-top: 5px; }
  p { margin: 5px 0; font-size: 14px; }
`;

export const documentTemplates: DocumentTemplate[] = [
  {
    id: "rent_agreement",
    name: "Rent Agreement",
    icon: "home",
    fields: [
      { key: "landlordName", label: "Landlord Name", placeholder: "Full name of landlord", required: true },
      { key: "tenantName", label: "Tenant Name", placeholder: "Full name of tenant", required: true },
      { key: "propertyAddress", label: "Property Address", placeholder: "Complete property address", multiline: true, required: true },
      { key: "monthlyRent", label: "Monthly Rent", placeholder: "Amount in currency", keyboardType: "numeric", required: true },
      { key: "securityDeposit", label: "Security Deposit", placeholder: "Deposit amount", keyboardType: "numeric", required: true },
      { key: "duration", label: "Lease Duration", placeholder: "e.g., 12 months", required: true },
      { key: "startDate", label: "Start Date", placeholder: "DD/MM/YYYY", required: true },
    ],
    generateHtml: (d) => `<html><head><style>${commonStyles}</style></head><body>
      <h1>Rent Agreement</h1>
      <div class="date">Date: ${new Date().toLocaleDateString()}</div>
      <div class="section"><p>This Rent Agreement is entered into on <strong>${d.startDate}</strong> between:</p></div>
      <div class="section"><h2>Landlord</h2><p><strong>${d.landlordName}</strong> (hereinafter referred to as "Landlord")</p></div>
      <div class="section"><h2>Tenant</h2><p><strong>${d.tenantName}</strong> (hereinafter referred to as "Tenant")</p></div>
      <div class="section"><h2>Property</h2><p>${d.propertyAddress}</p></div>
      <div class="section"><h2>Terms and Conditions</h2>
        <p>1. The monthly rent shall be <strong>${d.monthlyRent}</strong>, payable on or before the 5th of each month.</p>
        <p>2. A security deposit of <strong>${d.securityDeposit}</strong> has been paid by the Tenant to the Landlord.</p>
        <p>3. The lease duration shall be <strong>${d.duration}</strong> commencing from <strong>${d.startDate}</strong>.</p>
        <p>4. The Tenant shall maintain the property in good condition and shall not make structural alterations without prior consent.</p>
        <p>5. The Tenant shall not sublet the property without written consent of the Landlord.</p>
        <p>6. Either party may terminate this agreement by providing one month's written notice.</p>
        <p>7. The security deposit shall be refunded upon vacating the property, subject to deductions for damages if any.</p>
      </div>
      <div class="signature"><div class="sig-block"><div class="sig-line">Landlord Signature</div></div><div class="sig-block"><div class="sig-line">Tenant Signature</div></div></div>
    </body></html>`,
  },
  {
    id: "sale_agreement",
    name: "Sale Agreement",
    icon: "file-text",
    fields: [
      { key: "sellerName", label: "Seller Name", placeholder: "Full name of seller", required: true },
      { key: "buyerName", label: "Buyer Name", placeholder: "Full name of buyer", required: true },
      { key: "propertyDescription", label: "Property/Item Description", placeholder: "Detailed description", multiline: true, required: true },
      { key: "salePrice", label: "Sale Price", placeholder: "Total amount", keyboardType: "numeric", required: true },
      { key: "advancePayment", label: "Advance Payment", placeholder: "Advance amount", keyboardType: "numeric" },
      { key: "completionDate", label: "Completion Date", placeholder: "DD/MM/YYYY", required: true },
    ],
    generateHtml: (d) => `<html><head><style>${commonStyles}</style></head><body>
      <h1>Sale Agreement</h1>
      <div class="date">Date: ${new Date().toLocaleDateString()}</div>
      <div class="section"><p>This Sale Agreement is made between:</p></div>
      <div class="section"><h2>Seller</h2><p><strong>${d.sellerName}</strong></p></div>
      <div class="section"><h2>Buyer</h2><p><strong>${d.buyerName}</strong></p></div>
      <div class="section"><h2>Description of Property/Item</h2><p>${d.propertyDescription}</p></div>
      <div class="section"><h2>Terms</h2>
        <p>1. The agreed sale price is <strong>${d.salePrice}</strong>.</p>
        ${d.advancePayment ? `<p>2. An advance payment of <strong>${d.advancePayment}</strong> has been made by the Buyer.</p>` : ""}
        <p>${d.advancePayment ? "3" : "2"}. The sale shall be completed on or before <strong>${d.completionDate}</strong>.</p>
        <p>${d.advancePayment ? "4" : "3"}. The Seller warrants that the property/item is free from any encumbrances or liens.</p>
        <p>${d.advancePayment ? "5" : "4"}. Both parties agree to execute all necessary documents for the transfer.</p>
      </div>
      <div class="signature"><div class="sig-block"><div class="sig-line">Seller Signature</div></div><div class="sig-block"><div class="sig-line">Buyer Signature</div></div></div>
    </body></html>`,
  },
  {
    id: "affidavit",
    name: "Affidavit",
    icon: "shield",
    fields: [
      { key: "deponentName", label: "Deponent Name", placeholder: "Full name", required: true },
      { key: "fatherName", label: "Father's/Husband's Name", placeholder: "Name", required: true },
      { key: "age", label: "Age", placeholder: "Years", keyboardType: "numeric", required: true },
      { key: "address", label: "Address", placeholder: "Complete address", multiline: true, required: true },
      { key: "purpose", label: "Purpose", placeholder: "Purpose of affidavit", required: true },
      { key: "statements", label: "Statements", placeholder: "Enter your sworn statements (separate with new lines)", multiline: true, required: true },
    ],
    generateHtml: (d) => {
      const stmts = d.statements.split("\n").filter((s: string) => s.trim());
      return `<html><head><style>${commonStyles}</style></head><body>
        <h1>Affidavit</h1>
        <div class="date">Date: ${new Date().toLocaleDateString()}</div>
        <div class="section">
          <p>I, <strong>${d.deponentName}</strong>, S/o / D/o / W/o <strong>${d.fatherName}</strong>, aged <strong>${d.age}</strong> years, residing at <strong>${d.address}</strong>, do hereby solemnly affirm and declare as under:</p>
        </div>
        <div class="section"><h2>Purpose</h2><p>${d.purpose}</p></div>
        <div class="section"><h2>Statements</h2>
          ${stmts.map((s: string, i: number) => `<p>${i + 1}. ${s.trim()}</p>`).join("")}
        </div>
        <div class="section"><p>I hereby declare that the statements made above are true and correct to the best of my knowledge and belief.</p></div>
        <div class="signature"><div class="sig-block"><div class="sig-line">Deponent Signature</div></div><div class="sig-block"><div class="sig-line">Notary/Witness</div></div></div>
      </body></html>`;
    },
  },
  {
    id: "job_application",
    name: "Job Application",
    icon: "briefcase",
    fields: [
      { key: "applicantName", label: "Your Name", placeholder: "Full name", required: true },
      { key: "applicantAddress", label: "Your Address", placeholder: "Complete address", multiline: true, required: true },
      { key: "applicantPhone", label: "Phone Number", placeholder: "Phone number", required: true },
      { key: "applicantEmail", label: "Email", placeholder: "Email address", keyboardType: "email-address" },
      { key: "recipientName", label: "Recipient Name", placeholder: "Hiring manager name", required: true },
      { key: "companyName", label: "Company Name", placeholder: "Company name", required: true },
      { key: "position", label: "Position Applied For", placeholder: "Job title", required: true },
      { key: "experience", label: "Experience Summary", placeholder: "Brief summary of your experience", multiline: true, required: true },
    ],
    generateHtml: (d) => `<html><head><style>${commonStyles}</style></head><body>
      <div class="section" style="text-align:right;">
        <p><strong>${d.applicantName}</strong></p>
        <p>${d.applicantAddress.replace(/\n/g, "<br>")}</p>
        <p>${d.applicantPhone}</p>
        ${d.applicantEmail ? `<p>${d.applicantEmail}</p>` : ""}
      </div>
      <div class="date">Date: ${new Date().toLocaleDateString()}</div>
      <div class="section">
        <p>To,</p>
        <p><strong>${d.recipientName}</strong></p>
        <p>${d.companyName}</p>
      </div>
      <div class="section">
        <p><strong>Subject: Application for the position of ${d.position}</strong></p>
      </div>
      <div class="section">
        <p>Dear ${d.recipientName},</p>
        <p>I am writing to express my interest in the <strong>${d.position}</strong> position at <strong>${d.companyName}</strong>. I believe my skills and experience make me an excellent candidate for this role.</p>
        <p>${d.experience}</p>
        <p>I am confident that I can contribute positively to your organization. I look forward to the opportunity to discuss my qualifications further.</p>
        <p>Thank you for considering my application.</p>
      </div>
      <div class="section" style="margin-top:40px;">
        <p>Sincerely,</p>
        <p><strong>${d.applicantName}</strong></p>
      </div>
    </body></html>`,
  },
  {
    id: "fir_application",
    name: "FIR Application",
    icon: "alert-triangle",
    fields: [
      { key: "applicantName", label: "Applicant Name", placeholder: "Your full name", required: true },
      { key: "applicantAddress", label: "Address", placeholder: "Your address", multiline: true, required: true },
      { key: "stationName", label: "Police Station", placeholder: "Name of police station", required: true },
      { key: "officerName", label: "Station House Officer", placeholder: "SHO name (if known)" },
      { key: "incidentDate", label: "Date of Incident", placeholder: "DD/MM/YYYY", required: true },
      { key: "incidentPlace", label: "Place of Incident", placeholder: "Location details", required: true },
      { key: "incidentDetails", label: "Incident Details", placeholder: "Describe the incident in detail", multiline: true, required: true },
      { key: "accusedDetails", label: "Accused Details", placeholder: "Name/description of accused (if known)", multiline: true },
    ],
    generateHtml: (d) => `<html><head><style>${commonStyles}</style></head><body>
      <h1>Application for FIR Registration</h1>
      <div class="date">Date: ${new Date().toLocaleDateString()}</div>
      <div class="section">
        <p>To,</p>
        <p>The Station House Officer${d.officerName ? ` (${d.officerName})` : ""},</p>
        <p>${d.stationName}</p>
      </div>
      <div class="section">
        <p><strong>Subject: Application for Registration of FIR</strong></p>
      </div>
      <div class="section">
        <p>Respected Sir/Madam,</p>
        <p>I, <strong>${d.applicantName}</strong>, residing at <strong>${d.applicantAddress}</strong>, wish to report the following incident and request registration of an FIR.</p>
      </div>
      <div class="section"><h2>Incident Details</h2>
        <p><strong>Date:</strong> ${d.incidentDate}</p>
        <p><strong>Place:</strong> ${d.incidentPlace}</p>
        <p>${d.incidentDetails}</p>
      </div>
      ${d.accusedDetails ? `<div class="section"><h2>Accused Details</h2><p>${d.accusedDetails}</p></div>` : ""}
      <div class="section">
        <p>I request you to kindly register an FIR and take necessary legal action. I shall be grateful for your prompt attention to this matter.</p>
      </div>
      <div class="section" style="margin-top:40px;">
        <p>Yours faithfully,</p>
        <p><strong>${d.applicantName}</strong></p>
        <p>${d.applicantAddress}</p>
      </div>
    </body></html>`,
  },
  {
    id: "leave_application",
    name: "Leave Application",
    icon: "calendar",
    fields: [
      { key: "employeeName", label: "Employee Name", placeholder: "Your full name", required: true },
      { key: "designation", label: "Designation", placeholder: "Your job title", required: true },
      { key: "department", label: "Department", placeholder: "Your department" },
      { key: "managerName", label: "Manager/Supervisor Name", placeholder: "Manager name", required: true },
      { key: "companyName", label: "Company/Organization", placeholder: "Company name", required: true },
      { key: "leaveType", label: "Leave Type", placeholder: "e.g., Sick, Casual, Annual", required: true },
      { key: "fromDate", label: "From Date", placeholder: "DD/MM/YYYY", required: true },
      { key: "toDate", label: "To Date", placeholder: "DD/MM/YYYY", required: true },
      { key: "reason", label: "Reason for Leave", placeholder: "Explain reason for leave", multiline: true, required: true },
    ],
    generateHtml: (d) => `<html><head><style>${commonStyles}</style></head><body>
      <h1>Leave Application</h1>
      <div class="date">Date: ${new Date().toLocaleDateString()}</div>
      <div class="section">
        <p>To,</p>
        <p><strong>${d.managerName}</strong></p>
        <p>${d.companyName}</p>
        ${d.department ? `<p>Department: ${d.department}</p>` : ""}
      </div>
      <div class="section">
        <p><strong>Subject: Application for ${d.leaveType} Leave</strong></p>
      </div>
      <div class="section">
        <p>Dear ${d.managerName},</p>
        <p>I, <strong>${d.employeeName}</strong>, working as <strong>${d.designation}</strong>, hereby request <strong>${d.leaveType}</strong> leave from <strong>${d.fromDate}</strong> to <strong>${d.toDate}</strong>.</p>
        <p><strong>Reason:</strong> ${d.reason}</p>
        <p>I have ensured that my pending work is either completed or delegated. I shall be reachable in case of any urgent matters.</p>
        <p>Kindly approve my leave request.</p>
      </div>
      <div class="section" style="margin-top:40px;">
        <p>Yours sincerely,</p>
        <p><strong>${d.employeeName}</strong></p>
        <p>${d.designation}</p>
      </div>
    </body></html>`,
  },
  {
    id: "freelance_contract",
    name: "Freelance Contract",
    icon: "edit-3",
    fields: [
      { key: "clientName", label: "Client Name", placeholder: "Client's full name", required: true },
      { key: "freelancerName", label: "Freelancer Name", placeholder: "Your full name", required: true },
      { key: "projectDescription", label: "Project Description", placeholder: "Describe the project scope", multiline: true, required: true },
      { key: "deliverables", label: "Deliverables", placeholder: "List deliverables (one per line)", multiline: true, required: true },
      { key: "totalFee", label: "Total Fee", placeholder: "Total project fee", keyboardType: "numeric", required: true },
      { key: "paymentTerms", label: "Payment Terms", placeholder: "e.g., 50% upfront, 50% on completion", required: true },
      { key: "deadline", label: "Project Deadline", placeholder: "DD/MM/YYYY", required: true },
    ],
    generateHtml: (d) => {
      const delivs = d.deliverables.split("\n").filter((s: string) => s.trim());
      return `<html><head><style>${commonStyles}</style></head><body>
        <h1>Freelance Service Contract</h1>
        <div class="date">Date: ${new Date().toLocaleDateString()}</div>
        <div class="section"><p>This Freelance Service Contract is entered into between:</p></div>
        <div class="section"><h2>Client</h2><p><strong>${d.clientName}</strong></p></div>
        <div class="section"><h2>Freelancer</h2><p><strong>${d.freelancerName}</strong></p></div>
        <div class="section"><h2>Project Scope</h2><p>${d.projectDescription}</p></div>
        <div class="section"><h2>Deliverables</h2>
          ${delivs.map((s: string, i: number) => `<p>${i + 1}. ${s.trim()}</p>`).join("")}
        </div>
        <div class="section"><h2>Compensation</h2>
          <p>Total Fee: <strong>${d.totalFee}</strong></p>
          <p>Payment Terms: ${d.paymentTerms}</p>
        </div>
        <div class="section"><h2>Timeline</h2>
          <p>Project Deadline: <strong>${d.deadline}</strong></p>
        </div>
        <div class="section"><h2>Terms</h2>
          <p>1. The Freelancer retains copyright until full payment is received.</p>
          <p>2. Upon full payment, all intellectual property rights transfer to the Client.</p>
          <p>3. Either party may terminate with 7 days written notice.</p>
          <p>4. Confidential information shared during the project shall not be disclosed.</p>
          <p>5. The Freelancer is an independent contractor, not an employee.</p>
        </div>
        <div class="signature"><div class="sig-block"><div class="sig-line">Client Signature</div></div><div class="sig-block"><div class="sig-line">Freelancer Signature</div></div></div>
      </body></html>`;
    },
  },
];
