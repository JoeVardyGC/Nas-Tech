export function ghs(amount: number): string {
  return `GH₵${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}
