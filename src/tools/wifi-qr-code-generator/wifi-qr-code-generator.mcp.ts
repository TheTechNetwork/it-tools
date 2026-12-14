import type { EAPMethod, EAPPhase2Method, WifiEncryption } from './wifi-qr-code-generator.service';
import type { McpTool } from '@/mcp/mcp.types';
import { EAPMethods, EAPPhase2Methods, getQrCodeText, wifiEncryptions } from './wifi-qr-code-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'wifi_qr_payload',
    title: 'Build a Wi-Fi QR code payload',
    description: 'Build the "WIFI:..." text that phones read from a Wi-Fi QR code, with special characters escaped. Encode the result with any QR code generator. WPA2-EAP needs "eapMethod" and either "eapIdentity" or "eapAnonymous".',
    keywords: ['wifi', 'wi-fi', 'qr', 'network', 'ssid', 'wpa'],
    input: {
      properties: {
        ssid: { type: 'string', description: 'Network name.', maxLength: 1000 },
        password: { type: 'string', description: 'Network password (not used with "nopass").', maxLength: 1000, default: '' },
        encryption: { type: 'string', description: 'Security type.', enum: wifiEncryptions, default: 'WPA' },
        hidden: { type: 'boolean', description: 'Whether the network is hidden.', default: false },
        eapMethod: { type: 'string', description: 'EAP method, for WPA2-EAP only.', enum: EAPMethods, default: 'PEAP' },
        eapPhase2Method: { type: 'string', description: 'EAP phase 2 method, for WPA2-EAP only.', enum: EAPPhase2Methods, default: 'None' },
        eapIdentity: { type: 'string', description: 'EAP identity, for WPA2-EAP only.', maxLength: 1000, default: '' },
        eapAnonymous: { type: 'boolean', description: 'Use an anonymous EAP identity instead of "eapIdentity", for WPA2-EAP only.', default: false },
      },
      required: ['ssid'],
    },
    run: (args: { ssid: string; password: string; encryption: WifiEncryption; hidden: boolean; eapMethod: EAPMethod; eapPhase2Method: EAPPhase2Method; eapIdentity: string; eapAnonymous: boolean }) => {
      const text = getQrCodeText({
        ssid: args.ssid,
        password: args.password,
        encryption: args.encryption,
        isHiddenSSID: args.hidden,
        eapMethod: args.eapMethod,
        eapPhase2Method: args.eapPhase2Method,
        eapIdentity: args.eapIdentity,
        eapAnonymous: args.eapAnonymous,
      });
      if (text === null) {
        throw new Error(args.ssid === ''
          ? '"ssid" must not be empty.'
          : args.encryption === 'WPA2-EAP'
            ? 'WPA2-EAP needs a "password" and either "eapIdentity" or "eapAnonymous".'
            : `${args.encryption} needs a "password".`);
      }
      return text;
    },
  },
];
