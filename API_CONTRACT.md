# SettleUp – Complete API Contract

**Project:** SettleUp – Group Expense Splitter & Settlement Tracker  
**Backend:** Java, Spring Boot, Spring Security, Spring Data JPA, PostgreSQL  
**Frontend:** React, TypeScript, Redux Toolkit, Axios, Tailwind CSS

---

# 1. API Configuration

**Base URL**

```text
http://localhost:8080/api/v1
```

**Frontend URL**

```text
http://localhost:5173
```

**Database:** PostgreSQL  
**Database name:** settleup  
**Port:** 5432

### Common Headers

For authenticated requests:

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

Authentication endpoints do not require a JWT.

### HTTP Methods

| Method | Purpose |
|---|---|
| GET | Retrieve data |
| POST | Create a resource or perform an operation |
| PUT | Replace/update a resource |
| PATCH | Partially update a resource |
| DELETE | Delete a resource |

**Important:** HTTP methods are selected separately from URLs. Never append `/put`, `/patch`, or `/get` to an endpoint.

---

# 2. Standard Response Structure

All successful API responses should follow this structure:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

For errors:

```json
{
  "success": false,
  "message": "Invalid request",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ],
  "timestamp": "2026-12-20T10:30:00"
}
```

Use appropriate HTTP status codes:

| Status | Meaning |
|---|---|
| 200 | Success |
| 201 | Resource created |
| 204 | Successful deletion, no response body |
| 400 | Invalid request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 422 | Business-rule validation failure |
| 500 | Internal server error |

Money values must be represented as decimal strings in JSON, such as `"500.00"`.

---

# 3. Authentication APIs

## 3.1 Register User

**POST** `/auth/register`

Request:

```json
{
  "fullName": "Varshith",
  "email": "varshith@gmail.com",
  "password": "Password@123"
}
```

Response – 201:

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "userId": "user-uuid-1",
    "fullName": "Varshith",
    "email": "varshith@gmail.com",
    "createdAt": "2026-12-20T10:00:00"
  }
}
```

## 3.2 Login

**POST** `/auth/login`

Request:

```json
{
  "email": "varshith@gmail.com",
  "password": "Password@123"
}
```

Response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "jwt-token",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "user": {
      "id": "user-uuid-1",
      "fullName": "Varshith",
      "email": "varshith@gmail.com"
    }
  }
}
```

## 3.3 Get Current User

**GET** `/auth/me`

Response:

```json
{
  "success": true,
  "data": {
    "id": "user-uuid-1",
    "fullName": "Varshith",
    "email": "varshith@gmail.com",
    "createdAt": "2026-12-20T10:00:00"
  }
}
```

## 3.4 Update Profile

**PATCH** `/auth/me`

Request:

```json
{
  "fullName": "Varshith Reddy"
}
```

## 3.5 Change Password

**PATCH** `/auth/change-password`

Request:

```json
{
  "currentPassword": "Password@123",
  "newPassword": "NewPassword@123"
}
```

---

# 4. Group Management APIs

## 4.1 Create Group

**POST** `/groups`

Request:

```json
{
  "name": "Goa Trip",
  "description": "Friends trip expenses",
  "category": "TRIP"
}
```

Response:

```json
{
  "success": true,
  "message": "Group created successfully",
  "data": {
    "id": "group-uuid-1",
    "name": "Goa Trip",
    "description": "Friends trip expenses",
    "category": "TRIP",
    "createdBy": "user-uuid-1",
    "createdAt": "2026-12-20T10:00:00"
  }
}
```

The creator automatically becomes the ADMIN of the group.

## 4.2 Get All My Groups

