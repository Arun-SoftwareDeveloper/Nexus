import { connectToDatabase, LoyaltyAccountModel, UserModel } from '@nexus/db';
import { MembershipTier } from '@nexus/types';
import mongoose from 'mongoose';

export class LoyaltyService {
  // 1. Get or Create Loyalty Account
  static async getOrCreateAccount(userId: string) {
    await connectToDatabase();
    let account = await LoyaltyAccountModel.findOne({ userId });

    if (!account) {
      const code = `NX-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      account = await LoyaltyAccountModel.create({
        userId: new mongoose.Types.ObjectId(userId),
        pointsBalance: 150, // Welcome bonus points
        tier: 'bronze',
        referralCode: code,
        history: [
          {
            points: 150,
            reason: 'Welcome to NEXUS Club bonus',
            type: 'earn',
            timestamp: new Date(),
          },
        ],
      });
    }

    return account;
  }

  // 2. Accrue Points on Purchase (5 points per ₹100 spent)
  static async awardPointsForOrder(userId: string, orderTotalPaise: number) {
    await connectToDatabase();
    const account = await this.getOrCreateAccount(userId);

    const orderAmountINR = orderTotalPaise / 100;
    const pointsEarned = Math.floor(orderAmountINR * 0.05);

    if (pointsEarned > 0) {
      account.pointsBalance += pointsEarned;
      account.history.push({
        points: pointsEarned,
        reason: `Earned on order purchase of ₹${orderAmountINR.toLocaleString('en-IN')}`,
        type: 'earn',
        timestamp: new Date(),
      });

      // Recalculate Tier
      account.tier = this.calculateTier(account.pointsBalance);
      await account.save();
    }

    return account;
  }

  // 3. Tier Calculation Engine
  static calculateTier(totalPoints: number): MembershipTier {
    if (totalPoints >= 5000) return 'platinum';
    if (totalPoints >= 1500) return 'gold';
    if (totalPoints >= 500) return 'silver';
    return 'bronze';
  }

  // 4. Redeem Points (1 Point = ₹0.50 Discount)
  static async redeemPoints(userId: string, pointsToRedeem: number) {
    await connectToDatabase();
    const account = await this.getOrCreateAccount(userId);

    if (account.pointsBalance < pointsToRedeem) {
      throw new Error(`Insufficient points balance. You have ${account.pointsBalance} points.`);
    }

    account.pointsBalance -= pointsToRedeem;
    account.history.push({
      points: pointsToRedeem,
      reason: 'Redeemed discount at checkout',
      type: 'redeem',
      timestamp: new Date(),
    });

    account.tier = this.calculateTier(account.pointsBalance);
    await account.save();

    const discountAmountPaise = Math.round(pointsToRedeem * 50); // 50 paise per point
    return {
      pointsRedeemed: pointsToRedeem,
      discountAmountPaise,
      remainingPoints: account.pointsBalance,
    };
  }
}
