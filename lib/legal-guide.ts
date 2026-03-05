export interface GuideSection {
  id: string;
  title: string;
  icon: string;
  content: GuideItem[];
}

export interface GuideItem {
  title: string;
  body: string;
}

export const legalGuideData: GuideSection[] = [
  {
    id: "tenant_rights",
    title: "Tenant Rights",
    icon: "home",
    content: [
      {
        title: "Right to a Written Agreement",
        body: "Every tenant has the right to a written rental agreement. This document should clearly state the rent amount, duration, maintenance responsibilities, and conditions for termination. Verbal agreements can be difficult to enforce in court.",
      },
      {
        title: "Right to Privacy",
        body: "A landlord cannot enter the rented premises without prior notice or the tenant's permission, except in emergencies. Typically, 24-48 hours notice is required before any visit.",
      },
      {
        title: "Security Deposit Protection",
        body: "Tenants are entitled to receive their security deposit back upon vacating the property, minus any legitimate deductions for damages beyond normal wear and tear. The landlord must provide an itemized list of deductions.",
      },
      {
        title: "Right to Essential Services",
        body: "Landlords cannot disconnect essential services like water, electricity, or gas to force eviction. Such actions are illegal and can result in penalties against the landlord.",
      },
      {
        title: "Protection Against Arbitrary Eviction",
        body: "A tenant cannot be evicted without proper legal notice and due process. The eviction notice period is typically one month, and eviction can only proceed through proper legal channels.",
      },
      {
        title: "Right to Repairs",
        body: "The landlord is responsible for structural repairs and maintaining the property in a habitable condition. Tenants should document repair requests in writing.",
      },
    ],
  },
  {
    id: "property_rights",
    title: "Property Rights",
    icon: "map-pin",
    content: [
      {
        title: "Transfer of Property",
        body: "Property can be transferred through sale, mortgage, lease, exchange, or gift. Each type of transfer has specific legal requirements and documentation needs. A registered sale deed is essential for transferring ownership.",
      },
      {
        title: "Property Registration",
        body: "All property transactions above the prescribed value must be registered with the sub-registrar's office. Registration provides legal validity and creates a public record of ownership.",
      },
      {
        title: "Right to Clear Title",
        body: "Before purchasing property, buyers should verify the seller's title through a thorough title search. This includes checking encumbrances, liens, and ensuring the property is free from legal disputes.",
      },
      {
        title: "Adverse Possession",
        body: "If someone openly occupies a property continuously for 12 years (private property) or 30 years (government property) without the owner's objection, they may claim ownership rights through adverse possession.",
      },
      {
        title: "Joint Property Ownership",
        body: "When property is jointly owned, each owner has equal rights unless otherwise specified. Major decisions regarding the property typically require consent of all co-owners.",
      },
      {
        title: "Property Tax Obligations",
        body: "Property owners are legally required to pay property taxes to the local municipal authority. Failure to pay can result in penalties and, in extreme cases, property seizure.",
      },
    ],
  },
  {
    id: "contracts",
    title: "Basic Contracts",
    icon: "file-text",
    content: [
      {
        title: "Essential Elements of a Contract",
        body: "A valid contract requires: 1) Offer and Acceptance, 2) Consideration (something of value exchanged), 3) Legal capacity of parties, 4) Free consent, 5) Lawful object, 6) Certainty of terms. Missing any element can make the contract void.",
      },
      {
        title: "Types of Contracts",
        body: "Contracts can be express (written/verbal) or implied (by conduct). They can also be classified as bilateral (mutual obligations), unilateral (one-sided promise), or contingent (dependent on an event).",
      },
      {
        title: "Breach of Contract",
        body: "When a party fails to perform their obligations, the other party may seek remedies including: damages (monetary compensation), specific performance (court order to fulfill the contract), or injunction (order to stop certain actions).",
      },
      {
        title: "Contract Termination",
        body: "Contracts can end by: performance (fulfilling all terms), mutual agreement, impossibility of performance (frustration), breach by one party, or operation of law (such as bankruptcy).",
      },
      {
        title: "Non-Disclosure Agreements (NDA)",
        body: "NDAs protect confidential information shared between parties. They should specify: what information is confidential, the duration of confidentiality, permitted uses, and consequences of breach.",
      },
      {
        title: "Digital Contracts",
        body: "Electronic contracts and digital signatures are legally valid in most jurisdictions. The IT Act recognizes electronic records and digital signatures as equivalent to physical documents.",
      },
    ],
  },
  {
    id: "business_registration",
    title: "Business Registration",
    icon: "briefcase",
    content: [
      {
        title: "Sole Proprietorship",
        body: "The simplest business structure where one person owns and operates the business. Registration can be done through a shop and establishment license, GST registration, or a trade license. The owner has unlimited personal liability.",
      },
      {
        title: "Partnership Firm",
        body: "Two or more people can form a partnership firm. A partnership deed should outline profit sharing, responsibilities, and dissolution terms. Registration is optional but recommended for legal protection.",
      },
      {
        title: "Limited Liability Partnership (LLP)",
        body: "An LLP combines the flexibility of a partnership with limited liability protection. Registration requires at least two partners, a registered office address, and filing with the Registrar of Companies.",
      },
      {
        title: "Private Limited Company",
        body: "Requires a minimum of two directors and two shareholders. Registration involves obtaining DIN (Director Identification Number), DSC (Digital Signature Certificate), name approval, and filing incorporation documents.",
      },
      {
        title: "GST Registration",
        body: "Goods and Services Tax registration is mandatory for businesses with annual turnover exceeding the prescribed threshold. GST registration enables you to collect tax, claim input tax credit, and operate legally across states.",
      },
      {
        title: "Trade License",
        body: "A trade license is issued by the local municipal authority permitting you to carry on a specific trade or business at a particular location. It must be renewed annually and ensures the business complies with local regulations.",
      },
    ],
  },
];
