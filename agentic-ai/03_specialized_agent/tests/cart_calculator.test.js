const { calculateTotal } = require('../src/cart_calculator');

describe('calculateTotal', () => {
  test('should_return_zero_when_items_is_not_an_array', () => {
    // Arrange
    const items = null;

    // Act
    const result = calculateTotal(items);

    // Assert
    expect(result).toBe(0);
  });

  test('should_return_zero_when_cart_is_empty', () => {
    // Arrange
    const items = [];

    // Act
    const result = calculateTotal(items);

    // Assert
    expect(result).toBe(0);
  });

  test('should_apply_default_tax_when_tax_rate_is_omitted', () => {
    // Arrange
    const items = [{ price: 10, quantity: 2 }];

    // Act
    const result = calculateTotal(items);

    // Assert
    expect(result).toBe(24);
  });

  test('should_apply_custom_tax_when_tax_rate_is_provided', () => {
    // Arrange
    const items = [{ price: 12.5, quantity: 2 }];

    // Act
    const result = calculateTotal(items, 0.10);

    // Assert
    expect(result).toBe(27.5);
  });

  test('should_subtract_discount_before_applying_tax_when_discount_is_provided', () => {
    // Arrange
    const items = [{ price: 20, quantity: 2 }];

    // Act
    const result = calculateTotal(items, 0.20, 10);

    // Assert
    expect(result).toBe(36);
  });

  test('should_return_zero_when_discount_is_greater_than_subtotal', () => {
    // Arrange
    const items = [{ price: 10, quantity: 1 }];

    // Act
    const result = calculateTotal(items, 0.20, 20);

    // Assert
    expect(result).toBe(0);
  });

  test('should_use_quantity_one_when_quantity_is_missing', () => {
    // Arrange
    const items = [{ price: 7 }];

    // Act
    const result = calculateTotal(items, 0);

    // Assert
    expect(result).toBe(7);
  });

  test('should_ignore_item_when_quantity_is_zero', () => {
    // Arrange
    const items = [{ price: 7, quantity: 0 }];

    // Act
    const result = calculateTotal(items, 0);

    // Assert
    expect(result).toBe(0);
  });

  test('should_ignore_item_when_quantity_is_negative', () => {
    // Arrange
    const items = [{ price: 7, quantity: -2 }];

    // Act
    const result = calculateTotal(items, 0);

    // Assert
    expect(result).toBe(0);
  });

  test('should_ignore_item_when_price_is_negative', () => {
    // Arrange
    const items = [{ price: -10, quantity: 2 }];

    // Act
    const result = calculateTotal(items, 0);

    // Assert
    expect(result).toBe(0);
  });

  test('should_ignore_item_when_price_is_missing', () => {
    // Arrange
    const items = [{ quantity: 3 }];

    // Act
    const result = calculateTotal(items, 0);

    // Assert
    expect(result).toBe(0);
  });

  test('should_round_result_to_two_decimal_places_when_total_has_fractional_cents', () => {
    // Arrange
    const items = [{ price: 1.005, quantity: 1 }];

    // Act
    const result = calculateTotal(items, 0);

    // Assert
    expect(result).toBe(1);
  });

  test('should_sum_multiple_items_before_applying_tax_and_discount_when_cart_has_multiple_items', () => {
    // Arrange
    const items = [
      { price: 10, quantity: 2 },
      { price: 5, quantity: 3 }
    ];

    // Act
    const result = calculateTotal(items, 0.20, 5);

    // Assert
    expect(result).toBe(36);
  });
});
