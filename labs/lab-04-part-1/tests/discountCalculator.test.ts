import {
  Cart,
  DiscountCalculator,
  OrderHistoryRepository,
  PromoCodeRepository,
  UserRepository,
} from "../src/discountCalculator";

function createCart(totalItems: Array<{ price: number; qty: number }>, promoCode?: string): Cart {
  return {
    items: totalItems,
    promoCode,
  };
}

describe("DiscountCalculator", () => {
  let userRepository: jest.Mocked<UserRepository>;
  let promoCodeRepository: jest.Mocked<PromoCodeRepository>;
  let orderHistoryRepository: jest.Mocked<OrderHistoryRepository>;
  let calculator: DiscountCalculator;

  beforeEach(() => {
    userRepository = {
      getById: jest.fn().mockResolvedValue({ id: "u-1" }),
    };

    promoCodeRepository = {
      getByCode: jest.fn().mockResolvedValue(null),
    };

    orderHistoryRepository = {
      getCompletedOrdersCount: jest.fn().mockResolvedValue(0),
    };

    calculator = new DiscountCalculator(userRepository, promoCodeRepository, orderHistoryRepository);
  });

  describe("calculateLoyaltyDiscount", () => {
    test("повертає 0 для < 5 замовлень", async () => {
      orderHistoryRepository.getCompletedOrdersCount.mockResolvedValueOnce(4);
      await expect(calculator.calculateLoyaltyDiscount("u-1")).resolves.toBe(0);
    });

    test("повертає 0.05 для 5-9 замовлень", async () => {
      orderHistoryRepository.getCompletedOrdersCount.mockResolvedValueOnce(6);
      await expect(calculator.calculateLoyaltyDiscount("u-1")).resolves.toBe(0.05);
    });

    test("повертає 0.1 для 10-19 замовлень", async () => {
      orderHistoryRepository.getCompletedOrdersCount.mockResolvedValueOnce(10);
      await expect(calculator.calculateLoyaltyDiscount("u-1")).resolves.toBe(0.1);
    });

    test("повертає 0.15 для 20+ замовлень", async () => {
      orderHistoryRepository.getCompletedOrdersCount.mockResolvedValueOnce(21);
      await expect(calculator.calculateLoyaltyDiscount("u-1")).resolves.toBe(0.15);
    });
  });

  describe("applyPromoCode", () => {
    test("повертає null, якщо код не передано", async () => {
      const result = await calculator.applyPromoCode(createCart([{ price: 100, qty: 1 }]));
      expect(result).toBeNull();
    });

    test("повертає null, якщо промокод не існує", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce(null);
      const result = await calculator.applyPromoCode(createCart([{ price: 100, qty: 1 }]), "NONE");
      expect(result).toBeNull();
    });

    test("повертає null для простроченого промокоду", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce({
        code: "OLD",
        type: "percent",
        value: 10,
        expiresAt: new Date(Date.now() - 1000),
      });

      const result = await calculator.applyPromoCode(createCart([{ price: 200, qty: 1 }]), "OLD");
      expect(result).toBeNull();
    });

    test("повертає null, якщо minCartTotal не виконано", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce({
        code: "MIN500",
        type: "fixed",
        value: 100,
        expiresAt: new Date(Date.now() + 100000),
        minCartTotal: 500,
      });

      const result = await calculator.applyPromoCode(createCart([{ price: 100, qty: 2 }]), "MIN500");
      expect(result).toBeNull();
    });

    test("застосовує percent промокод", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce({
        code: "P10",
        type: "percent",
        value: 10,
        expiresAt: new Date(Date.now() + 100000),
      });

      const result = await calculator.applyPromoCode(createCart([{ price: 200, qty: 2 }]), "P10");
      expect(result).toEqual({ source: "promo:P10", amount: 40 });
    });

    test("застосовує fixed промокод", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce({
        code: "F50",
        type: "fixed",
        value: 50,
        expiresAt: new Date(Date.now() + 100000),
      });

      const result = await calculator.applyPromoCode(createCart([{ price: 200, qty: 1 }]), "F50");
      expect(result).toEqual({ source: "promo:F50", amount: 50 });
    });

    test("не дає fixed-знижці перевищити total", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce({
        code: "F500",
        type: "fixed",
        value: 500,
        expiresAt: new Date(Date.now() + 100000),
      });

      const result = await calculator.applyPromoCode(createCart([{ price: 100, qty: 1 }]), "F500");
      expect(result).toEqual({ source: "promo:F500", amount: 100 });
    });

    test("повертає null для порожнього кошика", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce({
        code: "P10",
        type: "percent",
        value: 10,
        expiresAt: new Date(Date.now() + 100000),
      });

      const result = await calculator.applyPromoCode(createCart([]), "P10");
      expect(result).toBeNull();
    });
  });

  describe("combineDiscounts", () => {
    test("повертає 0 для порожнього масиву", () => {
      expect(calculator.combineDiscounts([])).toBe(0);
    });

    test("обирає максимальну знижку", () => {
      const result = calculator.combineDiscounts([
        { source: "promo", amount: 30 },
        { source: "loyalty", amount: 50 },
      ]);

      expect(result).toBe(50);
    });
  });

  describe("getApplicableDiscounts", () => {
    test("кидає помилку, якщо user не знайдений", async () => {
      userRepository.getById.mockResolvedValueOnce(null);

      await expect(calculator.getApplicableDiscounts(createCart([{ price: 100, qty: 1 }]), "u-404")).rejects.toThrow(
        "Користувача не знайдено",
      );
    });

    test("повертає порожній список для порожнього кошика", async () => {
      const result = await calculator.getApplicableDiscounts(createCart([]), "u-1");
      expect(result).toEqual([]);
    });

    test("повертає promo + loyalty як окремі знижки", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce({
        code: "P10",
        type: "percent",
        value: 10,
        expiresAt: new Date(Date.now() + 100000),
      });
      orderHistoryRepository.getCompletedOrdersCount.mockResolvedValueOnce(10);

      const result = await calculator.getApplicableDiscounts(createCart([{ price: 100, qty: 5 }], "P10"), "u-1");

      expect(result).toHaveLength(2);
      expect(result[0].source).toContain("promo");
      expect(result[1]).toEqual({ source: "loyalty", amount: 50 });
    });
  });

  describe("calculateDiscount", () => {
    test("правильно рахує total, discount і payable", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce({
        code: "P10",
        type: "percent",
        value: 10,
        expiresAt: new Date(Date.now() + 100000),
      });
      orderHistoryRepository.getCompletedOrdersCount.mockResolvedValueOnce(20);

      const result = await calculator.calculateDiscount(createCart([{ price: 200, qty: 3 }], "P10"), "u-1");

      expect(result.total).toBe(600);
      expect(result.discount).toBe(90); // max(60, 90)
      expect(result.payable).toBe(510);
    });

    test("не застосовує stacking, бере max", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce({
        code: "P20",
        type: "percent",
        value: 20,
        expiresAt: new Date(Date.now() + 100000),
      });
      orderHistoryRepository.getCompletedOrdersCount.mockResolvedValueOnce(5);

      const result = await calculator.calculateDiscount(createCart([{ price: 100, qty: 5 }], "P20"), "u-1");

      expect(result.discount).toBe(100); // promo 20% від 500
      expect(result.payable).toBe(400);
    });

    test("payable не стає від'ємним", async () => {
      promoCodeRepository.getByCode.mockResolvedValueOnce({
        code: "BIG",
        type: "fixed",
        value: 999,
        expiresAt: new Date(Date.now() + 100000),
      });

      const result = await calculator.calculateDiscount(createCart([{ price: 50, qty: 1 }], "BIG"), "u-1");

      expect(result.total).toBe(50);
      expect(result.discount).toBe(50);
      expect(result.payable).toBe(0);
    });

    test("враховує тільки валідні товари в кошику", async () => {
      const result = await calculator.calculateDiscount(
        createCart([
          { price: 100, qty: 1 },
          { price: 0, qty: 1 },
          { price: 10, qty: 0 },
        ]),
        "u-1",
      );

      expect(result.total).toBe(100);
      expect(result.discount).toBe(0);
      expect(result.payable).toBe(100);
    });

    test("викликає userRepository.getById з правильним userId", async () => {
      await calculator.calculateDiscount(createCart([{ price: 100, qty: 1 }]), "u-777");
      expect(userRepository.getById).toHaveBeenCalledWith("u-777");
    });
  });
});
