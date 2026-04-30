/**
 * 跨平台图标映射
 * iOS: SF Symbols (点号分隔，如 'person.badge.key.fill')
 * Android/Web: Material Symbols (简单名称，如 'person')
 *
 * Material Symbols 参考: https://fonts.google.com/icons
 */

export type IconName =
  | 'lockShield'
  | 'search'
  | 'checkmarkShield'
  | 'chevronRight'
  | 'chevronLeft'
  | 'grid'
  | 'filter'
  | 'personBadgeKey'
  | 'creditCard'
  | 'medicalServices'
  | 'car'
  | 'document'
  | 'house'
  | 'key'
  | 'folder'
  | 'plus'
  | 'gear'
  | 'trash'
  | 'restore'
  | 'close'
  | 'closeCircle'
  | 'checkmark'
  | 'copy'
  | 'share'
  | 'edit'
  | 'arrowLeft'
  | 'deleteBack'
  | 'more'
  | 'lock'
  | 'fingerprint'
  | 'faceId'
  | 'clipboard'
  | 'info'
  | 'shield'
  | 'delete'
  | 'history'
  | 'calendarAdd'
  | 'refresh'
  | 'lastUsed'
  | 'privacy'
  | 'save'
  | 'tag'
  | 'category'
  | 'add'
  | 'empty';

export const icons: Record<IconName, { ios: string; android: string; web: string }> = {
  // 导航图标
  lockShield: { ios: 'lock.shield', android: 'shield_lock', web: 'shield_lock' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  checkmarkShield: { ios: 'checkmark.shield.fill', android: 'shield', web: 'shield' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  chevronLeft: { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' },
  grid: { ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' },
  filter: { ios: 'slider.horizontal.3', android: 'tune', web: 'tune' },

  // 分类图标
  personBadgeKey: { ios: 'person.badge.key.fill', android: 'badge', web: 'badge' },
  creditCard: { ios: 'creditcard.fill', android: 'credit_card', web: 'credit_card' },
  medicalServices: { ios: 'cross.case.fill', android: 'medical_services', web: 'medical_services' },
  car: { ios: 'car.fill', android: 'directions_car', web: 'directions_car' },
  document: { ios: 'doc.text.fill', android: 'description', web: 'description' },
  house: { ios: 'house.fill', android: 'home', web: 'home' },
  key: { ios: 'key.fill', android: 'vpn_key', web: 'vpn_key' },
  folder: { ios: 'folder.fill', android: 'folder', web: 'folder' },

  // 操作图标
  plus: { ios: 'plus', android: 'add', web: 'add' },
  gear: { ios: 'gear', android: 'settings', web: 'settings' },
  trash: { ios: 'trash', android: 'delete', web: 'delete' },
  restore: { ios: 'arrow.uturn.backward', android: 'restore', web: 'restore' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  closeCircle: { ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' },
  checkmark: { ios: 'checkmark', android: 'check', web: 'check' },
  copy: { ios: 'doc.on.doc', android: 'content_copy', web: 'content_copy' },
  share: { ios: 'square.and.arrow.up', android: 'share', web: 'share' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  arrowLeft: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  deleteBack: { ios: 'delete.left', android: 'backspace', web: 'backspace' },
  more: { ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' },
  save: { ios: 'square.and.arrow.down', android: 'save', web: 'save' },
  add: { ios: 'plus.circle', android: 'add_circle', web: 'add_circle' },
  delete: { ios: 'trash.fill', android: 'delete_forever', web: 'delete_forever' },

  // 安全图标
  lock: { ios: 'lock.fill', android: 'lock', web: 'lock' },
  fingerprint: { ios: 'touchid', android: 'fingerprint', web: 'fingerprint' },
  faceId: { ios: 'face.smiling', android: 'face', web: 'face' },
  clipboard: { ios: 'clipboard', android: 'content_paste', web: 'content_paste' },
  shield: { ios: 'shield.fill', android: 'security', web: 'security' },
  privacy: { ios: 'hand.raised', android: 'privacy_tip', web: 'privacy_tip' },

  // 信息图标
  info: { ios: 'info.circle', android: 'info', web: 'info' },
  history: { ios: 'clock.arrow.circlepath', android: 'history', web: 'history' },
  tag: { ios: 'tag', android: 'label', web: 'label' },
  category: { ios: 'folder.badge.gearshape', android: 'folder_special', web: 'folder_special' },
  calendarAdd: { ios: 'calendar.badge.plus', android: 'calendar_add', web: 'calendar_add' },
  refresh: { ios: 'arrow.trianglehead.clockwise', android: 'refresh', web: 'refresh' },
  lastUsed: { ios: 'clock.arrow.circlepath', android: 'history', web: 'history' },

  // 空状态
  empty: { ios: 'tray', android: 'inbox', web: 'inbox' },
};

/**
 * 获取跨平台图标名称对象（用于 SymbolView name prop）
 * 注意：由于 expo-symbols 的 TypeScript 类型定义限制，需要使用 as any 类型断言
 */
export function getPlatformIcon(icon: IconName): any {
  return icons[icon];
}

/**
 * 分类图标映射（预设分类）
 */
export const categoryIcons: Record<string, IconName> = {
  ID_CARD: 'personBadgeKey',
  BANK_CARD: 'creditCard',
  SOCIAL_SECURITY: 'medicalServices',
  DRIVER_LICENSE: 'car',
  CONTRACT: 'document',
  ADDRESS: 'house',
  OTHER: 'key',
};