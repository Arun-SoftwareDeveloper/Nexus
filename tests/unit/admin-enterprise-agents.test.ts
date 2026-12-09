import { describe, it, expect, vi } from 'vitest';
import { AgentOrchestratorService } from '../../packages/services/src/modules/agent-orchestrator.service';

describe('Multi-Agent Enterprise Orchestrator & Governance Suite', () => {
  // 1. Prompt Classification & Domain Routing
  describe('AgentOrchestratorService — Intelligent Agent Routing', () => {
    it('should classify inventory & replenishment queries to Inventory Intelligence Agent', () => {
      expect(AgentOrchestratorService.classifyPrompt('Which SKUs are at risk of stockout this week?')).toBe('inventory');
      expect(AgentOrchestratorService.classifyPrompt('Calculate daily velocity and reorder point for blazer')).toBe('inventory');
      expect(AgentOrchestratorService.classifyPrompt('Show dead stock inventory over 30 days')).toBe('inventory');
    });

    it('should classify campaign & promotion queries to Marketing Intelligence Agent', () => {
      expect(AgentOrchestratorService.classifyPrompt('Launch a promotional discount campaign on WhatsApp')).toBe('marketing');
      expect(AgentOrchestratorService.classifyPrompt('Check ROAS and email broadcast open rates')).toBe('marketing');
      expect(AgentOrchestratorService.classifyPrompt('Generate a coupon code for abandoned carts')).toBe('marketing');
    });

    it('should classify customer & retention queries to Customer CRM Agent', () => {
      expect(AgentOrchestratorService.classifyPrompt('Predict customer lifetime value and identify churn risks')).toBe('customer');
      expect(AgentOrchestratorService.classifyPrompt('Show VIP champions and inactive buyers over 45 days')).toBe('customer');
    });

    it('should classify catalog & quality queries to Product Merchandising Agent', () => {
      expect(AgentOrchestratorService.classifyPrompt('Which products have a return rate over 5 percent?')).toBe('product');
      expect(AgentOrchestratorService.classifyPrompt('Audit catalog ratings and customer review sentiment')).toBe('product');
    });

    it('should classify security & risk queries to Risk & Fraud Agent', () => {
      expect(AgentOrchestratorService.classifyPrompt('Flag suspicious high-ticket COD orders and refund abuse')).toBe('security');
      expect(AgentOrchestratorService.classifyPrompt('Detect fraud risks and anomaly transactions')).toBe('security');
    });

    it('should classify logistics & fulfillment queries to Operations Agent', () => {
      expect(AgentOrchestratorService.classifyPrompt('Review shipping delays exceeding 48h fulfillment SLA')).toBe('operations');
      expect(AgentOrchestratorService.classifyPrompt('Check courier dispatch queue and transit velocity')).toBe('operations');
    });

    it('should default financial & boardroom queries to Executive BI Agent', () => {
      expect(AgentOrchestratorService.classifyPrompt('What was our 30-day gross revenue and net margin?')).toBe('bi');
      expect(AgentOrchestratorService.classifyPrompt('Show sales velocity and AOV performance')).toBe('bi');
    });
  });

  // 2. Multi-Agent Execution & Governance Output Structure
  describe('AgentOrchestratorService — Structured Intelligence & Action Proposals', () => {
    it('should execute BI agent and return grounded confidence metrics', async () => {
      const result = await AgentOrchestratorService.executeQuery(
        'What was our gross revenue and margin performance?',
        'bi'
      );

      expect(result).toBeDefined();
      expect(result.agentType).toBe('bi');
      expect(result.agentName).toContain('Business Intelligence');
      expect(typeof result.response).toBe('string');
      expect(result.response.length).toBeGreaterThan(20);
      expect(result.confidence).toBeGreaterThan(0.85);
      expect(result.toolsUsed.length).toBeGreaterThan(0);
      expect(typeof result.executionTimeMs).toBe('number');
      expect(result.suggestedActions).toBeDefined();
      expect(Array.isArray(result.suggestedActions)).toBe(true);
    }, 15000);

    it('should enforce Maker-Checker requirements on sensitive proposed actions', async () => {
      const result = await AgentOrchestratorService.executeQuery(
        'Which SKUs need reordering?',
        'inventory'
      );

      expect(result.agentType).toBe('inventory');
      expect(result.suggestedActions).toBeDefined();

      // Check if any proposed sensitive actions require Maker-Checker
      const sensitiveActions = result.suggestedActions.filter((a) => a.isSensitive);
      for (const action of sensitiveActions) {
        expect(action.requiresMakerChecker).toBe(true);
        expect(action.approvalRequired).toBe(true);
        expect(action.suggestedPayload).toBeDefined();
      }
    });

    it('should execute Customer CRM agent and provide grounded audience metrics', async () => {
      const result = await AgentOrchestratorService.executeQuery(
        'Show high churn risk customers',
        'customer'
      );

      expect(result.agentType).toBe('customer');
      expect(result.confidence).toBeGreaterThan(0.85);
      expect(result.groundedData).toBeDefined();
      expect(result.response).toContain('Customer');
    });

    it('should execute Risk & Security agent and analyze high-ticket COD orders', async () => {
      const result = await AgentOrchestratorService.executeQuery(
        'Audit high-ticket COD risks',
        'security'
      );

      expect(result.agentType).toBe('security');
      expect(result.toolsUsed).toContain('OrderModel.findCodRisk');
      expect(result.response).toMatch(/Security|Risk|COD/i);
    });
  });

  // 3. Dedicated Intelligence Desks Data Aggregation
  describe('AgentOrchestratorService — Control Desk Data Integrity', () => {
    it('should generate inventory intelligence items with runway and stockout risks', async () => {
      const items = await AgentOrchestratorService.getInventoryIntelligenceReport();
      expect(Array.isArray(items)).toBe(true);
      expect(items.length).toBeGreaterThan(0);

      const first = items[0];
      expect(first).toHaveProperty('productId');
      expect(first).toHaveProperty('sku');
      expect(first).toHaveProperty('currentStock');
      expect(first).toHaveProperty('dailyVelocity');
      expect(first).toHaveProperty('daysOfInventoryLeft');
      expect(first).toHaveProperty('stockoutRisk');
      expect(first).toHaveProperty('recommendedReorderQty');
      expect(['CRITICAL', 'HIGH', 'MODERATE', 'HEALTHY', 'OVERSTOCKED']).toContain(first.stockoutRisk);
    });

    it('should generate customer CRM items with RFM and churn risks', async () => {
      const items = await AgentOrchestratorService.getCustomerIntelligenceReport();
      expect(Array.isArray(items)).toBe(true);
      expect(items.length).toBeGreaterThan(0);

      const first = items[0];
      expect(first).toHaveProperty('ordersCount');
      expect(first).toHaveProperty('totalSpent');
      expect(first).toHaveProperty('daysSinceLastOrder');
      expect(first).toHaveProperty('churnRisk');
      expect(first).toHaveProperty('rfmSegment');
      expect(first).toHaveProperty('predictedLtv');
      expect(['CHAMPION', 'LOYAL', 'AT_RISK', 'HIBERNATING', 'NEW']).toContain(first.rfmSegment);
    });

    it('should generate product performance items with return rates and quality tiers', async () => {
      const items = await AgentOrchestratorService.getProductPerformanceReport();
      expect(Array.isArray(items)).toBe(true);
      expect(items.length).toBeGreaterThan(0);

      const first = items[0];
      expect(first).toHaveProperty('title');
      expect(first).toHaveProperty('sku');
      expect(first).toHaveProperty('price');
      expect(first).toHaveProperty('unitsSold');
      expect(first).toHaveProperty('returnRate');
      expect(first).toHaveProperty('avgRating');
      expect(first).toHaveProperty('performanceTier');
      expect(['STAR', 'OPPORTUNITY', 'PROBLEM_CHILD', 'STAGNANT']).toContain(first.performanceTier);
    });
  });
});
