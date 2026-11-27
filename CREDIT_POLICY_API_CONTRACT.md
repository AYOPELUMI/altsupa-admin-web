# Credit Policy API Contract (Frontend)

This is a one-page contract for the Credit Policy configuration APIs.

Base URL pattern:
- `/api/v1/CreditPolicyConfiguration`

Common response envelope (`ApiResponse<T>`):
```json
{
  "message": "string",
  "statusCode": 200,
  "success": true,
  "data": {}
}
```

## 1) Get All Policies

Endpoint:
- `GET /api/v1/CreditPolicyConfiguration`

Sample success response:
```json
{
  "message": "Credit policy configurations retrieved successfully",
  "statusCode": 200,
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Default Underwriting Policy",
      "productId": null,
      "isDefault": true,
      "isActive": true,
      "isSystemGenerated": true,
      "policy": {
        "requireCreditHistory": false,
        "requireSalary": false,
        "salaryLimitRatio": 0.3,
        "cashflowLimitRatio": 0.2,
        "minSalaryPayments": 3,
        "minimumCreditScore": 300,
        "minimumCreditLimit": 5000,
        "maximumCreditLimit": 0,
        "expenseOverInflowPenaltyThreshold": 1.0,
        "expenseOverInflowPenalty": 0.2,
        "maxExpenseOverInflowRatio": 0,
        "blockGambling": false,
        "maxGamblingRate": 0.05,
        "maxBettingTransactions": 2147483647,
        "blockAccountSweep": false,
        "minAccountActivity": 0.1,
        "maxInflowIrregularity": 0.5,
        "inflowIrregularityPenalty": 0.1,
        "maxLoanToInflowRate": 1.0,
        "repaymentBonusFactor": 0.1,
        "requireAffordabilitySuccess": true,
        "affordabilityUnavailableAction": "minimum",
        "minAffordabilityAmount": 50000,
        "minAffordabilityCoverageRatio": 1.0,
        "affordabilityFailureAction": "decline",
        "capEligibleAmountByAffordability": true,
        "affordabilityCapRatio": 0.8,
        "metadata": null
      },
      "createdAt": "2026-05-12T14:32:12.781Z",
      "updatedAt": "2026-05-12T14:32:12.781Z"
    }
  ]
}
```

## 2) Get Policy By Id

Endpoint:
- `GET /api/v1/CreditPolicyConfiguration/{id}`

Sample success response:
```json
{
  "message": "Credit policy configuration retrieved successfully",
  "statusCode": 200,
  "success": true,
  "data": {
    "id": 2,
    "name": "AltPower Product Policy",
    "productId": 45,
    "isDefault": false,
    "isActive": true,
    "isSystemGenerated": true,
    "policy": {
      "requireCreditHistory": true,
      "requireSalary": true,
      "salaryLimitRatio": 0.35,
      "cashflowLimitRatio": 0.2,
      "minSalaryPayments": 4,
      "minimumCreditScore": 320,
      "minimumCreditLimit": 10000,
      "maximumCreditLimit": 1500000,
      "expenseOverInflowPenaltyThreshold": 0.9,
      "expenseOverInflowPenalty": 0.15,
      "maxExpenseOverInflowRatio": 1.2,
      "blockGambling": true,
      "maxGamblingRate": 0.03,
      "maxBettingTransactions": 2,
      "blockAccountSweep": true,
      "minAccountActivity": 0.12,
      "maxInflowIrregularity": 0.45,
      "inflowIrregularityPenalty": 0.1,
      "maxLoanToInflowRate": 0.8,
      "repaymentBonusFactor": 0.1,
      "requireAffordabilitySuccess": true,
      "affordabilityUnavailableAction": "decline",
      "minAffordabilityAmount": 80000,
      "minAffordabilityCoverageRatio": 1.0,
      "affordabilityFailureAction": "decline",
      "capEligibleAmountByAffordability": true,
      "affordabilityCapRatio": 0.75,
      "metadata": null
    },
    "createdAt": "2026-05-12T14:39:11.190Z",
    "updatedAt": "2026-05-12T14:39:11.190Z"
  }
}
```

## 3) Create Policy

Endpoint:
- `POST /api/v1/CreditPolicyConfiguration`