**GET** `/groups`

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "group-uuid-1",
      "name": "Goa Trip",
      "category": "TRIP",
      "memberCount": 4,
      "totalExpenses": "12500.00",
      "myBalance": "-500.00"
    }
  ]
}
```

## 4.3 Get Group Details

**GET** `/groups/{groupId}`

Response:

```json
{
  "success": true,
  "data": {
    "id": "group-uuid-1",
    "name": "Goa Trip",
    "description": "Friends trip expenses",
    "category": "TRIP",
    "createdBy": "user-uuid-1",
    "members": [
      {
        "userId": "user-uuid-1",
        "fullName": "Varshith",
        "email": "varshith@gmail.com",
        "role": "ADMIN"
      },
      {
        "userId": "user-uuid-2",
        "fullName": "Rahul",
        "email": "rahul@gmail.com",
        "role": "MEMBER"
      }
    ],
    "totalExpenses": "12500.00",
    "createdAt": "2026-12-20T10:00:00"
  }
}
```

## 4.4 Add Member

**POST** `/groups/{groupId}/members`

Request:

```json
{
  "email": "rahul@gmail.com"
}
```

Response:

```json
{
  "success": true,
  "message": "Member added successfully",
  "data": {
    "userId": "user-uuid-2",
    "fullName": "Rahul",
    "email": "rahul@gmail.com",
    "role": "MEMBER"
  }
}
```

## 4.5 Get Group Members

**GET** `/groups/{groupId}/members`

## 4.6 Remove Member

**DELETE** `/groups/{groupId}/members/{userId}`

Only an authorized group admin can perform this action. Do not allow removal if it would invalidate outstanding financial records.

## 4.7 Update Group

**PUT** `/groups/{groupId}`

Request:

```json
{
  "name": "Goa Trip 2027",
  "description": "Updated trip details",
  "category": "TRIP"
}
```

## 4.8 Delete Group

**DELETE** `/groups/{groupId}`

Only the group admin can delete a group. Apply restrictions when financial records remain outstanding.

---

# 5. Expense Management APIs

## 5.1 Add Expense – Equal Split

**POST** `/groups/{groupId}/expenses`

Request:

```json
{
  "title": "Dinner",
  "description": "Dinner at restaurant",
  "totalAmount": "1200.00",
  "paidBy": "user-uuid-1",
  "splitType": "EQUAL",
  "category": "FOOD",
  "expenseDate": "2026-12-20",
  "participants": [
    {
      "userId": "user-uuid-1"
    },
    {
      "userId": "user-uuid-2"
    },
    {
      "userId": "user-uuid-3"
    }
  ]
}
```

Backend calculates each participant's share.

For three participants, the shares are ₹400 each.

## 5.2 Add Expense – Exact Split

**POST** `/groups/{groupId}/expenses`

Request:

```json
{
  "title": "Shopping",
  "totalAmount": "1500.00",
  "paidBy": "user-uuid-1",
  "splitType": "EXACT",
  "category": "SHOPPING",
  "expenseDate": "2026-12-20",
  "participants": [
    {
      "userId": "user-uuid-1",
      "amount": "500.00"
    },
    {
      "userId": "user-uuid-2",
      "amount": "700.00"
    },
    {
      "userId": "user-uuid-3",
      "amount": "300.00"
    }
  ]
}
```

The sum of participant amounts must equal the total expense.

## 5.3 Add Expense – Percentage Split

**POST** `/groups/{groupId}/expenses`

Request:

```json
{
  "title": "Hotel Booking",
  "totalAmount": "10000.00",
  "paidBy": "user-uuid-1",
  "splitType": "PERCENTAGE",
  "category": "TRAVEL",
  "expenseDate": "2026-12-20",
  "participants": [
    {
      "userId": "user-uuid-1",
      "percentage": "50.00"
    },
    {
      "userId": "user-uuid-2",
      "percentage": "30.00"
    },
    {
      "userId": "user-uuid-3",
      "percentage": "20.00"
    }
  ]
}
```

The total percentage must equal 100%.

## 5.4 Get Group Expenses

**GET** `/groups/{groupId}/expenses`

Optional query parameters:

```text
?page=0&size=10&sortBy=expenseDate&direction=DESC&category=FOOD
```

Response:

```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": "expense-uuid-1",
        "title": "Dinner",
        "totalAmount": "1200.00",
        "paidBy": {
          "id": "user-uuid-1",
          "fullName": "Varshith"
        },
        "splitType": "EQUAL",
        "category": "FOOD",
        "expenseDate": "2026-12-20",
        "createdAt": "2026-12-20T10:00:00"
      }
    ],
    "page": 0,
    "size": 10,
    "totalElements": 1,
    "totalPages": 1
  }
}
```

## 5.5 Get Expense Details

**GET** `/expenses/{expenseId}`

Response should include expense details and all participant shares.

## 5.6 Update Expense

**PUT** `/expenses/{expenseId}`

Use the same request structure as the create-expense API.

Recalculate affected balances after updating the expense. Restrict edits when associated settlements make the change unsafe.

## 5.7 Delete Expense

**DELETE** `/expenses/{expenseId}`

Only authorized users can delete expenses. Recalculate balances and enforce restrictions on expenses associated with completed settlements.

---

# 6. Balance APIs

## 6.1 Get Group Balances

**GET** `/groups/{groupId}/balances`

Response:

```json
{
  "success": true,
  "data": {
    "groupId": "group-uuid-1",
    "balances": [
      {
        "userId": "user-uuid-1",
        "fullName": "Varshith",
        "totalPaid": "2000.00",
        "totalShare": "1000.00",
        "totalSettlementsPaid": "0.00",
        "totalSettlementsReceived": "0.00",
        "netBalance": "1000.00",
        "status": "GETS_BACK"
      },
      {
        "userId": "user-uuid-2",
        "fullName": "Rahul",
        "totalPaid": "0.00",
        "totalShare": "1000.00",
        "totalSettlementsPaid": "0.00",
        "totalSettlementsReceived": "0.00",
        "netBalance": "-1000.00",
        "status": "OWES"
      }
    ]
  }
}
```

Balance calculation:

```text
Net Balance =
Total Paid
- Total Expense Share
+ Total Settlements Paid
- Total Settlements Received
```

Positive balance means the user should receive money.

Negative balance means the user owes money.

Zero means the user's balance is settled.

## 6.2 Get Dashboard

**GET** `/dashboard`

Response:

```json
{
  "success": true,
  "data": {
    "youOwe": "1500.00",
    "youAreOwed": "3000.00",
    "netBalance": "1500.00",
    "totalExpenses": "15000.00",
    "activeGroups": 4,
    "totalSettlements": "5000.00",
    "recentExpenses": [],
    "recentSettlements": [],
    "recentTransactions": []
  }
}
```

Definitions:

- `youOwe`: Sum of the user's negative outstanding balances, as a positive amount.
- `youAreOwed`: Sum of the user's positive outstanding balances.
- `netBalance`: You Are Owed minus You Owe.

---

# 7. Debt Simplification APIs

## 7.1 Get Simplified Debts

**GET** `/groups/{groupId}/simplified-debts`

Response:

```json
{
  "success": true,
  "data": {
    "groupId": "group-uuid-1",
    "totalOutstanding": "1500.00",
    "suggestedTransactions": [
      {
        "fromUserId": "user-uuid-2",
        "fromUserName": "Rahul",
        "toUserId": "user-uuid-1",
        "toUserName": "Varshith",
        "amount": "1000.00"
      },
      {
        "fromUserId": "user-uuid-3",
        "fromUserName": "Kiran",
        "toUserId": "user-uuid-1",
        "toUserName": "Varshith",
        "amount": "500.00"
      }
    ],
    "numberOfPayments": 2
  }
}
```

These are payment suggestions, not completed transactions.

Use a greedy creditor-debtor matching algorithm for practical debt simplification. It reduces unnecessary transfers but does not guarantee the mathematically smallest possible number of payments in every case.

---

# 8. Settlement APIs

A settlement records repayment of an outstanding group debt.

Manual settlements can be recorded for repayments made outside SettleUp, such as cash or a separately completed bank transfer.

## 8.1 Record Settlement

**POST** `/groups/{groupId}/settlements`

Request:

```json
{
  "paidBy": "user-uuid-2",
  "receivedBy": "user-uuid-1",
  "amount": "500.00",
  "paymentMethod": "CASH",
  "paymentDate": "2026-12-20",
  "transactionReference": null,
  "notes": "Partial repayment"
}
```

Response:

```json
{
  "success": true,
  "message": "Settlement recorded successfully",
  "data": {
    "id": "settlement-uuid-1",
    "groupId": "group-uuid-1",
    "paidBy": "user-uuid-2",
    "receivedBy": "user-uuid-1",
    "amount": "500.00",
    "paymentMethod": "CASH",
    "paymentDate": "2026-12-20",
    "status": "COMPLETED"
  }
}
```

## 8.2 Get Group Settlements

**GET** `/groups/{groupId}/settlements`

## 8.3 Get Settlement Details

**GET** `/settlements/{settlementId}`

## 8.4 Get My Settlements

**GET** `/settlements/my`

Optional query parameters:

```text
?page=0&size=10
```

---

# 9. Internal Wallet APIs

**Purpose:** SettleUp has an internal wallet ledger for simulated in-app credits. Transfers update balances inside the application only. They do not move actual money between bank accounts.

## 9.1 Get My Wallet

**GET** `/wallets/me`

Response:

```json
{
  "success": true,
  "data": {
    "walletId": "wallet-uuid-1",
    "userId": "user-uuid-1",
    "balance": "5000.00",
    "currency": "INR",
    "status": "ACTIVE"
  }
}
```

## 9.2 Set Transaction PIN

**POST** `/wallets/pin/set`

Request:

```json
{
  "pin": "1234",
  "confirmPin": "1234"
}
```

Response:

```json
{
  "success": true,
  "message": "Transaction PIN created successfully"
}
```

Store only a secure hash of the PIN. Never store the original PIN.

## 9.3 Change Transaction PIN

**PATCH** `/wallets/pin`

Request:

```json
{
  "currentPin": "1234",
  "newPin": "5678",
  "confirmNewPin": "5678"
}
```

## 9.4 Transfer Money

**POST** `/wallets/transfer`

Request:

```json
{
  "receiverId": "user-uuid-2",
  "groupId": "group-uuid-1",
  "amount": "500.00",
  "transactionPin": "1234",
  "idempotencyKey": "unique-request-key"
}
```

Response:

```json
{
  "success": true,
  "message": "Money transferred successfully",
  "data": {
    "transactionId": "transaction-uuid-1",
    "senderId": "user-uuid-1",
    "receiverId": "user-uuid-2",
    "amount": "500.00",
    "status": "SUCCESS",
    "transactionDate": "2026-12-20T10:30:00"
  }
}
```

Backend responsibilities:

1. Authenticate the sender.
2. Validate the receiver and group.
3. Verify the sender's transaction PIN.
4. Check wallet status and available balance.
5. Check the outstanding debt when the transfer is a group settlement.
6. Deduct money from the sender's wallet.
7. Credit money to the receiver's wallet.
8. Create a wallet transaction record.
9. Create the corresponding settlement for a group repayment.
10. Commit all related database changes together.

All steps must run inside a database transaction. Protect against concurrent transfers and duplicate requests.

For a group repayment, do not allow the transfer to exceed the outstanding amount owed to that receiver.

For transfers unrelated to group expenses, `groupId` may be null and no group settlement should be created.

## 9.5 Get Wallet Transaction History

**GET** `/wallets/transactions`

Optional query parameters:

```text
?page=0&size=10&type=TRANSFER&status=SUCCESS
```

Response:

```json
{
  "success": true,
  "data": {
    "content": [
      {
        "transactionId": "transaction-uuid-1",
        "type": "TRANSFER",
        "direction": "DEBIT",
        "counterpartyId": "user-uuid-2",
        "counterpartyName": "Rahul",
        "amount": "500.00",
        "status": "SUCCESS",
        "transactionDate": "2026-12-20T10:30:00"
      }
    ],
    "page": 0,
    "size": 10,
    "totalElements": 1,
    "totalPages": 1
  }
}
```

## 9.6 Get Transaction Details

**GET** `/wallets/transactions/{transactionId}`

Only the sender, receiver, or an authorized administrator may view the transaction details.

## 9.7 Add Demo Wallet Credits

**POST** `/admin/wallets/{userId}/credits`

This endpoint is for controlled testing/demo credits only. It must be restricted to ADMIN users.

Request:

```json
{
  "amount": "2000.00",
  "reason": "Initial demo wallet credit"
}
```

Response:

```json
{
  "success": true,
  "message": "Demo credits added successfully",
  "data": {
    "userId": "user-uuid-1",
    "creditedAmount": "2000.00",
    "currentBalance": "2000.00"
  }
}
```

Do not expose a public endpoint that lets any user arbitrarily add money to their own wallet.

---

# 10. Notifications APIs (Optional Enhancement)

## 10.1 Get Notifications

**GET** `/notifications`

## 10.2 Mark Notification as Read

**PATCH** `/notifications/{notificationId}/read`

## 10.3 Mark All Notifications as Read

**PATCH** `/notifications/read-all`

Possible notification events:

- Added to a group.
- New expense added.
- Someone paid you.
- Someone recorded a settlement.
- You owe someone money.
- Wallet transfer received.

---

# 11. Enums and Allowed Values

The frontend and backend must use exactly the same enum values.

### GroupCategory

```text
TRIP
HOME
FRIENDS
OFFICE
OTHER
```

### GroupRole

```text
ADMIN
MEMBER
```

### SplitType

```text
EQUAL
EXACT
PERCENTAGE
```

### ExpenseCategory

```text
FOOD
TRAVEL
SHOPPING
RENT
UTILITIES
ENTERTAINMENT
HEALTH
OTHER
```

### SettlementPaymentMethod

```text
CASH
UPI
BANK_TRANSFER
OTHER
```

For manually recorded settlements, these values describe the external repayment method. They do not imply that SettleUp processed that payment.

### BalanceStatus

```text
OWES
GETS_BACK
SETTLED
```

### WalletStatus

```text
ACTIVE
BLOCKED
```

### WalletTransactionType

```text
TRANSFER
ADMIN_CREDIT
```

### WalletTransactionStatus

```text
SUCCESS
FAILED
```

### TransactionDirection

```text
DEBIT
CREDIT
```

---

# 12. Database Entities

The backend should implement these entities.

## User

| Field | Type |
|---|---|
| id | UUID |
| fullName | String |
| email | String, unique |
| password | String (hashed) |
| createdAt | LocalDateTime |
| updatedAt | LocalDateTime |

## Group

Table name: `expense_groups`

| Field | Type |
|---|---|
| id | UUID |
| name | String |
| description | String |
| category | GroupCategory |
| createdBy | User |
| createdAt | LocalDateTime |
| updatedAt | LocalDateTime |

## GroupMember

| Field | Type |
|---|---|
| id | UUID |
| group | Group |
| user | User |
| role | GroupRole |
| joinedAt | LocalDateTime |

Unique constraint: `group_id + user_id`.

## Expense

| Field | Type |
|---|---|
| id | UUID |
| group | Group |
| title | String |
| description | String |
| totalAmount | BigDecimal |
| paidBy | User |
| splitType | SplitType |
| category | ExpenseCategory |
| expenseDate | LocalDate |
| createdBy | User |
| createdAt | LocalDateTime |
| updatedAt | LocalDateTime |

## ExpenseSplit

| Field | Type |
|---|---|
| id | UUID |
| expense | Expense |
| user | User |
| shareAmount | BigDecimal |
| percentage | BigDecimal, nullable |

Unique constraint: `expense_id + user_id`.

## Settlement

| Field | Type |
|---|---|
| id | UUID |
| group | Group |
| paidBy | User |
| receivedBy | User |
| amount | BigDecimal |
| paymentDate | LocalDate |
| paymentMethod | SettlementPaymentMethod |
| transactionReference | String, nullable |
| notes | String |
| createdAt | LocalDateTime |

## Wallet

| Field | Type |
|---|---|
| id | UUID |
| user | User, unique |
| balance | BigDecimal |
| currency | String |
| status | WalletStatus |
| createdAt | LocalDateTime |
| updatedAt | LocalDateTime |

## WalletTransaction

| Field | Type |
|---|---|
| id | UUID |
| senderWallet | Wallet, nullable for credits |
| receiverWallet | Wallet |
| amount | BigDecimal |
| type | WalletTransactionType |
| status | WalletTransactionStatus |
| idempotencyKey | String, unique |
| group | Group, nullable |
| createdAt | LocalDateTime |

## WalletSecurity

| Field | Type |
|---|---|
| id | UUID |
| user | User, unique |
| pinHash | String |
| failedAttempts | Integer |
| lockedUntil | LocalDateTime, nullable |
| updatedAt | LocalDateTime |

Never return `password` or `pinHash` in API responses.

---

# 13. Business Rules – Mandatory for Backend

1. A user can access only groups in which they are a member.
2. Only group admins can perform admin-level group operations.
3. An expense payer must belong to the group.
4. All expense participants must belong to the group.
5. Exact split amounts must equal the total expense.
6. Percentage split must total exactly 100%.
7. Equal splits must handle paise-level rounding correctly.
8. Use `BigDecimal` for all financial calculations.
9. Use PostgreSQL `NUMERIC(12,2)` for money.
10. Derive balances from expenses, splits, and settlements; do not manually overwrite balances.
11. Settlement amounts cannot exceed the outstanding debt.
12. Partial settlements must be supported.
13. Debt suggestions must not create actual settlements.
14. Wallet transfers must not allow negative balances.
15. Wallet PIN must be securely hashed and verified on the backend.
16. Apply PIN attempt limits and temporary account locking.
17. Use `@Transactional` for expense creation, settlement recording, and wallet transfers.
18. Use locking or equivalent concurrency protection to prevent double spending.
19. Wallet transfers must be idempotent using an idempotency key.
20. A successful wallet repayment must create its corresponding group settlement in the same database transaction.
21. Do not permit a user to credit their own wallet through an unrestricted public API.
22. Wallet transfers represent simulated in-app credits, not actual cash movement.

---

# 14. Backend Package Structure

```text
com.settleup
│
├── config
│   ├── SecurityConfig
│   ├── CorsConfig
│   └── OpenApiConfig
│
├── controller
│   ├── AuthController
│   ├── GroupController
│   ├── GroupMemberController
│   ├── ExpenseController
│   ├── BalanceController
│   ├── DashboardController
│   ├── DebtSimplificationController
│   ├── SettlementController
│   ├── WalletController
│   ├── WalletTransactionController
│   └── AdminWalletController
│
├── dto
│   ├── request
│   └── response
│
├── entity
│
├── enums
│
├── repository
│
├── security
│
├── exception
│
├── service
│   ├── AuthService
│   ├── GroupService
│   ├── ExpenseService
│   ├── BalanceService
│   ├── DebtSimplificationService
│   ├── SettlementService
│   ├── WalletService
│   └── WalletTransactionService
│
└── util
```

---

# 15. Frontend API Integration Structure

```text
frontend/src/
│
├── api/
│   ├── axiosInstance.ts
│   ├── authApi.ts
│   ├── groupApi.ts
│   ├── expenseApi.ts
│   ├── balanceApi.ts
│   ├── settlementApi.ts
│   ├── walletApi.ts
│   └── notificationApi.ts
│
├── app/
│   └── store.ts
│
├── features/
│   ├── auth/
│   ├── groups/
│   ├── expenses/
│   ├── balances/
│   ├── settlements/
│   └── wallet/
│
├── components/
├── pages/
├── hooks/
├── layouts/
├── routes/
└── types/
```

Frontend environment variable:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

Axios should automatically attach the JWT to authenticated requests and handle common API errors.

---

# 16. Development Responsibilities

## Backend Developer

- Implement all APIs in this contract.
- Create entities, repositories, DTOs, and services.
- Implement JWT authentication and authorization.
- Implement expense splitting and balance calculations.
- Implement debt simplification.
- Implement settlements.
- Implement internal wallet and PIN verification.
- Add database constraints and transaction safety.
- Test endpoints using Postman.
- Document endpoints using Swagger/OpenAPI.

## Frontend Developer

- Implement login and registration.
- Build dashboard and group pages.
- Build expense creation forms for all three split types.
- Display group balances and simplified debts.
- Implement settlement forms.
- Build wallet balance and transaction history.
- Implement PIN creation and the Send Money confirmation screen.
- Integrate APIs using Axios.
- Handle loading, success, validation, and error states.
- Protect authenticated routes.

---

# 17. Integration Sequence

Both developers should integrate features in this order:

| Phase | Feature | Integration requirement |
|---|---|---|
| 1 | Authentication | Register, login, JWT |
| 2 | Groups | Create groups, add members |
| 3 | Expenses | Create, view, update expenses |
| 4 | Balances | Verify balance calculations |
| 5 | Debt simplification | Display suggested repayments |
| 6 | Settlements | Record full and partial repayments |
| 7 | Wallet | PIN, wallet balance, transfer |
| 8 | Dashboard | Combine all financial data |
| 9 | Notifications | Display activity notifications |
| 10 | Testing | Test complete multi-user workflows |

**Final integration rule:** The frontend must use the exact request and response structures in this document. If either developer proposes an API change, both developers must agree and update this contract before implementing it.