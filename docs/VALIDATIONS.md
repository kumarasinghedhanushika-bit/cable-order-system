# Validation Rules

This document describes the validation rules applied in the Cable Order System, including the validation layer, implementation mechanism, and expected failure response.

## Validation Rules

| No. | Validation Rule | Layer | Implementation | Failure Response |
|---|---|---|---|---|
| 1 | Customer must exist | Service | Check customer using Prisma before creating an order | HTTP 404 – CUSTOMER_NOT_FOUND |
| 2 | Product must exist | Service | Check product using Prisma before processing an order line | HTTP 404 – PRODUCT_NOT_FOUND |
| 3 | Product must be active | Service | Check product status before allowing an order | HTTP 409 – PRODUCT_DISCONTINUED |
| 4 | Order must contain at least one line | API | Zod array validation with minimum length of 1 | HTTP 400 – VALIDATION_ERROR |
| 5 | Product ID must be a positive integer | API | Zod positive integer validation | HTTP 400 – VALIDATION_ERROR |
| 6 | Requested cable length must be a whole number | API / Service | Zod integer validation and service-level integer check | HTTP 400 – INVALID_CUT_LENGTH |
| 7 | Requested length must meet the product minimum cut length | Service | Compare requested length with product minCutLength | HTTP 400 – INVALID_CUT_LENGTH |
| 8 | A single drum must contain the full requested length | Service | Drum selection function filters drums with sufficient remaining metres | HTTP 409 – INSUFFICIENT_STOCK |
| 9 | A drum must belong to the requested product | Service | Drum selection filters by productId | No suitable drum; HTTP 409 – INSUFFICIENT_STOCK |
| 10 | A drum must not have negative remaining metres | Database | Database CHECK constraint | Database constraint error |
| 11 | Original drum length must be positive | Database | Database CHECK constraint | Database constraint error |
| 12 | Drum remaining length must not exceed original length | Database | Database CHECK constraint | Database constraint error |
| 13 | Order number must be unique | Database | Unique constraint on orderNumber | HTTP 409 – Duplicate order number |
| 14 | Product code must be unique | Database | Unique constraint on product code | HTTP 409 – Duplicate product code |
| 15 | One order line can have only one drum allocation | Database | Unique constraint on Allocation.orderLineId | Database constraint error |
| 16 | Order status changes must follow allowed transitions | Service | Check current and requested status before updating | HTTP 409 – INVALID_STATUS_TRANSITION |
| 17 | Only PLACED orders can be cancelled | Service | Check current order status before cancellation | HTTP 409 – INVALID_STATUS_TRANSITION |
| 18 | Stock updates must not overwrite concurrent changes | Database / Service | Serializable transaction and conditional stock update | Transaction retry or HTTP 409 – STOCK_CONFLICT |

## Important Business Validations

### Drum Allocation

Each requested order line must be allocated from one drum only. The system must never combine cable from multiple drums to fulfil one order line.

The system selects the suitable drum with the least remaining cable that can fulfil the requested length. If multiple drums have the same remaining length, the oldest received drum is selected first.

### Scrap Handling

After cutting, the remaining length is calculated. If the leftover is less than 3 metres, it is recorded as scrap and the drum remaining length is set to zero. Otherwise, the leftover cable remains available on the drum.

### Order Status

Allowed order status transitions are:

- PLACED → CUT
- PLACED → CANCELLED
- CUT → SHIPPED

SHIPPED and CANCELLED orders are terminal states and cannot be changed further.

### Transaction Safety

Order creation, order lines, drum allocations, stock updates, and scrap records are processed within a single database transaction. If any operation fails, the transaction is rolled back to prevent partial orders and incorrect stock values.

## Assumptions

- Cable lengths are measured in whole metres.
- Each product defines its own minimum cut length.
- Only ACTIVE products can be ordered.
- A single order line must be fulfilled from one drum.
- The scrap threshold is less than 3 metres.
- Customer-type discounts are not applied because the assignment does not specify a discount formula.dir api\prisma