Sample request:
```json
{
  "name": "AltMobile Product Policy",
  "productId": 32,
  "isDefault": false,
  "isActive": true,
  "policy": {
    "requireCreditHistory": true,
    "requireSalary": true,
    "salaryLimitRatio": 0.3,
    "cashflowLimitRatio": 0.2,
    "minSalaryPayments": 3,
    "minimumCreditScore": 300,
    "minimumCreditLimit": 5000,
    "maximumCreditLimit": 500000,
    "expenseOverInflowPenaltyThreshold": 1.0,
    "expenseOverInflowPenalty": 0.2,
    "maxExpenseOverInflowRatio": 0,
    "blockGambling": false,
    "maxGamblingRate": 0.05,
    "maxBettingTransactions": 2147483647,
    "blockAccountSweep": false,
    "minAccountActivity": 0.1,
    "maxInflowIrregularity": 0.5,
    "inflowIrregularityPenalty": 0.1,
    "maxLoanToInflowRate": 1.0,
    "repaymentBonusFactor": 0.1,
    "requireAffordabilitySuccess": true,
    "affordabilityUnavailableAction": "minimum",
    "minAffordabilityAmount": 25000,
    "minAffordabilityCoverageRatio": 0.8,
    "affordabilityFailureAction": "minimum",
    "capEligibleAmountByAffordability": true,
    "affordabilityCapRatio": 0.8,
    "metadata": null
  }
}
```

Sample success response:
```json
{
  "message": "Credit policy configuration created successfully",
  "statusCode": 200,
  "success": true,
  "data": {
    "id": 3,
    "name": "AltMobile Product Policy",
    "productId": 32,
    "isDefault": false,
    "isActive": true,
    "isSystemGenerated": true,
    "policy": {
      "requireCreditHistory": true,
      "requireSalary": true,
      "salaryLimitRatio": 0.3,
      "cashflowLimitRatio": 0.2,
      "minSalaryPayments": 3,
      "minimumCreditScore": 300,
      "minimumCreditLimit": 5000,
      "maximumCreditLimit": 500000,
      "expenseOverInflowPenaltyThreshold": 1.0,
      "expenseOverInflowPenalty": 0.2,
      "maxExpenseOverInflowRatio": 0,
      "blockGambling": false,
      "maxGamblingRate": 0.05,
      "maxBettingTransactions": 2147483647,
      "blockAccountSweep": false,
      "minAccountActivity": 0.1,
      "maxInflowIrregularity": 0.5,
      "inflowIrregularityPenalty": 0.1,
      "maxLoanToInflowRate": 1.0,
      "repaymentBonusFactor": 0.1,
      "requireAffordabilitySuccess": true,
      "affordabilityUnavailableAction": "minimum",
      "minAffordabilityAmount": 25000,
      "minAffordabilityCoverageRatio": 0.8,
      "affordabilityFailureAction": "minimum",
      "capEligibleAmountByAffordability": true,
      "affordabilityCapRatio": 0.8,
      "metadata": null
    },
    "createdAt": "2026-05-12T14:44:55.220Z",
    "updatedAt": "2026-05-12T14:44:55.220Z"
  }
}
```

## 4) Update Policy

Endpoint:
- `PUT /api/v1/CreditPolicyConfiguration/{id}`

Sample request:
```json
{
  "name": "AltMobile Product Policy v2",
  "productId": 32,
  "isDefault": false,
  "isActive": false,
  "policy": {
    "requireCreditHistory": true,
    "requireSalary": false,
    "salaryLimitRatio": 0.28,
    "cashflowLimitRatio": 0.22,
    "minSalaryPayments": 2,
    "minimumCreditScore": 290,
    "minimumCreditLimit": 5000,
    "maximumCreditLimit": 400000,
    "expenseOverInflowPenaltyThreshold": 1.0,
    "expenseOverInflowPenalty": 0.15,
    "maxExpenseOverInflowRatio": 1.3,
    "blockGambling": false,
    "maxGamblingRate": 0.06,
    "maxBettingTransactions": 10,
    "blockAccountSweep": false,
    "minAccountActivity": 0.08,
    "maxInflowIrregularity": 0.55,
    "inflowIrregularityPenalty": 0.08,
    "maxLoanToInflowRate": 1.1,
    "repaymentBonusFactor": 0.08,
    "requireAffordabilitySuccess": true,
    "affordabilityUnavailableAction": "minimum",
    "minAffordabilityAmount": 20000,
    "minAffordabilityCoverageRatio": 0.7,
    "affordabilityFailureAction": "minimum",
    "capEligibleAmountByAffordability": true,
    "affordabilityCapRatio": 0.7,
    "metadata": null
  }
}
```

