import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams, UnknownRecord } from "@/types/api.types";
import type {
  Loan,
  LoanPayload,
  LoanTransaction,
  LoanTransactionPayload,
} from "@/types/finance.types";

interface ListRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

interface DetailRequest {
  id: string;
  signal?: AbortSignal;
}

export interface UpdateLoanVariables {
  id: string;
  data: LoanPayload;
}

export interface CreateLoanTransactionVariables {
  loanId: string;
  data: LoanTransactionPayload;
}

export const loansApi = {
  list({ params, signal }: ListRequest = {}): Promise<Loan[]> {
    return apiRequest({
      path: apiEndpoints.loans.list,
      params,
      signal,
    });
  },

  detail({ id, signal }: DetailRequest): Promise<Loan> {
    return apiRequest({
      path: apiEndpoints.loans.detail(id),
      signal,
    });
  },

  transactions({ id, signal }: DetailRequest): Promise<LoanTransaction[]> {
    return apiRequest({
      path: apiEndpoints.loans.transactions(id),
      signal,
    });
  },

  summary({ id, signal }: DetailRequest): Promise<UnknownRecord> {
    return apiRequest({
      path: apiEndpoints.loans.summary(id),
      signal,
    });
  },

  amortization({ id, signal }: DetailRequest): Promise<UnknownRecord> {
    return apiRequest({
      path: apiEndpoints.loans.amortization(id),
      signal,
    });
  },

  create(data: LoanPayload): Promise<Loan> {
    return apiRequest({
      path: apiEndpoints.loans.list,
      method: "POST",
      body: data,
    });
  },

  update({ id, data }: UpdateLoanVariables): Promise<Loan> {
    return apiRequest({
      path: apiEndpoints.loans.detail(id),
      method: "PATCH",
      body: data,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest({
      path: apiEndpoints.loans.detail(id),
      method: "DELETE",
      responseType: "void",
    });
  },

  createTransaction({
    loanId,
    data,
  }: CreateLoanTransactionVariables): Promise<LoanTransaction> {
    return apiRequest({
      path: apiEndpoints.loans.transactions(loanId),
      method: "POST",
      body: data,
    });
  },
};
