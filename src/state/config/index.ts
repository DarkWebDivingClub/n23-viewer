import { atom } from 'jotai';

export interface RuntimeConfig {
  relay: string;
  siteName: string;
  footerCopyright: string;
  rssEnabled: boolean;
  hideSidebar: boolean;
  adminPubkey: string;
  siteUrl: string;
}

export const configAtom = atom<RuntimeConfig | null>(null);

export const relayConfigAtom = atom<string>((get) => get(configAtom)?.relay || '');
export const siteNameAtom = atom<string>((get) => get(configAtom)?.siteName || '');
export const footerCopyrightAtom = atom<string>((get) => get(configAtom)?.footerCopyright || '');
export const rssEnabledAtom = atom<boolean>((get) => get(configAtom)?.rssEnabled || false);
export const hideSidebarAtom = atom<boolean>((get) => get(configAtom)?.hideSidebar || false);
export const adminPubkeyAtom = atom<string>((get) => get(configAtom)?.adminPubkey || '');
export const siteUrlAtom = atom<string>((get) => get(configAtom)?.siteUrl || '');
