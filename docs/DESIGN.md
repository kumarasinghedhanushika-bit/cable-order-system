

\# System Design – Brightline Cables Order Management System



\## 1. System Overview



The Brightline Cables Order Management System manages cable products, customers, drum inventory, customer orders, cable allocations, and scrap records.



The system is designed to ensure that each order line is allocated from one suitable drum only. It also maintains stock accuracy and provides traceability for every cable cut.



\## 2. Technology Stack



\- \*\*Frontend:\*\* React with Vite

\- \*\*Backend:\*\* Node.js with Express and TypeScript

\- \*\*Database:\*\* PostgreSQL

\- \*\*ORM:\*\* Prisma

\- \*\*Validation:\*\* Zod

\- \*\*Testing:\*\* Vitest



\## 3. System Architecture



The system follows a client-server architecture.



1\. The React frontend sends HTTP requests to the backend API.

2\. Express handles incoming requests and routes them to the relevant controllers.

3\. Controllers validate request data and call the required services.

4\. Services execute business logic, including drum selection and order creation.

5\. Prisma communicates with the PostgreSQL database.

6\. The API returns JSON responses to the frontend.



\### Main Backend Layers



| Layer | Responsibility |

|---|---|

| Routes | Define API endpoints |

| Controllers | Handle HTTP requests and responses |

| Services | Implement business logic |

| Utils | Provide reusable logic such as drum selection |

| Prisma | Database access and transactions |



\## 4. Database Design



The database contains the following main entities.



\### Product



Stores cable product information.



\- Product ID

\- Product code

\- Product name

\- Number of cores

\- Cross-section

\- Colour

\- Price per metre

\- Minimum cut length

\- Product status



A product can have multiple drums and order lines.



\### Drum



Stores individual cable drum information.



\- Drum ID

\- Lot number

\- Product ID

\- Original metres

\- Remaining metres

\- Received date



Each drum belongs to one product. A drum can be used for multiple allocations over time.



\### Customer



Stores customer information.



\- Customer ID

\- Name

\- Phone number

\- Email

\- Customer type



Customer types are Dealer, Contractor, and Retail.



\### Order



Stores customer order information.



\- Order ID

\- Order number

\- Customer ID

\- Order status

\- Created date



Each order belongs to one customer and can contain multiple order lines.



\### OrderLine



Stores the cable products and quantities requested in an order.



\- Order line ID

\- Order ID

\- Product ID

\- Requested length in metres

\- Historical price per metre

\- Line total



The price is stored when the order is created so that later product price changes do not affect previous orders.



\### Allocation



Records the drum selected for an order line.



\- Allocation ID

\- Order line ID

\- Drum ID

\- Cut metres

\- Leftover metres

\- Created date



Each order line is allocated from one drum only.



\### ScrapRecord



Records cable lengths that become scrap after cutting.



\- Scrap record ID

\- Drum ID

\- Scrap metres

\- Recorded date



These records support monthly scrap reporting.



\## 5. Main Relationships



\- One Product can have many Drums.

\- One Product can appear in many OrderLines.

\- One Customer can have many Orders.

\- One Order can have many OrderLines.

\- One OrderLine has one Allocation.

\- One Drum can have many Allocations over time.

\- One Drum can have many ScrapRecords.



\## 6. Drum Selection Logic



The system uses an automatic drum selection function.



When an order line is submitted:



1\. Find drums belonging to the requested product.

2\. Ignore drums that do not have enough remaining metres.

3\. Select the suitable drum with the lowest remaining metres.

4\. If multiple drums have the same remaining length, select the oldest drum based on received date.

5\. If the received dates are also equal, use the drum ID as a final tie-breaker.



The entire requested length must come from one drum. The system never combines multiple drums for one order line.



\### Example



If a customer requests 100 metres and the available drums contain:



| Drum | Remaining metres |

|---|---:|

| L-1001 | 500 |

| L-1002 | 120 |

| L-1003 | 250 |



The system selects L-1002 because it has the lowest remaining length that can satisfy the request.



\## 7. Leftover and Scrap Handling



After allocating the requested cable length:



\- Calculate the leftover metres.

\- If the leftover is 3 metres or more, keep it as available stock.

\- If the leftover is less than 3 metres, record it as scrap and set the drum's remaining metres to zero.



The allocation record retains the calculated leftover length for traceability.



\## 8. Order Processing



Orders follow these status transitions:



\- PLACED → CUT

\- CUT → SHIPPED

\- PLACED → CANCELLED



An order can only be cancelled while it is in the PLACED state.



SHIPPED and CANCELLED are terminal states.



\## 9. Transaction and Concurrency Handling



Order creation is handled inside a single database transaction.



The transaction includes:



1\. Customer and product validation.

2\. Order creation.

3\. Drum selection for each order line.

4\. Stock updates.

5\. Order line creation.

6\. Allocation creation.

7\. Scrap record creation when required.



If any order line cannot be allocated, the transaction is rolled back. This prevents partially created orders and incorrect stock updates.



The system uses PostgreSQL Serializable transaction isolation to help prevent concurrent transactions from consuming the same stock.



Stock updates also check the drum's previous remaining quantity. If the stock has changed, the update is rejected.



Serialization conflicts are retried a limited number of times.



\## 10. Pricing



The system stores the product price per metre on each order line at the time the order is created.



The line total is calculated using:



\*\*Line Total = Requested Metres × Price Per Metre\*\*



No customer-type discount formula has been provided in the assignment. Therefore, the current implementation uses the product's standard price for all customer types.



\## 11. API Design



Main API endpoints include:



| Method | Endpoint | Purpose |

|---|---|---|

| GET | /api/products | Get products and available stock totals |

| GET | /api/products/:code/drums | Get drums belonging to a product |

| POST | /api/orders | Create an order with automatic drum allocation |

| GET | /api/orders | Get orders |

| GET | /api/orders/:id | Get order details and allocations |

| PATCH | /api/orders/:id | Update order status |



\## 12. Assumptions



\- Cable lengths are measured in whole metres.

\- Each order line must satisfy the product's minimum cut length.

\- Only ACTIVE products can be ordered.

\- One order line must be supplied from one drum.

\- Drums with insufficient stock cannot be selected.

\- Leftovers below 3 metres become scrap.

\- Customer-type discounts are not applied because no discount rules were specified.

\- Historical order prices remain unchanged when product prices are updated.



\## 13. Future Improvements



\- Add role-based authentication and authorization.

\- Add detailed stock and scrap reports.

\- Add customer-specific pricing when discount rules are defined.

\- Improve inventory reporting and dashboard features.