Sample success response:
```json
{
  "message": "Credit policy configuration updated successfully",
  "statusCode": 200,
  "success": true,
  "data": {
    "id": 3,
    "name": "AltMobile Product Policy v2",
    "productId": 32,
    "isDefault": false,
    "isActive": false,
    "isSystemGenerated": true,
    "policy": {
      "requireCreditHistory": true,
      "requireSalary": false,
      "salaryLimitRatio": 0.28,
      "cashflowLimitRatio": 0.22,
      "minSalaryPayments": 2,
      "minimumCreditScore": 290,
      "minimumCreditLimit": 5000,
      "maximumCreditLimit": 400000,
      "expenseOverInflowPenaltyThreshold": 1.0,
      "expenseOverInflowPenalty": 0.15,
      "maxExpenseOverInflowRatio": 1.3,
      "blockGambling": false,
      "maxGamblingRate": 0.06,
      "maxBettingTransactions": 10,
      "blockAccountSweep": false,
      "minAccountActivity": 0.08,
      "maxInflowIrregularity": 0.55,
      "inflowIrregularityPenalty": 0.08,
      "maxLoanToInflowRate": 1.1,
      "repaymentBonusFactor": 0.08,
      "requireAffordabilitySuccess": true,
      "affordabilityUnavailableAction": "minimum",
      "minAffordabilityAmount": 20000,
      "minAffordabilityCoverageRatio": 0.7,
      "affordabilityFailureAction": "minimum",
      "capEligibleAmountByAffordability": true,
      "affordabilityCapRatio": 0.7,
      "metadata": null
    },
    "createdAt": "2026-05-12T14:44:55.220Z",
    "updatedAt": "2026-05-12T14:48:12.992Z"
  }
}
```

## 5) Set Policy As Default

Endpoint:
- `PATCH /api/v1/CreditPolicyConfiguration/{id}/set-default`

Request body:
- none

Sample success response:
```json
{
  "message": "Credit policy configuration set as default",
  "statusCode": 200,
  "success": true,
  "data": {
    "id": 3,
    "name": "AltMobile Product Policy v2",
    "productId": 32,
    "isDefault": true,
    "isActive": true,
    "isSystemGenerated": true,
    "policy": {
      "requireCreditHistory": true,
      "requireSalary": false,
      "salaryLimitRatio": 0.28,
      "cashflowLimitRatio": 0.22,
      "minSalaryPayments": 2,
      "minimumCreditScore": 290,
      "minimumCreditLimit": 5000,
      "maximumCreditLimit": 400000,
      "expenseOverInflowPenaltyThreshold": 1.0,
      "expenseOverInflowPenalty": 0.15,
      "maxExpenseOverInflowRatio": 1.3,
      "blockGambling": false,
      "maxGamblingRate": 0.06,
      "maxBettingTransactions": 10,
      "blockAccountSweep": false,
      "minAccountActivity": 0.08,
      "maxInflowIrregularity": 0.55,
      "inflowIrregularityPenalty": 0.08,
      "maxLoanToInflowRate": 1.1,
      "repaymentBonusFactor": 0.08,
      "requireAffordabilitySuccess": true,
      "affordabilityUnavailableAction": "minimum",
      "minAffordabilityAmount": 20000,
      "minAffordabilityCoverageRatio": 0.7,
      "affordabilityFailureAction": "minimum",
      "capEligibleAmountByAffordability": true,
      "affordabilityCapRatio": 0.7,
      "metadata": null
    },
    "createdAt": "2026-05-12T14:44:55.220Z",
    "updatedAt": "2026-05-12T14:50:40.871Z"
  }
}
```

## 6) Delete Policy

Endpoint:
- `DELETE /api/v1/CreditPolicyConfiguration/{id}`

### Important rule
- System-generated policies cannot be deleted.
- Frontend should hide/disable Delete when `isSystemGenerated = true`.
- Use update (`isActive = false`) to deactivate instead.

Sample success response (non-system policy only):
```json
{
  "message": "Credit policy configuration deleted successfully",
  "statusCode": 200,
  "success": true,
  "data": null
}
```

Sample error response (system-generated policy):
```json
{
  "message": "System-generated policies cannot be deleted. Set IsActive to false instead.",
  "statusCode": 400,
  "success": false,
  "data": null
}
```

---

## Frontend Implementation Notes

1. Product-specific resolution:
- Backend uses product policy when `productId` matches and policy is active.

2. Fallback resolution:
- If no active product policy exists, backend uses active default policy.
- If no default exists, backend uses internal fallback policy.

3. UI recommendations:
- Show badges: `Default`, `Active/Inactive`, `System`.
- Disable delete for `isSystemGenerated = true`.
- Keep edit enabled for system policies.
- Provide a quick toggle for `isActive`.
