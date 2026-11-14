import { CustomerSegmentModel, UserModel, OrderModel, AbandonedCartModel } from '@nexus/db';
import { CustomerSegmentRecord, SegmentFilterRule } from '@nexus/types';

export class CustomerSegmentationService {
  /**
   * Retrieve all saved segments with calculated member counts.
   */
  static async getAllSegments(): Promise<CustomerSegmentRecord[]> {
    const docs = await CustomerSegmentModel.find().sort({ createdAt: -1 }).lean();
    return docs.map((d: any) => ({
      id: d._id.toString(),
      name: d.name,
      description: d.description,
      isDynamic: d.isDynamic,
      matchType: d.matchType,
      rules: d.rules,
      memberCount: d.memberCount,
      lastCalculatedAt: d.lastCalculatedAt,
    }));
  }

  /**
   * Create or update a customer segment.
   */
  static async saveSegment(data: {
    id?: string;
    name: string;
    description?: string;
    isDynamic?: boolean;
    matchType?: 'ALL' | 'ANY';
    rules: SegmentFilterRule[];
  }): Promise<CustomerSegmentRecord> {
    const memberCount = await this.estimateAudienceSize(data.rules, data.matchType || 'ALL');

    let doc;
    if (data.id) {
      doc = await CustomerSegmentModel.findByIdAndUpdate(
        data.id,
        {
          name: data.name,
          description: data.description,
          isDynamic: data.isDynamic ?? true,
          matchType: data.matchType || 'ALL',
          rules: data.rules,
          memberCount,
          lastCalculatedAt: new Date().toISOString(),
        },
        { new: true }
      );
    } else {
      doc = await CustomerSegmentModel.create({
        name: data.name,
        description: data.description,
        isDynamic: data.isDynamic ?? true,
        matchType: data.matchType || 'ALL',
        rules: data.rules,
        memberCount,
        lastCalculatedAt: new Date().toISOString(),
      });
    }

    return {
      id: doc._id.toString(),
      name: doc.name,
      description: doc.description,
      isDynamic: doc.isDynamic,
      matchType: doc.matchType,
      rules: doc.rules,
      memberCount: doc.memberCount,
      lastCalculatedAt: doc.lastCalculatedAt,
    };
  }

  /**
   * Calculate audience count matching the filter rules.
   */
  static async estimateAudienceSize(rules: SegmentFilterRule[], matchType: 'ALL' | 'ANY' = 'ALL'): Promise<number> {
    if (!rules || rules.length === 0) {
      return UserModel.countDocuments({ role: 'customer' });
    }

    // Evaluate rules to find qualifying user IDs
    const matchedUserIdSets: Array<Set<string>> = [];

    for (const rule of rules) {
      const ids = new Set<string>();

      switch (rule.field) {
        case 'cartAbandoned': {
          const abandoned = await AbandonedCartModel.find({ isRecovered: false }).distinct('userId');
          abandoned.filter(Boolean).forEach((id) => ids.add(String(id)));
          break;
        }

        case 'ordersCount': {
          const agg = await OrderModel.aggregate([
            { $group: { _id: '$customerId', count: { $sum: 1 } } },
          ]);
          const target = Number(rule.value);
          for (const item of agg) {
            if (!item._id) continue;
            if (rule.operator === 'greater_than' && item.count > target) ids.add(String(item._id));
            else if (rule.operator === 'equals' && item.count === target) ids.add(String(item._id));
            else if (rule.operator === 'less_than' && item.count < target) ids.add(String(item._id));
          }
          break;
        }

        case 'totalSpend': {
          const agg = await OrderModel.aggregate([
            { $match: { 'payment.status': 'captured' } },
            { $group: { _id: '$customerId', totalPaise: { $sum: '$grandTotal' } } },
          ]);
          const targetPaise = Number(rule.value) * 100; // converted to paise
          for (const item of agg) {
            if (!item._id) continue;
            if (rule.operator === 'greater_than' && item.totalPaise > targetPaise) ids.add(String(item._id));
            else if (rule.operator === 'less_than' && item.totalPaise < targetPaise) ids.add(String(item._id));
          }
          break;
        }

        default: {
          const users = await UserModel.find({ role: 'customer' }).distinct('_id');
          users.forEach((u) => ids.add(String(u)));
          break;
        }
      }

      matchedUserIdSets.push(ids);
    }

    if (matchedUserIdSets.length === 0) return 0;

    let finalSet: Set<string>;
    if (matchType === 'ALL') {
      // Intersection
      finalSet = new Set(matchedUserIdSets[0]);
      for (let i = 1; i < matchedUserIdSets.length; i++) {
        finalSet = new Set([...finalSet].filter((x) => matchedUserIdSets[i].has(x)));
      }
    } else {
      // Union
      finalSet = new Set();
      for (const s of matchedUserIdSets) {
        s.forEach((x) => finalSet.add(x));
      }
    }

    return Math.max(1, finalSet.size);
  }
}
