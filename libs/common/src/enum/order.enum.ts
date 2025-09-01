export enum OrderStatus {
  INITIAL = 'initial',
  TO_SHIP = 'to_ship',
  IN_SHIPPING = 'in_shipping',
  COMPLETED = 'complete',
  CANCELLED = 'cancelled',
  INTERNAL_ERROR = 'internal_error',
}
export enum OrderType {
  CONTENT = 'content',
  ITEM = 'item',
}
