export interface CartItem {
  price: number;
  qty: number;
}

export interface Cart {
  items: CartItem[];
  promoCode?: string;
}

export interface UserRepository {
  getById(userId: string): Promise<{ id: string } | null>;
}

export interface PromoCode {
  code: string;
  type: "percent" | "fixed";
  value: number;
  expiresAt: Date;
  minCartTotal?: number;
}

export interface PromoCodeRepository {
  getByCode(code: string): Promise<PromoCode | null>;
}

export interface OrderHistoryRepository {
  getCompletedOrdersCount(userId: string): Promise<number>;
}

export interface AppliedDiscount {
  source: string;
  amount: number;
}

export class DiscountCalculator {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly promoCodeRepository: PromoCodeRepository,
    private readonly orderHistoryRepository: OrderHistoryRepository,
  ) {}

  async calculateDiscount(cart: Cart, userId: string): Promise<{ total: number; discount: number; payable: number }> {
    const total = this.getCartTotal(cart);
    const discounts = await this.getApplicableDiscounts(cart, userId);
    const discount = this.combineDiscounts(discounts);

    return {
      total,
      discount,
      payable: Math.max(total - discount, 0),
    };
  }

  async applyPromoCode(cart: Cart, code?: string): Promise<AppliedDiscount | null> {
    const normalizedCode = (code || "").trim();

    if (!normalizedCode) {
      return null;
    }

    const total = this.getCartTotal(cart);

    if (total <= 0) {
      return null;
    }

    const promo = await this.promoCodeRepository.getByCode(normalizedCode);

    if (!promo) {
      return null;
    }

    if (promo.expiresAt.getTime() <= Date.now()) {
      return null;
    }

    if (promo.minCartTotal && total < promo.minCartTotal) {
      return null;
    }

    const rawAmount = promo.type === "percent" ? (total * promo.value) / 100 : promo.value;
    const amount = Math.max(0, Math.min(total, rawAmount));

    if (amount <= 0) {
      return null;
    }

    return {
      source: `promo:${promo.code}`,
      amount,
    };
  }

  async calculateLoyaltyDiscount(userId: string): Promise<number> {
    const ordersCount = await this.orderHistoryRepository.getCompletedOrdersCount(userId);

    if (ordersCount >= 20) {
      return 0.15;
    }

    if (ordersCount >= 10) {
      return 0.1;
    }

    if (ordersCount >= 5) {
      return 0.05;
    }

    return 0;
  }

  async getApplicableDiscounts(cart: Cart, userId: string): Promise<AppliedDiscount[]> {
    const user = await this.userRepository.getById(userId);

    if (!user) {
      throw new Error("Користувача не знайдено");
    }

    const discounts: AppliedDiscount[] = [];
    const total = this.getCartTotal(cart);

    if (total <= 0) {
      return discounts;
    }

    const promoDiscount = await this.applyPromoCode(cart, cart.promoCode);
    if (promoDiscount) {
      discounts.push(promoDiscount);
    }

    const loyaltyPercent = await this.calculateLoyaltyDiscount(userId);
    if (loyaltyPercent > 0) {
      discounts.push({
        source: "loyalty",
        amount: total * loyaltyPercent,
      });
    }

    return discounts;
  }

  combineDiscounts(discounts: AppliedDiscount[]): number {
    if (!discounts.length) {
      return 0;
    }

    return Math.max(...discounts.map((item) => item.amount));
  }

  private getCartTotal(cart: Cart): number {
    if (!Array.isArray(cart.items)) {
      return 0;
    }

    return cart.items.reduce((sum, item) => {
      if (!item || item.qty <= 0 || item.price <= 0) {
        return sum;
      }

      return sum + item.price * item.qty;
    }, 0);
  }
}
