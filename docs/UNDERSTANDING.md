
# Cable Order Management System

## 1. System Summary

Brightline Cables needs a system to manage cable products, warehouse drums and customer orders.
The system will be used by sales staff and warehouse staff.
Customers can order specific cable lengths instead of buying complete drums.
Each order line must be allocated to one suitable drum.
The system must track remaining cable, cable scrap and customer order details.
It must preserve the price charged when an order was created.
It must prevent invalid orders and incorrect stock updates.

## 2. Business Entities and Relationships

- Product: Stores cable product information.
- Drum: Stores cable stock received into the warehouse.
- Customer: Stores customer details and customer type.
- Order: Stores customer orders and their status.
- OrderLine: Stores each product and requested length in an order.
- Allocation: Records which drum supplied each order line.
- ScrapRecord: Records cable discarded as scrap.

### Relationships

- One Product has many Drums.
- One Customer has many Orders.
- One Order has many OrderLines.
- One Product can appear in many OrderLines.
- One Drum can have many Allocations over time.
- One Allocation belongs to one OrderLine and one Drum.
- One Drum can have many ScrapRecords.

## 3. Questions and Assumptions

### Question 1: How are customer discounts calculated?
Assumption: Dealer, contractor and retail prices will be handled using an explicit pricing rule. Until confirmed, the seeded product price will be used for all customers.
Impact: The pricing logic can be extended when discount rules are confirmed.

### Question 2: When is stock reserved?
Assumption: Stock is reserved when an order is placed and physically deducted when it is cut.
Impact: This prevents two orders from using the same available cable.

### Question 3: What happens when an order is cancelled?
Assumption: Only placed orders can be cancelled. Any reserved stock is released.
Impact: Stock availability must be updated when an order is cancelled.

### Question 4: Can discontinued products still be sold?
Assumption: Existing stock of discontinued products can be sold, but new stock cannot be added without an explicit business decision.
Impact: Product status and drum availability must be checked separately.

### Question 5: What happens to cable shorter than 3 metres?
Assumption: Any remaining length below 3 metres after cutting is recorded as scrap and is no longer available for sale.
Impact: Scrap quantity and date must be stored.

### Question 6: Can an order line use multiple drums?
Assumption: One order line must be fulfilled from one drum only.
Impact: Each order line has one drum allocation.

## 4. Five Most Important Business Rules

1. Every order line must be cut from one drum only.
2. The system must select the eligible drum with the least remaining cable; ties are resolved using the oldest received date.
3. The system must never allocate more cable than the drum has available.
4. Any leftover cable below 3 metres after a cut must be recorded as scrap.
5. An order can only be cancelled while its status is placed.

## 5. Main Risks

- Incorrect stock allocation.
- Two simultaneous orders using the same cable.
- Losing the original price of an order.
- Failing to record scrap.
- Allowing invalid order status changes.
