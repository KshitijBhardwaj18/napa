import { Prisma } from '@repo/db';
import type { CreditCardLiability, MortgageLiability, StudentLoan } from 'plaid';
import { APRAprTypeEnum } from 'plaid';

export type PlaidLiabilityPayload =
  | { type: 'credit'; data: CreditCardLiability }
  | { type: 'mortgage'; data: MortgageLiability }
  | { type: 'student'; data: StudentLoan };

function parseLoanTermYears(loanTerm: string): number | null {
  const match = loanTerm.match(/^(\d+)\s*year/i);
  return match ? parseInt(match[1], 10) : null;
}

function formatPropertyAddress(addr: {
  street?: string | null;
  city?: string | null;
  region?: string | null;
  postal_code?: string | null;
  country?: string | null;
}): string {
  const parts = [addr.street, addr.city, addr.region, addr.postal_code, addr.country].filter(Boolean);
  return parts.join(', ') || '';
}

export function mapPlaidLiabilityToDb(payload: PlaidLiabilityPayload) {
  const res: Partial<Prisma.LiabilityAccountUpdateInput> = {};

  if (payload.type === 'credit') {
    const d = payload.data;
    const purchaseApr = d.aprs?.find((a) => a.apr_type === APRAprTypeEnum.PurchaseApr);
    const cashApr = d.aprs?.find((a) => a.apr_type === APRAprTypeEnum.CashApr);
    if (purchaseApr) res.purchaseAPR = purchaseApr.apr_percentage;
    if (cashApr) res.cashAdvanceAPR = cashApr.apr_percentage;
    if (d.next_payment_due_date) res.nextPaymentDueDate = new Date(d.next_payment_due_date);
    return res;
  }

  if (payload.type === 'mortgage') {
    const d = payload.data;
    res.accountNumber = d.account_number ?? undefined;
    if (d.origination_principal_amount) res.originalLoanAmount = d.origination_principal_amount;
    if (d.interest_rate?.percentage) res.annualInterestRate = d.interest_rate.percentage;
    if (d.next_monthly_payment) res.monthlyPayment = d.next_monthly_payment;
    if (d.next_payment_due_date) res.nextPaymentDueDate = new Date(d.next_payment_due_date);
    if (d.loan_term) res.termInYears = parseLoanTermYears(d.loan_term);
    if (d.property_address) res.propertyAddress = formatPropertyAddress(d.property_address);
    if (d.escrow_balance) res.escrowBalance = d.escrow_balance;
    return res;
  }

  if (payload.type === 'student') {
    const d = payload.data;
    res.accountNumber = d.account_number ?? undefined;
    if (d.origination_principal_amount) res.originalLoanAmount = d.origination_principal_amount;
    if (d.interest_rate_percentage) res.annualInterestRate = d.interest_rate_percentage;
    if (d.next_payment_due_date) res.nextPaymentDueDate = new Date(d.next_payment_due_date);
    return res;
  }

  return res;
}
