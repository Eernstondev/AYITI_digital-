export const formatPrice = (amount: number) => `${String(amount).replace(/\B(?=(\d{3})+$)/g, "\u00a0")}\u00a0HTG`;
export const formatDuration = (hours: number) => `${hours}\u00a0h`;
