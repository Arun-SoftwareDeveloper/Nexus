import { ICourierAdapter } from './courier-adapter.interface';
import { ShiprocketAdapter } from './shiprocket.adapter';
import { DelhiveryAdapter } from './delhivery.adapter';
import { BlueDartAdapter } from './bluedart.adapter';
import { DtdcAdapter } from './dtdc.adapter';
import { XpressbeesAdapter } from './xpressbees.adapter';

export class CourierOrchestratorService {
  private static adapters: Map<string, ICourierAdapter> = new Map([
    ['shiprocket', new ShiprocketAdapter()],
    ['delhivery', new DelhiveryAdapter()],
    ['bluedart', new BlueDartAdapter()],
    ['dtdc', new DtdcAdapter()],
    ['xpressbees', new XpressbeesAdapter()],
  ]);

  static getAdapter(providerCode: string): ICourierAdapter {
    const clean = providerCode.toLowerCase().trim();
    const adapter = this.adapters.get(clean);
    if (!adapter) {
      // Default to shiprocket adapter
      return this.adapters.get('shiprocket')!;
    }
    return adapter;
  }

  static getAllAdapters(): ICourierAdapter[] {
    return Array.from(this.adapters.values());
  }

  static getConnectedProvidersSummary() {
    return Array.from(this.adapters.values()).map((adapter) => ({
      code: adapter.providerCode,
      name: adapter.providerName,
      isConfigured: adapter.isConfigured(),
      status: adapter.isConfigured() ? 'connected' : 'ready_for_credentials',
    }));
  }
}
